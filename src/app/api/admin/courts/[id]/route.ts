import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { courtSchema } from '@/lib/validations'
import { ZodError } from 'zod'

// GET single court (admin only)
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

    const court = await prisma.court.findUnique({
      where: { id },
      include: {
        sportType: true,
        pricingRules: true,
        _count: {
          select: { reservations: true },
        },
      },
    })

    if (!court) {
      return NextResponse.json({ error: 'Court not found' }, { status: 404 })
    }

    return NextResponse.json(court)
  } catch (error) {
    console.error('Error fetching court:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// PUT update court (admin only)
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
    const validatedData = courtSchema.parse(body)

    // Update court
    const court = await prisma.court.update({
      where: { id },
      data: validatedData,
    })

    return NextResponse.json(court)
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error updating court:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// DELETE court (admin only)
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

    // Check if court has existing reservations
    const reservationsCount = await prisma.reservation.count({
      where: { courtId: id },
    })

    if (reservationsCount > 0) {
      return NextResponse.json(
        { error: `Cannot delete court that has ${reservationsCount} reservation(s)` },
        { status: 400 }
      )
    }

    // Delete pricing rules first
    await prisma.courtPricing.deleteMany({
      where: { courtId: id },
    })

    // Delete court
    await prisma.court.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Court deleted successfully' })
  } catch (error) {
    console.error('Error deleting court:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
