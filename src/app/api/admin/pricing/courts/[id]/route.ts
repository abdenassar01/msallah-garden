import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { pricingSchema } from '@/lib/validations'
import { ZodError } from 'zod'
import { getServerSession } from '@/lib/auth'
import { authOptions } from '@/lib/auth'

// GET single pricing rule
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      )
    }

    const { id } = await params

    const pricingRule = await prisma.courtPricing.findUnique({
      where: { id },
      include: {
        court: true,
      },
    })

    if (!pricingRule) {
      return NextResponse.json(
        { error: 'Pricing rule not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      ...pricingRule,
      memberPrice: Number(pricingRule.memberPrice),
      nonMemberPrice: Number(pricingRule.nonMemberPrice),
    })
  } catch (error) {
    console.error('Get pricing rule error:', error)
    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// PUT - Update pricing rule
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      )
    }

    const { id } = await params
    const body = await req.json()
    const validatedData = pricingSchema.parse(body)

    // Get existing rule
    const existingRule = await prisma.courtPricing.findUnique({
      where: { id },
    })

    if (!existingRule) {
      return NextResponse.json(
        { error: 'Pricing rule not found' },
        { status: 404 }
      )
    }

    // Check for conflicts with other rules (excluding current rule)
    const conflictRule = await prisma.courtPricing.findFirst({
      where: {
        id: { not: id },
        courtId: validatedData.courtId,
        dayOfWeek: validatedData.dayOfWeek,
        OR: [
          {
            AND: [
              { timeSlotStart: { lte: validatedData.timeSlotStart } },
              { timeSlotEnd: { gt: validatedData.timeSlotStart } },
            ],
          },
          {
            AND: [
              { timeSlotStart: { lt: validatedData.timeSlotEnd } },
              { timeSlotEnd: { gte: validatedData.timeSlotEnd } },
            ],
          },
        ],
      },
    })

    if (conflictRule) {
      return NextResponse.json(
        { error: 'Time slot conflict with another pricing rule' },
        { status: 409 }
      )
    }

    // Update pricing rule
    const pricingRule = await prisma.courtPricing.update({
      where: { id },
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
    })
  } catch (error) {
    console.error('Update pricing rule error:', error)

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

// DELETE - Remove pricing rule
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      )
    }

    const { id } = await params

    await prisma.courtPricing.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete pricing rule error:', error)
    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
