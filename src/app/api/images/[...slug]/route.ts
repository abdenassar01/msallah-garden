import { NextRequest, NextResponse } from 'next/server'
import { getClient, BUCKET_NAME } from '@/lib/minio'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string[] }> }
) {
  try {
    const { slug } = await params
    if (!slug || slug.length === 0) {
      return NextResponse.json({ error: 'File path required' }, { status: 400 })
    }

    // Join the slug parts to form the file name
    const fileName = slug.join('/')

    console.log('Image proxy request for:', fileName)

    const minioClient = getClient()

    // Check if file exists first
    try {
      const stat = await minioClient.statObject(BUCKET_NAME, fileName)
      console.log('File found in MinIO:', fileName, 'Size:', stat.size)
    } catch (statError) {
      console.error('File not found in MinIO:', fileName, statError)
      return NextResponse.json(
        { error: 'Image not found' },
        { status: 404 }
      )
    }

    // Get the object from MinIO
    const objectStream = await minioClient.getObject(BUCKET_NAME, fileName)

    // Get file metadata
    const stat = await minioClient.statObject(BUCKET_NAME, fileName)

    // Set appropriate headers
    const headers = new Headers()
    headers.set('Content-Type', stat.metaData?.['content-type'] || 'image/jpeg')
    headers.set('Content-Length', stat.size.toString())
    headers.set('Cache-Control', 'public, max-age=31536000, immutable') // Cache for 1 year
    headers.set('Access-Control-Allow-Origin', '*') // Allow CORS for image access
    headers.set('Cross-Origin-Resource-Policy', 'cross-origin')

    // Stream the response instead of loading into memory
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of objectStream) {
            controller.enqueue(chunk)
          }
          controller.close()
        } catch (error) {
          console.error('Error streaming image:', error)
          controller.error(error)
        }
      },
    })

    return new NextResponse(readableStream, {
      status: 200,
      headers,
    })
  } catch (error) {
    console.error('Error serving image:', error)
    return NextResponse.json(
      { error: 'Image not found' },
      { status: 404 }
    )
  }
}
