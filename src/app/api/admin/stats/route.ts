import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const [users, reservations, courts, equipment] = await Promise.all([
      prisma.user.count(),
      prisma.reservation.count(),
      prisma.court.count({ where: { isAvailable: true } }),
      prisma.equipment.count(),
    ])

    return NextResponse.json({
      users,
      reservations,
      courts,
      equipment,
    })
  } catch (error) {
    console.error('Error fetching stats:', error)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}
