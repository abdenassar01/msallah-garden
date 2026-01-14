import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { pricingSchema } from '@/lib/validations'
import { ZodError } from 'zod'
import { getServerSession } from '@/lib/auth'
import { authOptions } from '@/lib/auth'

// GET all court pricing
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(req.url)
    const courtId = searchParams.get('courtId')

    const where: any = {}

    if (courtId) {
      where.courtId = courtId
    }

    const pricingRules = await prisma.courtPricing.findMany({
      where,
      include: {
        court: {
          select: {
            id: true,
            name: true,
            type: true,
          },
        },
      },
      orderBy: [{ court: { name: 'asc' } }, { dayOfWeek: 'asc' }, { timeSlotStart: 'asc' }],
    })

    return NextResponse.json({
      pricing: pricingRules.map((p) => ({
        ...p,
        memberPrice: Number(p.memberPrice),
        nonMemberPrice: Number(p.nonMemberPrice),
      })),
    })
  } catch (error) {
    console.error('Get court pricing error:', error)
    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// POST - Create new pricing rule
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const validatedData = pricingSchema.parse(body)

    // Check if court exists
    const court = await prisma.court.findUnique({
      where: { id: validatedData.courtId },
    })

    if (!court) {
      return NextResponse.json(
        { error: 'Court not found' },
        { status: 404 }
      )
    }

    // Check for overlapping time slots
    const existingRule = await prisma.courtPricing.findFirst({
      where: {
        courtId: validatedData.courtId,
        dayOfWeek: validatedData.dayOfWeek,
        OR: [
          {
            // New slot starts during existing slot
            AND: [
              { timeSlotStart: { lte: validatedData.timeSlotStart } },
              { timeSlotEnd: { gt: validatedData.timeSlotStart } },
            ],
          },
          {
            // New slot ends during existing slot
            AND: [
              { timeSlotStart: { lt: validatedData.timeSlotEnd } },
              { timeSlotEnd: { gte: validatedData.timeSlotEnd } },
            ],
          },
          {
            // New slot completely covers existing slot
            AND: [
              { timeSlotStart: { gte: validatedData.timeSlotStart } },
              { timeSlotEnd: { lte: validatedData.timeSlotEnd } },
            ],
          },
        ],
      },
    })

    if (existingRule) {
      return NextResponse.json(
        {
          error: 'Time slot conflict',
          message: 'A pricing rule already exists for this time slot',
        },
        { status: 409 }
      )
    }

    // Create pricing rule
    const pricingRule = await prisma.courtPricing.create({
      data: {
        courtId: validatedData.courtId,
        dayOfWeek: validatedData.dayOfWeek,
        timeSlotStart: validatedData.timeSlotStart,
        timeSlotEnd: validatedData.timeSlotEnd,
        memberPrice: validatedData.memberPrice,
        nonMemberPrice: validatedData.nonMemberPrice,
      },
      include: {
        court: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    return NextResponse.json({
      ...pricingRule,
      memberPrice: Number(pricingRule.memberPrice),
      nonMemberPrice: Number(pricingRule.nonMemberPrice),
    }, { status: 201 })
  } catch (error) {
    console.error('Create court pricing error:', error)

    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
