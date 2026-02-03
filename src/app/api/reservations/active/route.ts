import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const now = new Date()

    const activeReservations = await prisma.reservation.findMany({
      where: {
        userId: session.user.id,
        status: { in: ['PENDING', 'CONFIRMED'] },
        date: { gte: now }
      },
      include: {
        court: true,
        equipmentRentals: {
          include: { equipment: true }
        }
      },
      orderBy: { date: 'asc' }
    })

    return NextResponse.json({ reservations: activeReservations })
  } catch (error) {
    console.error('Error fetching active reservations:', error)
    return NextResponse.json({ error: 'Failed to fetch active reservations' }, { status: 500 })
  }
}
