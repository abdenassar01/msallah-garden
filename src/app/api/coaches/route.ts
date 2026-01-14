import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET all active coaches (public)
export async function GET(req: NextRequest) {
  try {
    const coaches = await prisma.coach.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        description: true,
        price: true,
        phoneNumber: true,
      },
    })

    return NextResponse.json({ coaches })
  } catch (error) {
    console.error('Error fetching coaches:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
