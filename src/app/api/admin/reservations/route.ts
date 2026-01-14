import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from '@/lib/auth'
import { authOptions } from '@/lib/auth'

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
    const status = searchParams.get('status')
    const userId = searchParams.get('userId')
    const courtId = searchParams.get('courtId')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    const where: any = {}

    if (status && ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'].includes(status)) {
      where.status = status
    }

    if (userId) {
      where.userId = userId
    }

    if (courtId) {
      where.courtId = courtId
    }

    if (dateFrom || dateTo) {
      where.date = {}
      if (dateFrom) where.date.gte = new Date(dateFrom)
      if (dateTo) where.date.lte = new Date(dateTo)
    }

    const [reservations, total] = await Promise.all([
      prisma.reservation.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
          court: true,
          equipmentRentals: {
            include: {
              equipment: true,
            },
          },
        },
        orderBy: { date: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.reservation.count({ where }),
    ])

    return NextResponse.json({
      reservations,
      total,
      limit,
      offset,
    })
  } catch (error) {
    console.error('Get all reservations error:', error)
    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const { id, ...updateData } = body

    if (!id) {
      return NextResponse.json(
        { error: 'Reservation ID is required' },
        { status: 400 }
      )
    }

    // Validate status
    if (updateData.status && !['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'].includes(updateData.status)) {
      return NextResponse.json(
        { error: 'Invalid status value' },
        { status: 400 }
      )
    }

    // If cancelling, process refund
    if (updateData.status === 'CANCELLED') {
      const reservation = await prisma.reservation.findUnique({
        where: { id },
        include: { user: true },
      })

      if (!reservation) {
        return NextResponse.json(
          { error: 'Reservation not found' },
          { status: 404 }
        )
      }

      if (reservation.status === 'CANCELLED') {
        return NextResponse.json(
          { error: 'Reservation is already cancelled' },
          { status: 400 }
        )
      }

      // Refund the user
      await prisma.$transaction(async (tx) => {
        // Update reservation status
        await tx.reservation.update({
          where: { id },
          data: {
            status: 'CANCELLED',
            cancelledAt: new Date(),
            notes: updateData.notes || reservation.notes,
          },
        })

        // Refund balance
        await tx.user.update({
          where: { id: reservation.userId },
          data: {
            balance: {
              increment: reservation.totalPrice,
            },
          },
        })

        // Create refund transaction
        await tx.balanceTransaction.create({
          data: {
            userId: reservation.userId,
            type: 'REFUND',
            amount: reservation.totalPrice,
            status: 'COMPLETED',
            description: `Refund for cancelled reservation (Court: ${reservation.courtId})`,
            processedBy: session.user.id,
          },
        })
      })

      return NextResponse.json({ message: 'Reservation cancelled and refunded' })
    }

    // Regular update
    const reservation = await prisma.reservation.update({
      where: { id },
      data: {
        ...updateData,
        updatedAt: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        court: true,
      },
    })

    return NextResponse.json(reservation)
  } catch (error) {
    console.error('Update reservation error:', error)
    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
