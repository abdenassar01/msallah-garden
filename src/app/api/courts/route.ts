import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const courts = await prisma.court.findMany({
      where: {
        isAvailable: true,
      },
      include: {
        sportType: {
          select: {
            id: true,
            name: true,
            nameFr: true,
            icon: true,
            isActive: true,
          },
        },
      },
      orderBy: [
        { name: 'asc' },
      ],
    })

    // Filter to only include courts with active sport types (if they have a sport type)
    const filteredCourts = courts.filter(court => {
      // If no sport type assigned, include the court
      if (!court.sportTypeId) return true
      // If sport type is assigned, only include if it's active
      return court.sportType?.isActive === true
    })

    // Transform the data to match the expected format
    const transformedCourts = filteredCourts.map((court) => ({
      id: court.id,
      name: court.name,
      nameFr: court.nameFr || court.name,
      description: court.description,
      type: court.type,
      isAvailable: court.isAvailable,
      surface: court.surface,
      lighting: court.lighting,
      openHourStart: court.openHourStart,
      openHourEnd: court.openHourEnd,
      sportTypeId: court.sportTypeId,
      sportType: court.sportType,
    }))

    return NextResponse.json(transformedCourts)
  } catch (error) {
    console.error('Error fetching courts:', error)
    return NextResponse.json(
      { error: 'Failed to fetch courts' },
      { status: 500 }
    )
  }
}
