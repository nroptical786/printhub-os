import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { PDFDocument } from "pdf-lib";

import { getApiBaseUrl } from "@/lib/api";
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
  shopAccessToken: string | null;
  accessVia: "qr" | "pin" | null;
  files: PrintFile[];
  activeFileId: string | null;
  settings: PrintSettings;
  receipt: Receipt | null;
  status: JobStatus;
}

const initialState: PrintState = {
  step: "pin",
  shop: null,
  shopAccessToken: null,
  accessVia: null,
  files: [],
  activeFileId: null,
  settings: defaultSettings,
  receipt: null,
  status: "received",
};

interface PrintContextValue extends PrintState {
  goTo: (step: PrintStep) => void;
  connect: (pin: string, slug?: string) => Promise<Shop | null>;
  connectWithQr: (qrToken: string) => Promise<Shop | null>;
  addFiles: (files: File[]) => Promise<{ ok: boolean; error?: string }>;
  removeFile: (id: string) => void;
  renameFile: (id: string, name: string) => void;
  duplicateFile: (id: string) => void;
  moveFile: (id: string, direction: -1 | 1) => void;
  setActiveFile: (id: string) => void;
  updateEdit: (id: string, patch: Partial<PageEdit>) => void;
  resetEdit: (id: string) => void;
  replaceEditedFile: (id: string, editedFile: File, previewUrl?: string) => Promise<boolean>;
  updateSettings: (patch: Partial<PrintSettings>) => void;
  createReceipt: (
    total: number,
    options?: { paymentMethod?: "cash" | "upi_qr"; customerName?: string; customerPhone?: string },
  ) => Promise<Receipt>;
  setStatus: (status: JobStatus) => void;
  resetSession: () => void;
}

const PrintContext = createContext<PrintContextValue | null>(null);

export const acceptedTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/heic",
].join(",");

function readImageDataUrl(file: File): Promise<string | undefined> {
  if (!file.type.startsWith("image/")) return Promise.resolve(undefined);
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : undefined);
    reader.onerror = () => resolve(undefined);
    reader.readAsDataURL(file);
  });
}

async function countPdfPages(file: File): Promise<number> {
  if (file.type !== "application/pdf") return 1;
  try {
    const buf = await file.arrayBuffer();
    const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
    return Math.max(1, doc.getPageCount());
  } catch {
    return 1;
  }
}

