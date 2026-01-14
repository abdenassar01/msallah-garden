import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { courtAvailabilityQuerySchema } from '@/lib/validations'
import { ZodError } from 'zod'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const query = Object.fromEntries(searchParams.entries())

    const validatedQuery = courtAvailabilityQuerySchema.parse({
      date: query.date,
      startTime: query.startTime,
      endTime: query.endTime,
    })

    const requestedDate = new Date(validatedQuery.date)
    const dayOfWeek = requestedDate.getDay()

    // Get all available courts
    const courts = await prisma.court.findMany({
      where: { isAvailable: true },
      include: {
        pricingRules: {
          where: { dayOfWeek },
        },
      },
    })

    // Get existing reservations for the date
    const existingReservations = await prisma.reservation.findMany({
      where: {
        date: requestedDate,
        status: { in: ['CONFIRMED', 'PENDING'] },
      },
    })

    // Filter out courts that are booked during the requested time slot
    let availableCourts = courts

    if (validatedQuery.startTime && validatedQuery.endTime) {
      const requestedStart = validatedQuery.startTime
      const requestedEnd = validatedQuery.endTime

      availableCourts = courts.filter((court) => {
        const courtReservations = existingReservations.filter(
          (r) => r.courtId === court.id
        )

        // Check if any reservation overlaps with the requested time slot
        const hasOverlap = courtReservations.some((reservation) => {
          // No overlap if the requested slot ends before or starts after the existing reservation
          return (
            requestedEnd > reservation.startTime &&
            requestedStart < reservation.endTime
          )
        })

        return !hasOverlap
      })
    }

    // Calculate price for each court based on user type (member/non-member)
    const courtsWithPricing = availableCourts.map((court) => {
      let memberPrice = null
      let nonMemberPrice = null

      if (validatedQuery.startTime && validatedQuery.endTime) {
        // Find matching pricing rule for the time slot
        const matchingPricing = court.pricingRules.find((rule) => {
          return (
            validatedQuery.startTime! >= rule.timeSlotStart &&
            validatedQuery.endTime! <= rule.timeSlotEnd
          )
        })

        if (matchingPricing) {
          memberPrice = matchingPricing.memberPrice
          nonMemberPrice = matchingPricing.nonMemberPrice
        }
      }

      return {
        id: court.id,
        name: court.name,
        description: court.description,
        type: court.type,
        surface: court.surface,
        lighting: court.lighting,
        pricing: {
          memberPrice,
          nonMemberPrice,
        },
      }
    })

    return NextResponse.json({
      date: validatedQuery.date,
      startTime: validatedQuery.startTime || null,
      endTime: validatedQuery.endTime || null,
      availableCourts: courtsWithPricing,
      total: courtsWithPricing.length,
    })
  } catch (error) {
    console.error('Court availability error:', error)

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
