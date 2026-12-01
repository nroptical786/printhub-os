import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { z } from "zod";
import {
  getUserPrinters,
  saveUserPrinters,
  syncUserDetectedPrinters,
  verifyToken,
} from "@/lib/companion/license-server";

const DetectedPrinterSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(200),
  model: z.string().max(200).default(""),
  portName: z.string().max(120).optional(),
  isDefault: z.boolean().default(false),
  connected: z.boolean().default(true),
  status: z.enum(["idle", "printing", "offline", "error"]).default("idle"),
  statusLabel: z.string().max(80).default("Ready"),
  supportsColor: z.boolean().default(false),
  capabilities: z
    .object({
      color: z.boolean().nullable(),
      duplex: z.boolean().nullable(),
    })
    .optional(),
  detectedAt: z.string().default(() => new Date().toISOString()),
});

const SavedPrinterSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(200),
  model: z.string().max(200).default(""),
  colorConfig: z.enum(["color", "bw", "both"]).default("both"),
  isDefault: z.boolean().default(false),
  role: z.string().max(80).default("General"),
  connected: z.boolean().default(true),
  status: z.enum(["idle", "printing", "offline", "error"]).default("idle"),
  supportsColor: z.boolean().default(false),
  updatedAt: z.string().default(() => new Date().toISOString()),
});

const SyncBodySchema = z.object({
  action: z.literal("sync_detected"),
  printers: z.array(DetectedPrinterSchema).max(50),
});

const SaveBodySchema = z.object({
  action: z.literal("save_configs"),
  userId: z.string().min(1),
  saved: z.array(SavedPrinterSchema).max(50),
});

export const Route = createFileRoute("/api/companion/printers")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const userId = url.searchParams.get("userId")?.trim();
        if (!userId) {
          return Response.json({ ok: false, error: "userId is required" }, { status: 400 });
        }
        const data = await getUserPrinters(userId);
        return Response.json({ ok: true, ...data }, { headers: { "Cache-Control": "no-store" } });
      },
      POST: async ({ request }) => {
        try {
          const body = await request.json();

          if (body?.action === "sync_detected") {
            const authHeader = request.headers.get("authorization") || "";
            const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
            const payload = token ? await verifyToken(token) : null;
            if (!payload || payload.tokenType !== "access") {
              return Response.json({ ok: false, error: "Unauthorized printer sync" }, { status: 401 });
            }
            const parsed = SyncBodySchema.safeParse(body);
            if (!parsed.success) {
              return Response.json({ ok: false, error: "Invalid printer sync payload" }, { status: 400 });
            }
            const state = await syncUserDetectedPrinters(payload.sub, parsed.data.printers);
            return Response.json({ ok: true, ...state }, { headers: { "Cache-Control": "no-store" } });
          }

          if (body?.action === "save_configs") {
            const parsed = SaveBodySchema.safeParse(body);
            if (!parsed.success) {
              return Response.json({ ok: false, error: "Invalid printer save payload" }, { status: 400 });
            }
            const state = await saveUserPrinters(parsed.data.userId, parsed.data.saved);
            return Response.json({ ok: true, ...state }, { headers: { "Cache-Control": "no-store" } });
          }

          return Response.json({ ok: false, error: "Unsupported action" }, { status: 400 });
        } catch {
          return Response.json({ ok: false, error: "Malformed request" }, { status: 400 });
        }
      },
    },
  },
});
