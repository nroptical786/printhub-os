import type { FastifyInstance } from "fastify";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { PDFDocument } from "pdf-lib";
import { z } from "zod";
import { query } from "../db/pool.js";
import { calculateAuthoritativePrice } from "../lib/pricing.js";
import { randomToken, verifySecret } from "../lib/security.js";
import { uploadObjectBuffer } from "../lib/storage.js";

const QR_ACCESS_SECRET = () => process.env.JWT_ACCESS_SECRET || "dev-access-secret-change-in-prod";

function signShopSessionToken(shopId: string, via: "qr" | "pin"): string {
  return jwt.sign({ shopId, via, typ: "shop_access" }, QR_ACCESS_SECRET(), { expiresIn: "4h" });
}

function verifyShopSessionToken(token: string): { shopId: string; via: string } | null {
  try {
    const decoded = jwt.verify(token, QR_ACCESS_SECRET()) as {
      shopId: string;
      via: string;
      typ: string;
    };
    if (decoded.typ !== "shop_access") return null;
    return { shopId: decoded.shopId, via: decoded.via };
  } catch {
    return null;
  }
}

const ALLOWED_MIMES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export async function publicPrintRoutes(app: FastifyInstance) {
  // 1. Resolve QR token -> skips PIN entry when valid
  app.get("/api/public/shops/resolve-qr", {
    config: { rateLimit: { max: 40, timeWindow: "1 minute" } },
  }, async (request, reply) => {
    const { token } = request.query as { token?: string };
    if (!token) return reply.code(400).send({ ok: false, error: "QR token is required" });

    const res = await query<{
      id: string;
      slug: string;
      name: string;
      area: string;
      city: string;
      open: boolean;
      accepting_jobs: boolean;
      estimated_minutes: number;
      gst_rate: string;
      gst_enabled: boolean;
      pricing: Record<string, number>;
      qr_enabled: boolean;
      state: string;
    }>(
      `SELECT id, slug, name, area, city, open, accepting_jobs, estimated_minutes, gst_rate, gst_enabled, pricing, qr_enabled, state
       FROM shops WHERE qr_token = $1 LIMIT 1`,
      [token],
    );

    const shop = res.rows[0];
    if (!shop || !shop.qr_enabled || shop.state === "suspended") {
      return reply.code(404).send({ ok: false, error: "This shop QR code is disabled or invalid" });
    }

    const shopAccessToken = signShopSessionToken(shop.id, "qr");
    return reply.send({
      ok: true,
      via: "qr",
      shopAccessToken,
      shop: {
        id: shop.id,
        slug: shop.slug,
        name: shop.name,
        area: shop.area,
        city: shop.city,
        open: shop.open,
        acceptingJobs: shop.accepting_jobs,
        estimatedMinutes: shop.estimated_minutes,
        gstRate: Number(shop.gst_rate),
        gstEnabled: shop.gst_enabled,
        pricing: shop.pricing,
      },
    });
  });

  // 2. Manual shop lookup by slug (requires PIN entry)
  app.get("/api/public/shops/by-slug/:slug", async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const res = await query<{
      id: string;
      slug: string;
      name: string;
      area: string;
      city: string;
      open: boolean;
      accepting_jobs: boolean;
      state: string;
    }>(
      `SELECT id, slug, name, area, city, open, accepting_jobs, state FROM shops WHERE slug = $1 LIMIT 1`,
      [slug],
    );
    const shop = res.rows[0];
    if (!shop || shop.state === "suspended") {
      return reply.code(404).send({ ok: false, error: "Shop not found" });
    }
    return reply.send({ ok: true, shop });
  });

  // 3. Verify 4-digit shop PIN (strictly rate limited, Argon2id verified)
  app.post("/api/public/shops/verify-pin", {
    config: { rateLimit: { max: 10, timeWindow: "1 minute" } },
  }, async (request, reply) => {
    const parsed = z
      .object({
        pin: z.string().regex(/^\d{4}$/),
        slug: z.string().optional(),
      })
      .safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ ok: false, error: "Enter a valid 4-digit PIN" });
    }

    const candidates = parsed.data.slug
      ? await query<{
          id: string;
          slug: string;
          name: string;
          area: string;
          city: string;
          pin_hash: string;
          open: boolean;
          accepting_jobs: boolean;
          estimated_minutes: number;
          gst_rate: string;
          gst_enabled: boolean;
          pricing: Record<string, number>;
          state: string;
        }>(
          `SELECT id, slug, name, area, city, pin_hash, open, accepting_jobs, estimated_minutes, gst_rate, gst_enabled, pricing, state
           FROM shops WHERE slug = $1 AND state != 'suspended' LIMIT 1`,
          [parsed.data.slug],
        )
      : await query<{
          id: string;
          slug: string;
          name: string;
          area: string;
          city: string;
          pin_hash: string;
          open: boolean;
          accepting_jobs: boolean;
          estimated_minutes: number;
          gst_rate: string;
          gst_enabled: boolean;
          pricing: Record<string, number>;
          state: string;
        }>(
          `SELECT id, slug, name, area, city, pin_hash, open, accepting_jobs, estimated_minutes, gst_rate, gst_enabled, pricing, state
           FROM shops WHERE pin_last4 = $1 AND state != 'suspended'`,
          [parsed.data.pin],
        );

    let matched = null;
    for (const s of candidates.rows) {
      if (await verifySecret(s.pin_hash, parsed.data.pin)) {
        matched = s;
        break;
      }
    }

    if (!matched) {
      return reply.code(401).send({ ok: false, error: "Invalid shop PIN. Please check at the counter." });
    }

    const shopAccessToken = signShopSessionToken(matched.id, "pin");
    return reply.send({
      ok: true,
      via: "pin",
      shopAccessToken,
      shop: {
        id: matched.id,
        slug: matched.slug,
        name: matched.name,
        area: matched.area,
        city: matched.city,
        open: matched.open,
        acceptingJobs: matched.accepting_jobs,
        estimatedMinutes: matched.estimated_minutes,
        gstRate: Number(matched.gst_rate),
        gstEnabled: matched.gst_enabled,
        pricing: matched.pricing,
      },
    });
  });

  // 4. Upload document file to OCI Object Storage (requires valid shopAccessToken)
  app.post("/api/public/uploads", {
    config: { rateLimit: { max: 30, timeWindow: "1 minute" } },
  }, async (request, reply) => {
    const tokenHeader = request.headers["x-shop-access-token"] as string | undefined;
    const access = tokenHeader ? verifyShopSessionToken(tokenHeader) : null;
    if (!access) {
      return reply.code(401).send({ ok: false, error: "Valid shop session required before upload" });
    }

    const file = await request.file();
    if (!file) {
      return reply.code(400).send({ ok: false, error: "No file provided" });
    }
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      return reply.code(400).send({ ok: false, error: `Unsupported file type: ${file.mimetype}` });
    }

    const buffer = await file.toBuffer();
    if (buffer.length === 0 || buffer.length > 50 * 1024 * 1024) {
      return reply.code(400).send({ ok: false, error: "File must be between 1 byte and 50 MB" });
    }

    let pageCount = 1;
    if (file.mimetype === "application/pdf") {
      try {
        const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
        pageCount = Math.max(1, pdfDoc.getPageCount());
      } catch {
        return reply.code(400).send({ ok: false, error: "Invalid or corrupted PDF file" });
      }
    }

    const ext = file.filename.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "bin";
    const objectKey = `shops/${access.shopId}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
    await uploadObjectBuffer(objectKey, buffer, file.mimetype);

    const inserted = await query<{ id: string }>(
      `INSERT INTO job_files (shop_id, object_key, original_name, mime_type, size_bytes, page_count)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [access.shopId, objectKey, file.filename, file.mimetype, buffer.length, pageCount],
    );

    return reply.code(201).send({
      ok: true,
      file: {
        id: inserted.rows[0]!.id,
        name: file.filename,
        mimeType: file.mimetype,
        size: buffer.length,
        pages: pageCount,
      },
    });
  });

  // 5. Submit real print job (Cash at Counter or Dynamic UPI QR) with idempotency
  app.post("/api/public/jobs", {
    config: { rateLimit: { max: 20, timeWindow: "1 minute" } },
  }, async (request, reply) => {
    const tokenHeader = request.headers["x-shop-access-token"] as string | undefined;
    const access = tokenHeader ? verifyShopSessionToken(tokenHeader) : null;
    if (!access) {
      return reply.code(401).send({ ok: false, error: "Valid shop session required" });
    }

    const body = z
      .object({
        idempotencyKey: z.string().min(8).max(120),
        customerName: z.string().min(1).max(80).default("Walk-in Customer"),
        customerPhone: z.string().max(20).default(""),
        fileIds: z.array(z.string().uuid()).min(1),
        copies: z.number().int().min(1).max(99).default(1),
        colorMode: z.enum(["bw", "color"]).default("bw"),
        paperSize: z.enum(["A4", "A3", "Letter", "Legal"]).default("A4"),
        orientation: z.enum(["portrait", "landscape"]).default("portrait"),
        sides: z.enum(["single", "double"]).default("single"),
        pagesPerSheet: z.number().int().min(1).max(16).default(1),
        margins: z.string().default("normal"),
        quality: z.string().default("standard"),
        collate: z.boolean().default(true),
        reverseOrder: z.boolean().default(false),
        coverPage: z.boolean().default(false),
        bindingMargin: z.boolean().default(false),
        notes: z.string().max(300).default(""),
        paymentMethod: z.enum(["cash", "upi_qr"]).default("cash"),
      })
      .parse(request.body);

    const existing = await query<{
      id: string;
      job_number: string;
      token: string;
      tracking_secret: string;
      total: string;
      created_at: string;
    }>(
      `SELECT id, job_number, token, tracking_secret, total, created_at FROM jobs WHERE idempotency_key = $1 LIMIT 1`,
      [body.idempotencyKey],
    );
    if (existing.rows[0]) {
      const e = existing.rows[0];
      return reply.send({
        ok: true,
        deduplicated: true,
        receipt: {
          jobId: e.id,
          jobNumber: e.job_number,
          token: e.token,
          trackingSecret: e.tracking_secret,
          total: Number(e.total),
          createdAt: e.created_at,
        },
      });
    }

    const shopRes = await query<{
      id: string;
      name: string;
      open: boolean;
      accepting_jobs: boolean;
      gst_rate: string;
      gst_enabled: boolean;
      pricing: Record<string, number>;
    }>(
      `SELECT id, name, open, accepting_jobs, gst_rate, gst_enabled, pricing FROM shops WHERE id = $1`,
      [access.shopId],
    );
    const shop = shopRes.rows[0];
    if (!shop || !shop.open || !shop.accepting_jobs) {
      return reply.code(400).send({ ok: false, error: "Shop is currently closed or not accepting jobs" });
    }

    const filesRes = await query<{ id: string; page_count: number }>(
      `SELECT id, page_count FROM job_files WHERE id = ANY($1::uuid[]) AND shop_id = $2`,
      [body.fileIds, access.shopId],
    );
    if (filesRes.rowCount !== body.fileIds.length) {
      return reply.code(400).send({ ok: false, error: "One or more uploaded files belong to another shop or do not exist" });
    }

    const totalSourcePages = filesRes.rows.reduce((sum, f) => sum + Number(f.page_count), 0);
    const price = calculateAuthoritativePrice({
      totalSourcePages,
      copies: body.copies,
      colorMode: body.colorMode,
      paperSize: body.paperSize,
      sides: body.sides,
      pagesPerSheet: body.pagesPerSheet,
      coverPage: body.coverPage,
      pricing: shop.pricing,
      gstRate: Number(shop.gst_rate),
      gstEnabled: shop.gst_enabled,
    });

    const jobNumber = `SP-${Math.floor(100000 + Math.random() * 900000)}`;
    const token = crypto.randomBytes(2).toString("hex").toUpperCase();
    const trackingSecret = randomToken(18);

    const jobRes = await query<{ id: string; created_at: string }>(
      `INSERT INTO jobs (
        job_number, token, tracking_secret, idempotency_key, shop_id,
        customer_name, customer_phone, pages, copies, color_mode, paper_size,
        orientation, sides, pages_per_sheet, margins, quality, collate_pages,
        reverse_order, cover_page, binding_margin, notes,
        subtotal, gst_amount, total, payment_method, paid, status
      ) VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10, $11,
        $12, $13, $14, $15, $16, $17,
        $18, $19, $20, $21,
        $22, $23, $24, $25, false, 'received'
      ) RETURNING id, created_at`,
      [
        jobNumber,
        token,
        trackingSecret,
        body.idempotencyKey,
        access.shopId,
        body.customerName,
        body.customerPhone,
        totalSourcePages,
        body.copies,
        body.colorMode,
        body.paperSize,
        body.orientation,
        body.sides,
        body.pagesPerSheet,
        body.margins,
        body.quality,
        body.collate,
        body.reverseOrder,
        body.coverPage,
        body.bindingMargin,
        body.notes,
        price.subtotal,
        price.gstAmount,
        price.total,
        body.paymentMethod,
      ],
    );

    const jobId = jobRes.rows[0]!.id;
    await query(`UPDATE job_files SET job_id = $1 WHERE id = ANY($2::uuid[])`, [jobId, body.fileIds]);
    await query(
      `INSERT INTO job_status_history (job_id, from_status, to_status, note)
       VALUES ($1, NULL, 'received', 'Submitted by customer')`,
      [jobId],
    );
    await query(
      `INSERT INTO payments (job_id, shop_id, amount, method, status)
       VALUES ($1, $2, $3, $4, 'pending')`,
      [jobId, access.shopId, price.total, body.paymentMethod],
    );
    const invNum = `INV-${jobNumber}`;
    await query(
      `INSERT INTO invoices (invoice_number, job_id, shop_id, subtotal, gst_amount, total, payment_status)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending')`,
      [invNum, jobId, access.shopId, price.subtotal, price.gstAmount, price.total],
    );
    await query(
      `INSERT INTO notifications (shop_id, title, body)
       VALUES ($1, $2, $3)`,
      [
        access.shopId,
        `New Print Job · Token ${token}`,
        `${body.customerName} sent ${totalSourcePages}p × ${body.copies} (${body.paperSize} ${body.colorMode.toUpperCase()})`,
      ],
    );

    return reply.code(201).send({
      ok: true,
      receipt: {
        jobId,
        jobNumber,
        token,
        trackingSecret,
        subtotal: price.subtotal,
        gstAmount: price.gstAmount,
        total: price.total,
        invoiceNumber: invNum,
        createdAt: jobRes.rows[0]!.created_at,
      },
    });
  });

  // 6. Token tracking (protected by trackingSecret to prevent enumeration)
  app.get("/api/public/jobs/track/:token", {
    config: { rateLimit: { max: 30, timeWindow: "1 minute" } },
  }, async (request, reply) => {
    const { token } = request.params as { token: string };
    const { secret } = request.query as { secret?: string };
    if (!secret) {
      return reply.code(401).send({ ok: false, error: "Tracking secret required" });
    }

    const res = await query<{
      id: string;
      job_number: string;
      token: string;
      status: string;
      paid: boolean;
      total: string;
      shop_id: string;
      created_at: string;
      updated_at: string;
    }>(
      `SELECT id, job_number, token, status, paid, total, shop_id, created_at, updated_at
       FROM jobs WHERE token = $1 AND tracking_secret = $2 LIMIT 1`,
      [token.toUpperCase(), secret],
    );
    const job = res.rows[0];
    if (!job) return reply.code(404).send({ ok: false, error: "Order not found" });

    const history = await query(
      `SELECT to_status, note, created_at FROM job_status_history WHERE job_id = $1 ORDER BY created_at ASC`,
      [job.id],
    );

    return reply.send({ ok: true, job, history: history.rows });
  });

  // 7. Download invoice by jobId + secret
  app.get("/api/public/jobs/:id/invoice", async (request, reply) => {
    const { id } = request.params as { id: string };
    const { secret } = request.query as { secret?: string };
    const res = await query(
      `SELECT i.invoice_number, i.subtotal, i.gst_amount, i.total, i.payment_status, i.issued_at,
              j.job_number, j.token, j.customer_name, j.pages, j.copies, j.paper_size, j.color_mode, j.payment_method,
              s.name AS shop_name, s.area AS shop_area, s.city AS shop_city
       FROM invoices i
       JOIN jobs j ON j.id = i.job_id
       JOIN shops s ON s.id = i.shop_id
       WHERE j.id = $1 AND j.tracking_secret = $2 LIMIT 1`,
      [id, secret ?? ""],
    );
    if (!res.rows[0]) return reply.code(404).send({ ok: false, error: "Invoice not found" });
    return reply.send({ ok: true, invoice: res.rows[0] });
  });
}
