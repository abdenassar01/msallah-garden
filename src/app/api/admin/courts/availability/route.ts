import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const courtId = searchParams.get('courtId')

    const availability = await prisma.courtAvailability.findMany({
      where: courtId ? { courtId } : undefined,
      include: {
        court: {
          select: {
            id: true,
            name: true,
            nameFr: true,
          },
        },
      },
      orderBy: [
        { dayOfWeek: 'asc' },
        { timeSlotStart: 'asc' },
      ],
    })

    return NextResponse.json(availability)
  } catch (error) {
    console.error('Error fetching court availability:', error)
    return NextResponse.json(
      { error: 'Failed to fetch court availability' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { courtId, dayOfWeek, timeSlotStart, timeSlotEnd, isAvailable } = body

    if (!courtId || dayOfWeek === undefined || !timeSlotStart || !timeSlotEnd) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if court exists
    const court = await prisma.court.findUnique({
      where: { id: courtId },
    })

    if (!court) {
      return NextResponse.json(
        { error: 'Court not found' },
        { status: 404 }
      )
    }

    // Upsert the availability slot
    const availability = await prisma.courtAvailability.upsert({
      where: {
        courtId_dayOfWeek_timeSlotStart: {
          courtId,
          dayOfWeek,
          timeSlotStart,
        },
      },
      update: {
        timeSlotEnd,
        isAvailable,
      },
      create: {
        courtId,
        dayOfWeek,
        timeSlotStart,
        timeSlotEnd,
        isAvailable,
      },
    })

    return NextResponse.json(availability)
  } catch (error) {
    console.error('Error creating court availability:', error)
    return NextResponse.json(
      { error: 'Failed to create court availability' },
      { status: 500 }
    )
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, isAvailable } = body

    if (!id || isAvailable === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const availability = await prisma.courtAvailability.update({
      where: { id },
      data: { isAvailable },
    })

    return NextResponse.json(availability)
  } catch (error) {
    console.error('Error updating court availability:', error)
    return NextResponse.json(
      { error: 'Failed to update court availability' },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Missing id parameter' },
        { status: 400 }
      )
    }

    await prisma.courtAvailability.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting court availability:', error)
    return NextResponse.json(
      { error: 'Failed to delete court availability' },
      { status: 500 }
    )
  }
}
