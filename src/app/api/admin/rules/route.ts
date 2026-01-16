import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ruleSectionSchema } from '@/lib/validations'
import { ZodError } from 'zod'

// GET all rule sections (admin only)
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const rules = await prisma.ruleSection.findMany({
      orderBy: { displayOrder: 'asc' },
    })

    return NextResponse.json(rules)
  } catch (error) {
    console.error('Error fetching rule sections:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// POST create new rule section (admin only)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const body = await req.json()

    // Validate with Zod
    const validatedData = ruleSectionSchema.parse(body)

    // Create rule section
    const rule = await prisma.ruleSection.create({
      data: validatedData,
    })

    return NextResponse.json(rule, { status: 201 })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error creating rule section:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
