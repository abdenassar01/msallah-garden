import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET active sport types (public)
export async function GET(req: NextRequest) {
  try {
    const sportTypes = await prisma.sportType.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        nameFr: true,
        description: true,
        icon: true,
      },
    })

    return NextResponse.json(sportTypes)
  } catch (error) {
    console.error('Error fetching sport types:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
