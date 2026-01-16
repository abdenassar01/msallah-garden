import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { courtSchema } from '@/lib/validations'
import { ZodError } from 'zod'

// GET all courts (admin only)
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const courts = await prisma.court.findMany({
      orderBy: { name: 'asc' },
      include: {
        sportType: true,
        pricingRules: true,
        _count: {
          select: { reservations: true },
        },
      },
    })

    return NextResponse.json(courts)
  } catch (error) {
    console.error('Error fetching courts:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// POST create new court (admin only)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const body = await req.json()

    // Validate with Zod
    const validatedData = courtSchema.parse(body)

    // Create court
    const court = await prisma.court.create({
      data: validatedData,
    })

    return NextResponse.json(court, { status: 201 })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error creating court:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
