import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { contactInfoSchema } from '@/lib/validations'
import { ZodError } from 'zod'

// GET contact info (admin only)
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Get or create default contact info
    let contactInfo = await prisma.contactInfo.findFirst()

    if (!contactInfo) {
      contactInfo = await prisma.contactInfo.create({
        data: {},
      })
    }

    return NextResponse.json(contactInfo)
  } catch (error) {
    console.error('Error fetching contact info:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// POST/PUT update contact info (admin only)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const body = await req.json()

    // Validate with Zod
    const validatedData = contactInfoSchema.parse(body)

    // Check if contact info exists
    const existing = await prisma.contactInfo.findFirst()

    if (existing) {
      // Update existing
      const contactInfo = await prisma.contactInfo.update({
        where: { id: existing.id },
        data: validatedData,
      })
      return NextResponse.json(contactInfo)
    } else {
      // Create new
      const contactInfo = await prisma.contactInfo.create({
        data: validatedData,
      })
      return NextResponse.json(contactInfo, { status: 201 })
    }
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error saving contact info:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// PUT update contact info (alias for POST)
export async function PUT(req: NextRequest) {
  return POST(req)
}
