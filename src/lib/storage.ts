import { CreateBucketCommand, GetObjectCommand, HeadBucketCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const BUCKET = process.env.NEON_STORAGE_BUCKET || "ekowahyono-assets";

function getClient() {
  const { AWS_REGION, AWS_ENDPOINT_URL_S3, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY } = process.env;
  if (!AWS_REGION || !AWS_ENDPOINT_URL_S3 || !AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY) {
    throw new Error("Konfigurasi Neon Object Storage belum lengkap di Vercel.");
  }
  return new S3Client({
    region: AWS_REGION,
    endpoint: AWS_ENDPOINT_URL_S3,
    credentials: { accessKeyId: AWS_ACCESS_KEY_ID, secretAccessKey: AWS_SECRET_ACCESS_KEY },
    forcePathStyle: true,
    requestChecksumCalculation: "WHEN_REQUIRED",
  });
}

let bucketReady: Promise<void> | undefined;
async function ensureBucket(client: S3Client) {
  if (!bucketReady) {
    bucketReady = (async () => {
      try {
        await client.send(new HeadBucketCommand({ Bucket: BUCKET }));
      } catch {
        try {
          await client.send(new CreateBucketCommand({ Bucket: BUCKET }));
        } catch (error) {
          // A concurrent request may have created the bucket already.
          try {
            await client.send(new HeadBucketCommand({ Bucket: BUCKET }));
          } catch {
            bucketReady = undefined;
            throw error;
          }
        }
      }
    })();
  }
  return bucketReady;
}

export async function saveImage(key: string, file: File) {
  const client = getClient();
  await ensureBucket(client);
  const bytes = Buffer.from(await file.arrayBuffer());
  await client.send(new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    Body: bytes,
    ContentType: file.type,
    CacheControl: "public, max-age=31536000, immutable",
  }));
}

export async function readImage(key: string) {
  const client = getClient();
  await ensureBucket(client);
  return client.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
}
