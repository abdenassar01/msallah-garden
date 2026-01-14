import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { sportTypeSchema } from '@/lib/validations'
import { ZodError } from 'zod'

// GET single sport type (admin only)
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

    const sportType = await prisma.sportType.findUnique({
      where: { id },
      include: {
        courts: true,
      },
    })

    if (!sportType) {
      return NextResponse.json({ error: 'Sport type not found' }, { status: 404 })
    }

    return NextResponse.json(sportType)
  } catch (error) {
    console.error('Error fetching sport type:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// PUT update sport type (admin only)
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
    const validatedData = sportTypeSchema.parse(body)

    // Check if name is taken by another sport type
    if (validatedData.name) {
      const existing = await prisma.sportType.findFirst({
        where: {
          name: validatedData.name,
          NOT: { id },
        },
      })

      if (existing) {
        return NextResponse.json({ error: 'Sport type with this name already exists' }, { status: 400 })
      }
    }

    // Update sport type
    const sportType = await prisma.sportType.update({
      where: { id },
      data: validatedData,
    })

    return NextResponse.json(sportType)
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error updating sport type:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// DELETE sport type (admin only)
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

    // Check if sport type is used by any courts
    const courtsCount = await prisma.court.count({
      where: { sportTypeId: id },
    })

    if (courtsCount > 0) {
      return NextResponse.json(
        { error: `Cannot delete sport type that is used by ${courtsCount} court(s)` },
        { status: 400 }
      )
    }

    await prisma.sportType.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Sport type deleted successfully' })
  } catch (error) {
    console.error('Error deleting sport type:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
