import * as Minio from 'minio'

let minioClient: Minio.Client | null = null

function getClient(): Minio.Client {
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

// Upload file and return public URL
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

  // Construct public URL
  const protocol = process.env.MINIO_USE_SSL === 'true' ? 'https' : 'http'
  const port = process.env.MINIO_USE_SSL === 'true'
    ? (process.env.MINIO_PORT === '443' ? '' : `:${process.env.MINIO_PORT}`)
    : (process.env.MINIO_PORT === '80' ? '' : `:${process.env.MINIO_PORT}`)

  return `${protocol}://${process.env.MINIO_ENDPOINT}${port}/${BUCKET_NAME}/${path}`
}

// Delete file from MinIO
export async function deleteFile(path: string): Promise<void> {
  const client = getClient()
  await client.removeObject(BUCKET_NAME, path)
}

export { BUCKET_NAME }
