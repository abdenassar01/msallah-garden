import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { feedbackSchema } from '@/lib/validations'
import { ZodError } from 'zod'

// GET user's feedback
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const feedback = await prisma.feedback.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(feedback)
  } catch (error) {
    console.error('Error fetching feedback:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// POST submit new feedback
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()

    // Validate with Zod
    const validatedData = feedbackSchema.parse(body)

    // Create feedback
    const feedback = await prisma.feedback.create({
      data: {
        userId: session.user.id,
        ...validatedData,
      },
    })

    return NextResponse.json(feedback, { status: 201 })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error creating feedback:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
