import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { contentPageSchema } from '@/lib/validations'
import { ZodError } from 'zod'

// GET single content page (admin only)
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const { id } = await params

    const contentPage = await prisma.contentPage.findUnique({
      where: { id },
    })

    if (!contentPage) {
      return NextResponse.json({ error: 'Content page not found' }, { status: 404 })
    }

    return NextResponse.json(contentPage)
  } catch (error) {
    console.error('Error fetching content page:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// PUT update content page (admin only)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const { id } = await params
    const body = await req.json()

    // Validate with Zod
    const validatedData = contentPageSchema.parse(body)

    // Check if slug is taken by another page
    if (validatedData.slug) {
      const existing = await prisma.contentPage.findFirst({
        where: {
          slug: validatedData.slug,
          NOT: { id },
        },
      })

      if (existing) {
        return NextResponse.json({ error: 'Slug already exists' }, { status: 400 })
      }
    }

    // Update content page
    const contentPage = await prisma.contentPage.update({
      where: { id },
      data: {
        ...validatedData,
        updatedBy: session.user.id,
      },
    })

    return NextResponse.json(contentPage)
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error updating content page:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// DELETE content page (admin only)
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const { id } = await params

    await prisma.contentPage.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Content page deleted successfully' })
  } catch (error) {
    console.error('Error deleting content page:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
