import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import fs from "node:fs";
import path from "node:path";

const OCI_NAMESPACE = process.env.OCI_NAMESPACE || "";
const OCI_REGION = process.env.OCI_REGION || "ap-hyderabad-1";
const OCI_BUCKET = process.env.OCI_BUCKET || "skipprint-uploads-prod";
const OCI_S3_ACCESS_KEY = process.env.OCI_S3_ACCESS_KEY || "";
const OCI_S3_SECRET_KEY = process.env.OCI_S3_SECRET_KEY || "";
const LOCAL_UPLOAD_DIR = process.env.LOCAL_UPLOAD_DIR || "/tmp/skipprint-uploads";

export const isOciS3Configured = Boolean(
  OCI_NAMESPACE && OCI_S3_ACCESS_KEY && OCI_S3_SECRET_KEY,
);

const s3Client = isOciS3Configured
  ? new S3Client({
      region: OCI_REGION,
      endpoint: `https://${OCI_NAMESPACE}.compat.objectstorage.${OCI_REGION}.oraclecloud.com`,
      credentials: {
        accessKeyId: OCI_S3_ACCESS_KEY,
        secretAccessKey: OCI_S3_SECRET_KEY,
      },
      forcePathStyle: true,
    })
  : null;

export async function uploadObjectBuffer(
  objectKey: string,
  buffer: Buffer,
  contentType: string,
): Promise<void> {
  if (s3Client) {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: OCI_BUCKET,
        Key: objectKey,
        Body: buffer,
        ContentType: contentType,
      }),
    );
    return;
  }
  const fullPath = path.join(LOCAL_UPLOAD_DIR, objectKey);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, buffer);
}

export async function getObjectBuffer(objectKey: string): Promise<Buffer> {
  if (s3Client) {
    const res = await s3Client.send(
      new GetObjectCommand({
        Bucket: OCI_BUCKET,
        Key: objectKey,
      }),
    );
    const chunks: Uint8Array[] = [];
    if (res.Body) {
      for await (const chunk of res.Body as AsyncIterable<Uint8Array>) {
        chunks.push(chunk);
      }
    }
    return Buffer.concat(chunks);
  }
  const fullPath = path.join(LOCAL_UPLOAD_DIR, objectKey);
  return fs.readFileSync(fullPath);
}

export async function getPresignedDownloadUrl(
  objectKey: string,
  expiresInSec = 300,
): Promise<string | null> {
  if (!s3Client) return null;
  return getSignedUrl(
    s3Client,
    new GetObjectCommand({ Bucket: OCI_BUCKET, Key: objectKey }),
    { expiresIn: expiresInSec },
  );
}
