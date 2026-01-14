import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET all coaches (admin only)
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const coaches = await prisma.coach.findMany({
      orderBy: { name: 'asc' },
    })

    return NextResponse.json(coaches)
  } catch (error) {
    console.error('Error fetching coaches:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// POST create new coach (admin only)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const body = await req.json()
    const { name, description, price, phoneNumber, isActive = true } = body

    if (!name || price === undefined) {
      return NextResponse.json({ error: 'Name and price are required' }, { status: 400 })
    }

    const coach = await prisma.coach.create({
      data: {
        name,
        description,
        price,
        phoneNumber,
        isActive,
      },
    })

    return NextResponse.json(coach, { status: 201 })
  } catch (error) {
    console.error('Error creating coach:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
