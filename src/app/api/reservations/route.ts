import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createReservationSchema } from '@/lib/validations'
import { ZodError } from 'zod'
import { getServerSession } from '@/lib/auth'
import { authOptions } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = parseInt(searchParams.get('offset') || '0')

    const where: any = {
      userId: session.user.id,
    }

    if (status && ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'].includes(status)) {
      where.status = status
    }

    const [reservations, total] = await Promise.all([
      prisma.reservation.findMany({
        where,
        include: {
          court: true,
          coach: true,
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
    console.error('Get reservations error:', error)
    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { playerNames, equipmentIds, coachId, ...restBody } = body

    // Validate base reservation fields
    const validatedData = createReservationSchema.parse(restBody)

    // Parse the date
    const reservationDate = new Date(validatedData.date)

    // Check if court exists and is available
    const court = await prisma.court.findUnique({
      where: { id: validatedData.courtId },
      include: {
        pricingRules: {
          where: { dayOfWeek: reservationDate.getDay() },
        },
      },
    })

    if (!court) {
      return NextResponse.json(
        { error: 'Court not found' },
        { status: 404 }
      )
    }

    if (!court.isAvailable) {
      return NextResponse.json(
        { error: 'Court is not available for booking' },
        { status: 400 }
      )
    }

    // Check for conflicting reservations
    const conflictingReservation = await prisma.reservation.findFirst({
      where: {
        courtId: validatedData.courtId,
        date: reservationDate,
        status: { in: ['PENDING', 'CONFIRMED'] },
        OR: [
          {
            AND: [
              { startTime: { lt: validatedData.endTime } },
              { endTime: { gt: validatedData.startTime } },
            ],
          },
        ],
      },
    })

    if (conflictingReservation) {
      return NextResponse.json(
        { error: 'Court is already booked for this time slot' },
        { status: 409 }
      )
    }

    // Find pricing rule for the time slot
    const pricingRule = court.pricingRules.find((rule) => {
      return (
        validatedData.startTime >= rule.timeSlotStart &&
        validatedData.endTime <= rule.timeSlotEnd
      )
    })

    if (!pricingRule) {
      return NextResponse.json(
        { error: 'No pricing found for this time slot' },
        { status: 400 }
      )
    }

    // Get user to check if member
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const isMember = user.isMember
    let totalPrice = Number(isMember ? pricingRule.memberPrice : pricingRule.nonMemberPrice)

    // Calculate equipment prices
    let equipmentTotal = 0
    if (equipmentIds && equipmentIds.length > 0) {
      for (const item of equipmentIds) {
        const equipment = await prisma.equipment.findUnique({
          where: { id: item.equipmentId },
        })

        if (equipment) {
          const price = isMember ? Number(equipment.memberPrice) : Number(equipment.nonMemberPrice)
          equipmentTotal += price * item.quantity
        }
      }
    }

    // Calculate coach price
    let coachPrice = 0
    if (coachId) {
      const coach = await prisma.coach.findUnique({
        where: { id: coachId },
      })

      if (coach && coach.isActive) {
        coachPrice = Number(coach.price)
      } else {
        return NextResponse.json(
          { error: 'Invalid coach selected' },
          { status: 400 }
        )
      }
    }

    totalPrice = Number(totalPrice) + equipmentTotal + coachPrice

    // Check if user has sufficient balance
    if (Number(user.balance) < totalPrice) {
      return NextResponse.json(
        {
          error: 'Insufficient balance',
          currentBalance: Number(user.balance),
          required: Number(totalPrice),
        },
        { status: 400 }
      )
    }

    // Create reservation and deduct balance in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create the reservation
      const reservation = await tx.reservation.create({
        data: {
          userId: session.user.id,
          courtId: validatedData.courtId,
          date: reservationDate,
          startTime: validatedData.startTime,
          endTime: validatedData.endTime,
          totalPrice,
          isMemberPrice: isMember,
          notes: validatedData.notes,
          playerNames: playerNames || [],
          coachId,
          status: 'CONFIRMED',
        },
        include: {
          court: true,
          coach: true,
        },
      })

      // Create equipment rentals if provided
      if (equipmentIds && equipmentIds.length > 0) {
        for (const item of equipmentIds) {
          await tx.equipmentRental.create({
            data: {
              userId: session.user.id,
              equipmentId: item.equipmentId,
              reservationId: reservation.id,
              quantity: item.quantity,
              totalPrice: isMember ? Number((await prisma.equipment.findUnique({ where: { id: item.equipmentId } }))!.memberPrice) * item.quantity : Number((await prisma.equipment.findUnique({ where: { id: item.equipmentId } }))!.nonMemberPrice) * item.quantity,
              isMemberPrice: isMember,
              status: 'ACTIVE',
            },
          })
        }
      }

      // Deduct from user balance
      await tx.user.update({
        where: { id: session.user.id },
        data: {
          balance: {
            decrement: totalPrice,
          },
        },
      })

      // Create balance transaction record
      const description = `Reservation for ${court.name} on ${reservationDate.toLocaleDateString()}`
        + (coachId ? ` with coach` : '')
        + (equipmentIds?.length > 0 ? ` + equipment` : '')

      await tx.balanceTransaction.create({
        data: {
          userId: session.user.id,
          type: 'RESERVATION',
          amount: totalPrice,
          status: 'COMPLETED',
          description,
        },
      })

      return reservation
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error('Create reservation error:', error)

    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
