import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET all available equipment (public)
export async function GET(req: NextRequest) {
  try {
    const equipment = await prisma.equipment.findMany({
      where: {
        availableQuantity: { gt: 0 }
      },
      orderBy: { name: 'asc' }
    })

    return NextResponse.json({ equipment })
  } catch (error) {
    console.error('Error fetching equipment:', error)
    return NextResponse.json(
      { error: 'Failed to fetch equipment' },
      { status: 500 }
    )
  }
}
