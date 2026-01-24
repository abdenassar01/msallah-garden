import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from '@/lib/auth'
import { authOptions } from '@/lib/auth'

// GET all gallery images (admin)
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')
    const limit = parseInt(searchParams.get('limit') || '100')
    const offset = parseInt(searchParams.get('offset') || '0')

    const where: any = {}

    if (category && ['courts', 'equipment', 'action', 'facility'].includes(category)) {
      where.category = category
    }

    const [images, total] = await Promise.all([
      prisma.galleryImage.findMany({
        where,
        orderBy: [{ category: 'asc' }, { order: 'asc' }],
        take: limit,
        skip: offset,
      }),
      prisma.galleryImage.count({ where }),
    ])

    // Convert paths to proxy URLs
    const imagesWithUrls = images.map(img => ({
      ...img,
      imageUrl: img.imagePath.startsWith('http')
        ? img.imagePath
        : `/api/images/${img.imagePath}`
    }))

    return NextResponse.json({
      images: imagesWithUrls,
      total,
      limit,
      offset,
    })
  } catch (error) {
    console.error('Get gallery admin error:', error)
    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
