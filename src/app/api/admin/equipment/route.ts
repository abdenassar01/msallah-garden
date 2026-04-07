import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { equipmentSchema } from '@/lib/validations'
import { ZodError } from 'zod'

// GET all equipment (admin only)
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const equipment = await prisma.equipment.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { rentals: true },
        },
      },
    })

    return NextResponse.json(equipment)
  } catch (error) {
    console.error('Error fetching equipment:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// POST create new equipment (admin only)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Parse FormData from request
    const formData = await req.formData()

    // Extract fields from FormData
    const name = formData.get('name') as string
    const description = formData.get('description') as string | null
    const category = formData.get('category') as string
    const totalQuantity = Number(formData.get('totalQuantity') as string)
    const memberPrice = Number(formData.get('memberPrice') as string)
    const nonMemberPrice = Number(formData.get('nonMemberPrice') as string)
    const imageUrl = formData.get('imageUrl') as string | null

    // Validate with Zod
    const validatedData = equipmentSchema.parse({
      name,
      description,
      category,
      totalQuantity,
      memberPrice,
      nonMemberPrice,
    })

    // Create equipment
    const equipment = await prisma.equipment.create({
      data: {
        ...validatedData,
        availableQuantity: validatedData.totalQuantity,
        imageUrl: imageUrl || null,
      },
    })

    return NextResponse.json(equipment, { status: 201 })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error creating equipment:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
