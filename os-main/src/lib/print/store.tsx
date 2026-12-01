import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

import { useDemo } from "@/demo/store";
import {
  defaultPageEdit,
  defaultSettings,
  type JobStatus,
  type PageEdit,
  type PrintFile,
  type PrintSettings,
  type PrintStep,
  type Receipt,
  type Shop,
} from "./types";

interface PrintState {
  step: PrintStep;
  shop: Shop | null;
  files: PrintFile[];
  activeFileId: string | null;
  settings: PrintSettings;
  receipt: Receipt | null;
  status: JobStatus;
}

const initialState: PrintState = {
  step: "pin",
  shop: null,
  files: [],
  activeFileId: null,
  settings: defaultSettings,
  receipt: null,
  status: "queued",
};

const STORAGE_KEY = "shop-os.print-session.v1";

interface PrintContextValue extends PrintState {
  goTo: (step: PrintStep) => void;
  connect: (pin: string) => Promise<Shop | null>;
  addFiles: (files: File[]) => Promise<void>;
  removeFile: (id: string) => void;
  renameFile: (id: string, name: string) => void;
  duplicateFile: (id: string) => void;
  moveFile: (id: string, direction: -1 | 1) => void;
  setActiveFile: (id: string) => void;
  updateEdit: (id: string, patch: Partial<PageEdit>) => void;
  resetEdit: (id: string) => void;
  updateSettings: (patch: Partial<PrintSettings>) => void;
  createReceipt: (total: number) => Promise<Receipt>;
  setStatus: (status: JobStatus) => void;
  resetSession: () => void;
}

const PrintContext = createContext<PrintContextValue | null>(null);

export const acceptedTypes =
  "application/pdf,.doc,.docx,image/png,image/jpeg,image/webp,image/heic";

const VALID_STEPS: PrintStep[] = [
  "pin",
  "connecting",
  "upload",
  "processing",
  "preview",
  "editor",
  "settings",
  "payment",
  "receipt",
  "status",
];

function readPersisted(): PrintState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PrintState;
    if (parsed.step === "connecting" || parsed.step === "processing") parsed.step = "upload";
    if (!VALID_STEPS.includes(parsed.step)) parsed.step = "pin";
    if (!parsed.shop && parsed.step !== "pin") parsed.step = "pin";
    return { ...initialState, ...parsed };
  } catch {
    return null;
  }
}

function estimatePages(file: File) {
  if (file.type.startsWith("image/")) return 1;
  return Math.max(1, Math.min(60, Math.round(file.size / 45000)));
}

function readPreview(file: File): Promise<string | undefined> {
  if (!file.type.startsWith("image/")) return Promise.resolve(undefined);
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : undefined);
    reader.onerror = () => resolve(undefined);
    reader.readAsDataURL(file);
  });
}