export function PrintProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PrintState>(initialState);
  const idempotencyRef = useRef<string>(crypto.randomUUID());

  const goTo = useCallback((step: PrintStep) => {
    setState((s) => ({ ...s, step }));
  }, []);

  const connect = useCallback(async (pin: string, slug?: string): Promise<Shop | null> => {
    const base = getApiBaseUrl();
    const res = await fetch(`${base}/api/public/shops/verify-pin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin, slug }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok: boolean;
      shopAccessToken?: string;
      shop?: Shop;
    };
    if (!data.ok || !data.shop || !data.shopAccessToken) return null;

    const shop: Shop = { ...data.shop, pin };
    setState((s) => ({
      ...s,
      shop,
      shopAccessToken: data.shopAccessToken!,
      accessVia: "pin",
      step: "connecting",
    }));
    window.setTimeout(() => {
      setState((s) => (s.step === "connecting" ? { ...s, step: "upload" } : s));
    }, 900);
    return shop;
  }, []);

  const connectWithQr = useCallback(async (qrToken: string): Promise<Shop | null> => {
    const base = getApiBaseUrl();
    const res = await fetch(`${base}/api/public/shops/resolve-qr?token=${encodeURIComponent(qrToken)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok: boolean;
      shopAccessToken?: string;
      shop?: Shop;
    };
    if (!data.ok || !data.shop || !data.shopAccessToken) return null;

    const shop: Shop = { ...data.shop, pin: "QR" };
    setState((s) => ({
      ...s,
      shop,
      shopAccessToken: data.shopAccessToken!,
      accessVia: "qr",
      step: "upload",
    }));
    return shop;
  }, []);

  const addFiles = useCallback(
    async (list: File[]) => {
      const token = state.shopAccessToken;
      if (!token) {
        return { ok: false, error: "Connect to a shop before uploading documents." };
      }

      const base = getApiBaseUrl();
      const uploaded: PrintFile[] = [];

      for (const file of list) {
        const form = new FormData();
        form.append("file", file);
        const res = await fetch(`${base}/api/public/uploads`, {
          method: "POST",
          headers: { "x-shop-access-token": token },
          body: form,
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
          file?: { id: string; pages: number };
        };
        if (!res.ok || !data.ok || !data.file) {
          return { ok: false, error: data.error || `Failed to upload ${file.name}` };
        }

        const preview = await readImageDataUrl(file);
        const pages = data.file.pages || (await countPdfPages(file));
        uploaded.push({
          id: crypto.randomUUID(),
          remoteFileId: data.file.id,
          name: file.name,
          size: file.size,
          type: file.type,
          pages,
          preview,
          rawFile: file,
          edit: { ...defaultPageEdit },
        });
      }

      setState((s) => ({
        ...s,
        files: [...s.files, ...uploaded],
        activeFileId: s.activeFileId ?? uploaded[0]?.id ?? null,
      }));
      return { ok: true };
    },
    [state.shopAccessToken],
  );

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
      if (index === -1) return s;
      const source = s.files[index]!;
      const copy: PrintFile = {
        ...source,
        id: crypto.randomUUID(),
        name: source.name.replace(/(\.[^.]+)?$/, " (copy)$1"),
        edit: { ...source.edit },
      };
      const files = [...s.files];
      files.splice(index + 1, 0, copy);
      return { ...s, files };
    });
  }, []);

  const moveFile = useCallback((id: string, direction: -1 | 1) => {
    setState((s) => {
      const index = s.files.findIndex((f) => f.id === id);
      const next = index + direction;
      if (index === -1 || next < 0 || next >= s.files.length) return s;
      const files = [...s.files];
      const [item] = files.splice(index, 1);
      if (item) files.splice(next, 0, item);
      return { ...s, files };
    });
  }, []);

  const setActiveFile = useCallback((id: string) => {
    setState((s) => ({ ...s, activeFileId: id }));
  }, []);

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

  const replaceEditedFile = useCallback(
    async (id: string, editedFile: File, previewUrl?: string): Promise<boolean> => {
      const token = state.shopAccessToken;
      if (!token) return false;
      const base = getApiBaseUrl();
      const form = new FormData();
      form.append("file", editedFile);
      const res = await fetch(`${base}/api/public/uploads`, {
        method: "POST",
        headers: { "x-shop-access-token": token },
        body: form,
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        file?: { id: string; pages: number };
      };
      if (!res.ok || !data.ok || !data.file) return false;

      const pages = data.file.pages || (await countPdfPages(editedFile));
      setState((s) => ({
        ...s,
        files: s.files.map((f) =>
          f.id === id
            ? {
                ...f,
                remoteFileId: data.file!.id,
                file: editedFile,
                size: editedFile.size,
                type: editedFile.type || f.type,
                pages,
                preview: previewUrl ?? f.preview,
                edit: { ...defaultPageEdit },
              }
            : f,
        ),
      }));
      return true;
    },
    [state.shopAccessToken],
  );

  const updateSettings = useCallback((patch: Partial<PrintSettings>) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  }, []);

  const createReceipt = useCallback(
    async (
      _total: number,
      options?: { paymentMethod?: "cash" | "upi_qr"; customerName?: string; customerPhone?: string },
    ): Promise<Receipt> => {
      const token = state.shopAccessToken;
      if (!token) throw new Error("Not connected to a shop");

      const fileIds = state.files.map((f) => f.remoteFileId).filter(Boolean) as string[];
      if (fileIds.length === 0) throw new Error("No uploaded files found");

      const base = getApiBaseUrl();
      const res = await fetch(`${base}/api/public/jobs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-shop-access-token": token,
        },
        body: JSON.stringify({
          idempotencyKey: idempotencyRef.current,
          customerName: options?.customerName?.trim() || "Walk-in Customer",
          customerPhone: options?.customerPhone?.trim() || "",
          fileIds,
          copies: state.settings.copies,
          colorMode: state.settings.colorMode,
          paperSize: state.settings.paperSize,
          orientation: state.settings.orientation,
          sides: state.settings.sides,
          pagesPerSheet: state.settings.pagesPerSheet,
          margins: state.settings.margins,
          quality: state.settings.quality,
          collate: state.settings.collate,
          reverseOrder: state.settings.reverse,
          coverPage: state.settings.coverPage,
          bindingMargin: state.settings.bindingMargin,
          notes: state.settings.notes,
          paymentMethod: options?.paymentMethod ?? "cash",
        }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string; receipt?: Receipt };
      if (!res.ok || !data.ok || !data.receipt) {
        throw new Error(data.error || "Failed to submit print job");
      }

      const receipt = data.receipt;
      idempotencyRef.current = crypto.randomUUID();
      setState((s) => ({ ...s, receipt, status: "received", step: "receipt" }));
      return receipt;
    },
    [state.shopAccessToken, state.files, state.settings],
  );

  const setStatus = useCallback((status: JobStatus) => {
    setState((s) => ({ ...s, status }));
  }, []);

  const resetSession = useCallback(() => {
    idempotencyRef.current = crypto.randomUUID();
    setState(initialState);
  }, []);

  const value = useMemo<PrintContextValue>(
    () => ({
      ...state,
      goTo,
      connect,
      connectWithQr,
      addFiles,
      removeFile,
      renameFile,
      duplicateFile,
      moveFile,
      setActiveFile,
      updateEdit,
      resetEdit,
      replaceEditedFile,
      updateSettings,
      createReceipt,
      setStatus,
      resetSession,
    }),
    [
      state,
      goTo,
      connect,
      connectWithQr,
      addFiles,
      removeFile,
      renameFile,
      duplicateFile,
      moveFile,
      setActiveFile,
      updateEdit,
      resetEdit,
      replaceEditedFile,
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
  if (!ctx) throw new Error("usePrintSession must be used inside PrintProvider");
  return ctx;
}
