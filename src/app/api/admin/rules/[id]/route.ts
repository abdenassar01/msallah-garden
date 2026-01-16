import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ruleSectionSchema } from '@/lib/validations'
import { ZodError } from 'zod'

// GET single rule section (admin only)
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

    const rule = await prisma.ruleSection.findUnique({
      where: { id },
    })

    if (!rule) {
      return NextResponse.json({ error: 'Rule section not found' }, { status: 404 })
    }

    return NextResponse.json(rule)
  } catch (error) {
    console.error('Error fetching rule section:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// PUT update rule section (admin only)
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
    const validatedData = ruleSectionSchema.parse(body)

    // Update rule section
    const rule = await prisma.ruleSection.update({
      where: { id },
      data: validatedData,
    })

    return NextResponse.json(rule)
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error updating rule section:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// DELETE rule section (admin only)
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

    // Delete rule section
    await prisma.ruleSection.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Rule section deleted successfully' })
  } catch (error) {
    console.error('Error deleting rule section:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
