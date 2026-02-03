import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Helper function to convert HH:MM to minutes for comparison
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

const dailyAvailabilitySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format. Use YYYY-MM-DD'),
})

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ courtId: string }> }
) {
  try {
    const { courtId } = await params
    const { searchParams } = new URL(req.url)
    const query = Object.fromEntries(searchParams.entries())

    const validatedQuery = dailyAvailabilitySchema.parse(query)

    const requestedDate = new Date(validatedQuery.date)
    const dayOfWeek = requestedDate.getDay()

    // Get the court with pricing and availability rules
    const court = await prisma.court.findUnique({
      where: { id: courtId },
      include: {
        pricingRules: {
          where: { dayOfWeek },
        },
        availabilitySlots: {
          where: { dayOfWeek },
        },
      },
    })

    if (!court) {
      return NextResponse.json({ error: 'Court not found' }, { status: 404 })
    }

    if (!court.isAvailable) {
      return NextResponse.json({
        courtId,
        date: validatedQuery.date,
        slots: [],
        court: {
          id: court.id,
          name: court.name,
          openHourStart: court.openHourStart,
          openHourEnd: court.openHourEnd,
          timeSlotDuration: court.timeSlotDuration || 60,
        },
      })
    }

    // Generate all time slots for this court
    const openStart = court.openHourStart || '08:00'
    const openEnd = court.openHourEnd || '20:00'
    const slotDuration = court.timeSlotDuration || 60

    const [startHour, startMin] = openStart.split(':').map(Number)
    const [endHour, endMin] = openEnd.split(':').map(Number)

    let currentMinutes = startHour * 60 + startMin
    const endMinutes = endHour * 60 + endMin

    const slots: Array<{
      startTime: string
      endTime: string
      status: 'AVAILABLE' | 'RESERVED' | 'UNAVAILABLE'
      pricing?: {
        memberPrice: number | null
        nonMemberPrice: number | null
      }
    }> = []

    // Get all reservations for this court on this date
    const existingReservations = await prisma.reservation.findMany({
      where: {
        courtId,
        date: requestedDate,
        status: { in: ['CONFIRMED', 'PENDING'] },
      },
      select: {
        id: true,
        startTime: true,
        endTime: true,
        userId: true,
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    // Generate all slots
    while (currentMinutes + slotDuration <= endMinutes) {
      const slotStartMinutes = currentMinutes
      const slotEndMinutes = currentMinutes + slotDuration

      const slotStart = `${String(Math.floor(slotStartMinutes / 60)).padStart(2, '0')}:${String(slotStartMinutes % 60).padStart(2, '0')}`
      const slotEnd = `${String(Math.floor(slotEndMinutes / 60)).padStart(2, '0')}:${String(slotEndMinutes % 60).padStart(2, '0')}`

      // Check if slot is explicitly blocked in availability slots
      const matchingSlot = court.availabilitySlots.find((slot) => {
        const slotStartMinutes = timeToMinutes(slot.timeSlotStart)
        const slotEndMinutes = timeToMinutes(slot.timeSlotEnd)
        return slotStartMinutes >= slotStartMinutes && slotEndMinutes <= slotEndMinutes
      })

      // If there's a matching slot and it's marked as unavailable, mark as unavailable
      if (matchingSlot && !matchingSlot.isAvailable) {
        slots.push({
          startTime: slotStart,
          endTime: slotEnd,
          status: 'UNAVAILABLE',
        })
        currentMinutes += slotDuration
        continue
      }

      // Check for overlapping reservations
      const hasReservation = existingReservations.some((reservation) => {
        const resStartMinutes = timeToMinutes(reservation.startTime)
        const resEndMinutes = timeToMinutes(reservation.endTime)
        return slotEndMinutes > resStartMinutes && slotStartMinutes < resEndMinutes
      })

      // Find pricing for this slot
      let memberPrice = null
      let nonMemberPrice = null

      const matchingPricing = court.pricingRules.find((rule) => {
        const ruleStartMinutes = timeToMinutes(rule.timeSlotStart)
        const ruleEndMinutes = timeToMinutes(rule.timeSlotEnd)
        return slotStartMinutes >= ruleStartMinutes && slotEndMinutes <= ruleEndMinutes
      })

      if (matchingPricing) {
        memberPrice = Number(matchingPricing.memberPrice)
        nonMemberPrice = Number(matchingPricing.nonMemberPrice)
      }

      if (hasReservation) {
        // Find the reservation for this slot to get user info
        const reservation = existingReservations.find((res) => {
          const resStartMinutes = timeToMinutes(res.startTime)
          const resEndMinutes = timeToMinutes(res.endTime)
          return slotEndMinutes > resStartMinutes && slotStartMinutes < resEndMinutes
        })

        slots.push({
          startTime: slotStart,
          endTime: slotEnd,
          status: 'RESERVED',
          pricing: {
            memberPrice,
            nonMemberPrice,
          },
          reservation: reservation ? {
            id: reservation.id,
            user: {
              id: reservation.user.id,
              name: reservation.user.name,
            },
          } : undefined,
        })
      } else {
        slots.push({
          startTime: slotStart,
          endTime: slotEnd,
          status: 'AVAILABLE',
          pricing: {
            memberPrice,
            nonMemberPrice,
          },
        })
      }

      currentMinutes += slotDuration
    }

    return NextResponse.json({
      courtId,
      date: validatedQuery.date,
      slots,
      court: {
        id: court.id,
        name: court.name,
        openHourStart: court.openHourStart,
        openHourEnd: court.openHourEnd,
        timeSlotDuration: court.timeSlotDuration || 60,
      },
    })
  } catch (error) {
    console.error('Daily availability error:', error)

    if (error instanceof z.ZodError) {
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
