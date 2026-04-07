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

    // Process each day of the week
    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const currentDate = new Date(startDate)
      currentDate.setDate(startDate.getDate() + dayOffset)

      const dateStr = currentDate.toISOString().split('T')[0]
      const dayOfWeek = currentDate.getDay()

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

      // Generate slots based on pricing rules instead of court opening hours
      // Sort pricing rules by start time to process in order
      const sortedPricingRules = dayPricingRules.sort((a, b) =>
        timeToMinutes(a.timeSlotStart) - timeToMinutes(b.timeSlotStart)
      )

      // Generate slots for each pricing rule
      for (const pricingRule of sortedPricingRules) {
        const ruleStartMinutes = timeToMinutes(pricingRule.timeSlotStart)
        const ruleEndMinutes = timeToMinutes(pricingRule.timeSlotEnd)

        // Check if this entire pricing slot is blocked by availability
        const matchingAvailabilitySlot = dayAvailabilitySlots.find((slot) => {
          const slotStartMinutes = timeToMinutes(slot.timeSlotStart)
          const slotEndMinutes = timeToMinutes(slot.timeSlotEnd)
          // Check if the pricing slot overlaps with or is within an availability slot
          return ruleStartMinutes >= slotStartMinutes && ruleEndMinutes <= slotEndMinutes
        })

        // If there's a matching slot and it's marked as unavailable, mark entire range as unavailable
        if (matchingAvailabilitySlot && !matchingAvailabilitySlot.isAvailable) {
          // Still add the slot as unavailable so users see it exists but is not bookable
          slots.push({
            startTime: pricingRule.timeSlotStart,
            endTime: pricingRule.timeSlotEnd,
            status: 'UNAVAILABLE',
            pricing: {
              memberPrice: Number(pricingRule.memberPrice),
              nonMemberPrice: Number(pricingRule.nonMemberPrice),
            },
          })
          continue
        }

        // Generate individual time slots within this pricing rule range
        let currentMinutes = ruleStartMinutes
        while (currentMinutes + slotDuration <= ruleEndMinutes) {
          const slotStartMinutes = currentMinutes
          const slotEndMinutes = currentMinutes + slotDuration

          const slotStart = `${String(Math.floor(slotStartMinutes / 60)).padStart(2, '0')}:${String(slotStartMinutes % 60).padStart(2, '0')}`
          const slotEnd = `${String(Math.floor(slotEndMinutes / 60)).padStart(2, '0')}:${String(slotEndMinutes % 60).padStart(2, '0')}`

          // Check for overlapping reservations
          const hasReservation = dayReservations.some((reservation) => {
            const resStartMinutes = timeToMinutes(reservation.startTime)
            const resEndMinutes = timeToMinutes(reservation.endTime)
            return slotEndMinutes > resStartMinutes && slotStartMinutes < resEndMinutes
          })

          // Check if this specific slot is blocked
          const slotBlocked = dayAvailabilitySlots.some((slot) => {
            const slotStartMinutes = timeToMinutes(slot.timeSlotStart)
            const slotEndMinutes = timeToMinutes(slot.timeSlotEnd)
            return !slot.isAvailable &&
              slotStartMinutes >= slotStartMinutes &&
              slotEndMinutes <= slotEndMinutes
          })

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
                memberPrice: Number(pricingRule.memberPrice),
                nonMemberPrice: Number(pricingRule.nonMemberPrice),
              },
              reservation: reservation ? {
                id: reservation.id,
                user: {
                  id: reservation.user.id,
                  name: reservation.user.name,
                },
              } : undefined,
            })
          } else if (slotBlocked) {
            slots.push({
              startTime: slotStart,
              endTime: slotEnd,
              status: 'UNAVAILABLE',
            })
          } else {
            slots.push({
              startTime: slotStart,
              endTime: slotEnd,
              status: 'AVAILABLE',
              pricing: {
                memberPrice: Number(pricingRule.memberPrice),
                nonMemberPrice: Number(pricingRule.nonMemberPrice),
              },
            })
          }

          currentMinutes += slotDuration
        }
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
