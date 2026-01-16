import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const courts = await prisma.court.findMany({
      where: {
        isAvailable: true,
        sportType: {
          isActive: true,
        },
      },
      include: {
        sportType: {
          select: {
            id: true,
            name: true,
            nameFr: true,
            icon: true,
          },
        },
      },
      orderBy: [
        { sportType: { displayOrder: 'asc' } },
        { name: 'asc' },
      ],
    })

    // Transform the data to match the expected format
    const transformedCourts = courts.map((court) => ({
      id: court.id,
      name: court.name,
      description: court.description,
      type: court.type,
      isAvailable: court.isAvailable,
      surface: court.surface,
      lighting: court.lighting,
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
