import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET public content by slug
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

    const contentPage = await prisma.contentPage.findUnique({
      where: { slug },
    })

    if (!contentPage) {
      return NextResponse.json({ error: 'Content not found' }, { status: 404 })
    }

    if (!contentPage.isActive) {
      return NextResponse.json({ error: 'Content not available' }, { status: 404 })
    }

    return NextResponse.json(contentPage)
  } catch (error) {
    console.error('Error fetching content:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
