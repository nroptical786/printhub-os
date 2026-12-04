import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import multipart from "@fastify/multipart";
import rateLimit from "@fastify/rate-limit";
import { pool } from "./db/pool.js";
import { isOciS3Configured } from "./lib/storage.js";
import { adminRoutes } from "./routes/admin.js";
import { authRoutes } from "./routes/auth.js";
import { companionRoutes } from "./routes/companion.js";
import { operatorRoutes } from "./routes/operator.js";
import { publicPrintRoutes } from "./routes/public-print.js";

const app = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || "info",
  },
  bodyLimit: 55 * 1024 * 1024,
});

const allowedOrigins = (process.env.CORS_ORIGIN || "https://os-main-blush.vercel.app")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

await app.register(helmet, {
  contentSecurityPolicy: false,
});

await app.register(cors, {
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (allowedOrigins.includes(origin)) return cb(null, true);
    if (process.env.NODE_ENV !== "production" && /^http:\/\/localhost:\d+$/.test(origin)) {
      return cb(null, true);
    }
    return cb(new Error("Origin not allowed by CORS"), false);
  },
  credentials: true,
});

await app.register(rateLimit, {
  global: true,
  max: 120,
  timeWindow: "1 minute",
});

await app.register(multipart, {
  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 10,
  },
});

app.get("/api/health", async () => {
  const dbCheck = await pool.query("SELECT 1 AS ok");
  return {
    ok: true,
    service: "skipprint-api",
    db: dbCheck.rows[0]?.ok === 1,
    objectStorage: isOciS3Configured ? "oci-s3" : "local-fallback",
    smtpConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER),
    timestamp: new Date().toISOString(),
  };
});

await app.register(authRoutes);
await app.register(publicPrintRoutes);
await app.register(operatorRoutes);
await app.register(adminRoutes);
await app.register(companionRoutes);

const port = Number(process.env.PORT || 4000);
await app.listen({ port, host: "0.0.0.0" });
