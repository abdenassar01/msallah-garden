import * as Minio from 'minio'

let minioClient: Minio.Client | null = null

export function getClient(): Minio.Client {
  if (!minioClient) {
    minioClient = new Minio.Client({
      endPoint: process.env.MINIO_ENDPOINT!,
      port: parseInt(process.env.MINIO_PORT || '9000'),
      useSSL: process.env.MINIO_USE_SSL === 'true',
      accessKey: process.env.MINIO_ACCESS_KEY!,
      secretKey: process.env.MINIO_SECRET_KEY!,
    })
  }
  return minioClient
}

const BUCKET_NAME = process.env.MINIO_BUCKET_NAME || 'uploads'

// Ensure bucket exists (call this manually when needed, not at import)
export async function initMinio() {
  try {
    const client = getClient()
    const exists = await client.bucketExists(BUCKET_NAME)
    if (!exists) {
      await client.makeBucket(BUCKET_NAME, 'us-east-1')
      console.log(`MinIO bucket "${BUCKET_NAME}" created`)
    }
  } catch (error) {
    console.error('MinIO initialization error:', error)
  }
}

// Upload file and return relative path (not full URL)
export async function uploadFile(
  file: File,
  path: string
): Promise<string> {
  const client = getClient()
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  await client.putObject(BUCKET_NAME, path, buffer, file.size, {
    'Content-Type': file.type,
  })

  // Return only the path, not the full URL
  return path
}

// Delete file from MinIO
export async function deleteFile(path: string): Promise<void> {
  const client = getClient()
  await client.removeObject(BUCKET_NAME, path)
}

// Get public URL for a path (for reference, should use proxy in production)
export function getPublicUrl(path: string): string {
  return `/api/images/${path}`
}

export { BUCKET_NAME }