export function PrintProvider({ children }: { children: ReactNode }) {
  const { findShopByPin, submitCustomerOrder } = useDemo();
  const [state, setState] = useState<PrintState>(initialState);
  const hydrated = useRef(false);
  const stateRef = useRef<PrintState>(initialState);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const persisted = readPersisted();
    if (persisted) setState(persisted);
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* quota exceeded — session keeps working in memory */
    }
  }, [state]);

  const goTo = useCallback((step: PrintStep) => setState((s) => ({ ...s, step })), []);

  const connect = useCallback(
    async (pin: string) => {
      const match = findShopByPin(pin);
      if (!match) return null;
      const shop: Shop = {
        id: match.id,
        pin: match.pin,
        name: match.name,
        area: `${match.area}, ${match.city}`,
        estimatedMinutes: match.estimatedMinutes,
      };
      setState((s) => ({ ...s, shop, step: "connecting" }));
      return shop;
    },
    [findShopByPin],
  );

  const addFiles = useCallback(async (incoming: File[]) => {
    const mapped: PrintFile[] = await Promise.all(
      incoming.map(async (file) => ({
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
        pages: estimatePages(file),
        preview: await readPreview(file),
        edit: { ...defaultPageEdit },
      })),
    );
    setState((s) => ({
      ...s,
      files: [...s.files, ...mapped],
      activeFileId: s.activeFileId ?? mapped[0]?.id ?? null,
    }));
  }, []);

  const removeFile = useCallback((id: string) => {
    setState((s) => {
      const files = s.files.filter((f) => f.id !== id);
      return {
        ...s,
        files,
        activeFileId: s.activeFileId === id ? (files[0]?.id ?? null) : s.activeFileId,
      };
    });
  }, []);

  const renameFile = useCallback((id: string, name: string) => {
    setState((s) => ({
      ...s,
      files: s.files.map((f) => (f.id === id ? { ...f, name } : f)),
    }));
  }, []);

  const duplicateFile = useCallback((id: string) => {
    setState((s) => {
      const index = s.files.findIndex((f) => f.id === id);
      if (index < 0) return s;
      const source = s.files[index]!;
      const copy: PrintFile = {
        ...source,
        id: crypto.randomUUID(),
        name: `Copy of ${source.name}`,
      };
      const files = [...s.files];
      files.splice(index + 1, 0, copy);
      return { ...s, files };
    });
  }, []);

  const moveFile = useCallback((id: string, direction: -1 | 1) => {
    setState((s) => {
      const index = s.files.findIndex((f) => f.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= s.files.length) return s;
      const files = [...s.files];
      const [item] = files.splice(index, 1);
      files.splice(target, 0, item!);
      return { ...s, files };
    });
  }, []);

  const setActiveFile = useCallback(
    (id: string) => setState((s) => ({ ...s, activeFileId: id })),
    [],
  );

  const updateEdit = useCallback((id: string, patch: Partial<PageEdit>) => {
    setState((s) => ({
      ...s,
      files: s.files.map((f) => (f.id === id ? { ...f, edit: { ...f.edit, ...patch } } : f)),
    }));
  }, []);

  const resetEdit = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      files: s.files.map((f) => (f.id === id ? { ...f, edit: { ...defaultPageEdit } } : f)),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<PrintSettings>) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  }, []);

  const createReceipt = useCallback(
    async (total: number) => {
      const snapshot = stateRef.current;
      const { files, settings, shop } = snapshot;
      const pages = Math.max(
        1,
        files.reduce((sum, f) => sum + f.pages, 0),
      );
      const created = submitCustomerOrder({
        shopId: shop?.id ?? "shop-001",
        customerName: "Guest Customer",
        customerPhone: "—",
        fileNames: files.length ? files.map((f) => f.name) : ["Document.pdf"],
        pages,
        copies: settings.copies,
        colorMode: settings.colorMode,
        paperSize: settings.paperSize as "A4" | "A3" | "Legal" | "Letter",
        sides: settings.sides,
        pageRange: "All",
        pageFit: "fit",
        total,
        paymentMethod: "cash",
        ...(settings.notes ? { notes: settings.notes } : {}),
      });

      const receipt: Receipt = {
        jobNumber: created.jobNumber,
        token: created.token,
        createdAt: created.createdAt,
        total,
        method: "cash",
      };

      setState((s) => ({ ...s, receipt, status: "queued", step: "receipt" }));
      return receipt;
    },
    [submitCustomerOrder],
  );

  const setStatus = useCallback((status: JobStatus) => setState((s) => ({ ...s, status })), []);

  const resetSession = useCallback(() => {
    setState(initialState);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<PrintContextValue>(
    () => ({
      ...state,
      goTo,
      connect,
      addFiles,
      removeFile,
      renameFile,
      duplicateFile,
      moveFile,
      setActiveFile,
      updateEdit,
      resetEdit,
      updateSettings,
      createReceipt,
      setStatus,
      resetSession,
    }),
    [
      state,
      goTo,
      connect,
      addFiles,
      removeFile,
      renameFile,
      duplicateFile,
      moveFile,
      setActiveFile,
      updateEdit,
      resetEdit,
      updateSettings,
      createReceipt,
      setStatus,
      resetSession,
    ],
  );

  return <PrintContext.Provider value={value}>{children}</PrintContext.Provider>;
}

export function usePrintSession() {
  const ctx = useContext(PrintContext);
  if (!ctx) throw new Error("usePrintSession must be used inside <PrintProvider>");
  return ctx;
}
