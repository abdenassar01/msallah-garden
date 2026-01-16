import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { sportTypeSchema } from '@/lib/validations'
import { ZodError } from 'zod'

// GET all sport types (admin only)
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const sportTypes = await prisma.sportType.findMany({
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
      include: {
        _count: {
          select: { courts: true },
        },
      },
    })

    return NextResponse.json(sportTypes)
  } catch (error) {
    console.error('Error fetching sport types:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// POST create new sport type (admin only)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const body = await req.json()

    // Validate with Zod
    const validatedData = sportTypeSchema.parse(body)

    // Check if name already exists
    const existing = await prisma.sportType.findUnique({
      where: { name: validatedData.name },
    })

    if (existing) {
      return NextResponse.json({ error: 'Sport type with this name already exists' }, { status: 400 })
    }

    // Create sport type
    const sportType = await prisma.sportType.create({
      data: validatedData,
    })

    return NextResponse.json(sportType, { status: 201 })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error creating sport type:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
