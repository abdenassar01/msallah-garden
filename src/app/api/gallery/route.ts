import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET visible gallery images for public display
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')
    const limit = parseInt(searchParams.get('limit') || '50')

    const where: any = {
      isVisible: true,
    }

    if (category && ['courts', 'equipment', 'action', 'facility'].includes(category)) {
      where.category = category
    }

    const images = await prisma.galleryImage.findMany({
      where,
      orderBy: { order: 'asc' },
      take: limit,
    })

    return NextResponse.json({ images })
  } catch (error) {
    console.error('Get gallery error:', error)
    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
