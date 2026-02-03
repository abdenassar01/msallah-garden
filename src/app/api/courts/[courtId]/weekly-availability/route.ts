import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Helper function to convert HH:MM to minutes for comparison
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

const weeklyAvailabilitySchema = z.object({
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format. Use YYYY-MM-DD'),
})

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ courtId: string }> }
) {
  try {
    const { courtId } = await params
    const { searchParams } = new URL(req.url)
    const query = Object.fromEntries(searchParams.entries())

    const validatedQuery = weeklyAvailabilitySchema.parse(query)

    const startDate = new Date(validatedQuery.startDate)

    // Calculate end date (7 days from start)
    const endDate = new Date(startDate)
    endDate.setDate(endDate.getDate() + 7)

    // Get the court
    const court = await prisma.court.findUnique({
      where: { id: courtId },
      select: {
        id: true,
        name: true,
        openHourStart: true,
        openHourEnd: true,
        timeSlotDuration: true,
        isAvailable: true,
      },
    })

    if (!court || !court.isAvailable) {
      return NextResponse.json({ error: 'Court not found or unavailable' }, { status: 404 })
    }

    // Get pricing rules and availability slots for the week
    const pricingRules = await prisma.courtPricing.findMany({
      where: { courtId },
    })

    const availabilitySlots = await prisma.courtAvailability.findMany({
      where: { courtId },
    })

    // Get all reservations for the week
    const reservations = await prisma.reservation.findMany({
      where: {
        courtId,
        date: {
          gte: startDate,
          lt: endDate,
        },
        status: { in: ['CONFIRMED', 'PENDING'] },
      },
      select: {
        id: true,
        date: true,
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

    // Generate availability for each day
    const weeklyData: Record<string, {
      slots: Array<{
        startTime: string
        endTime: string
        status: 'AVAILABLE' | 'RESERVED' | 'UNAVAILABLE'
        pricing?: {
          memberPrice: number | null
          nonMemberPrice: number | null
        }
        reservation?: {
          id: string
          user: {
            id: string
            name: string
          }
        }
      }>
    }> = {}

    const slotDuration = court.timeSlotDuration || 60
    const openStart = court.openHourStart || '08:00'
    const openEnd = court.openHourEnd || '20:00'

    const [startHour, startMin] = openStart.split(':').map(Number)
    const [endHour, endMin] = openEnd.split(':').map(Number)

    // Process each day of the week
    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const currentDate = new Date(startDate)
      currentDate.setDate(startDate.getDate() + dayOffset)

      const dateStr = currentDate.toISOString().split('T')[0]
      const dayOfWeek = currentDate.getDay()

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
        reservation?: {
          id: string
          user: {
            id: string
            name: string
          }
        }
      }> = []

      // Get reservations for this specific date
      const dayReservations = reservations.filter(r => {
        const reservationDate = new Date(r.date).toISOString().split('T')[0]
        return reservationDate === dateStr
      })

      // Get pricing rules for this day
      const dayPricingRules = pricingRules.filter(pr => pr.dayOfWeek === dayOfWeek)

      // Get availability slots for this day
      const dayAvailabilitySlots = availabilitySlots.filter(as => as.dayOfWeek === dayOfWeek)

      // Generate all slots for this day
      while (currentMinutes + slotDuration <= endMinutes) {
        const slotStartMinutes = currentMinutes
        const slotEndMinutes = currentMinutes + slotDuration

        const slotStart = `${String(Math.floor(slotStartMinutes / 60)).padStart(2, '0')}:${String(slotStartMinutes % 60).padStart(2, '0')}`
        const slotEnd = `${String(Math.floor(slotEndMinutes / 60)).padStart(2, '0')}:${String(slotEndMinutes % 60).padStart(2, '0')}`

        // Check if slot is explicitly blocked in availability slots
        const matchingAvailabilitySlot = dayAvailabilitySlots.find((slot) => {
          const slotStartMinutes = timeToMinutes(slot.timeSlotStart)
          const slotEndMinutes = timeToMinutes(slot.timeSlotEnd)
          return slotStartMinutes >= slotStartMinutes && slotEndMinutes <= slotEndMinutes
        })

        // If there's a matching slot and it's marked as unavailable, mark as unavailable
        if (matchingAvailabilitySlot && !matchingAvailabilitySlot.isAvailable) {
          slots.push({
            startTime: slotStart,
            endTime: slotEnd,
            status: 'UNAVAILABLE',
          })
          currentMinutes += slotDuration
          continue
        }

        // Check for overlapping reservations
        const hasReservation = dayReservations.some((reservation) => {
          const resStartMinutes = timeToMinutes(reservation.startTime)
          const resEndMinutes = timeToMinutes(reservation.endTime)
          return slotEndMinutes > resStartMinutes && slotStartMinutes < resEndMinutes
        })

        // Find pricing for this slot
        let memberPrice = null
        let nonMemberPrice = null

        const matchingPricing = dayPricingRules.find((rule) => {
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
          const reservation = dayReservations.find((res) => {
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

      weeklyData[dateStr] = { slots }
    }

    return NextResponse.json({
      courtId,
      startDate: validatedQuery.startDate,
      weeklyData,
      court: {
        id: court.id,
        name: court.name,
        openHourStart: court.openHourStart,
        openHourEnd: court.openHourEnd,
        timeSlotDuration: court.timeSlotDuration || 60,
      },
    })
  } catch (error) {
    console.error('Weekly availability error:', error)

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
