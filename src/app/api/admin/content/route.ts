import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { contentPageSchema } from '@/lib/validations'
import { ZodError } from 'zod'

// GET all content pages (admin only)
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const contentPages = await prisma.contentPage.findMany({
      orderBy: [{ isActive: 'desc' }, { updatedAt: 'desc' }],
    })

    return NextResponse.json(contentPages)
  } catch (error) {
    console.error('Error fetching content pages:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// POST create new content page (admin only)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const body = await req.json()

    // Validate with Zod
    const validatedData = contentPageSchema.parse(body)

    // Check if slug already exists
    const existing = await prisma.contentPage.findUnique({
      where: { slug: validatedData.slug },
    })

    if (existing) {
      return NextResponse.json({ error: 'Slug already exists' }, { status: 400 })
    }

    // Create content page
    const contentPage = await prisma.contentPage.create({
      data: {
        ...validatedData,
        updatedBy: session.user.id,
      },
    })

    return NextResponse.json(contentPage, { status: 201 })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error creating content page:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
