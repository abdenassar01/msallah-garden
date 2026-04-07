import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { equipmentSchema } from '@/lib/validations'
import { ZodError } from 'zod'

// GET single equipment (admin only)
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const { id } = await params

    const equipment = await prisma.equipment.findUnique({
      where: { id },
      include: {
        _count: {
          select: { rentals: true },
        },
      },
    })

    if (!equipment) {
      return NextResponse.json({ error: 'Equipment not found' }, { status: 404 })
    }

    return NextResponse.json(equipment)
  } catch (error) {
    console.error('Error fetching equipment:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// PUT update equipment (admin only)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const { id } = await params

    // Parse FormData from request
    const formData = await req.formData()

    // Extract fields from FormData
    const name = formData.get('name') as string
    const description = formData.get('description') as string | null
    const category = formData.get('category') as string
    const totalQuantity = Number(formData.get('totalQuantity') as string)
    const memberPrice = Number(formData.get('memberPrice') as string)
    const nonMemberPrice = Number(formData.get('nonMemberPrice') as string)
    const availableQuantity = formData.get('availableQuantity') ? Number(formData.get('availableQuantity')) : null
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

    // Build update data object
    const updateData: any = {
      ...validatedData,
    }

    // Only update availableQuantity if explicitly provided
    if (availableQuantity !== null) {
      updateData.availableQuantity = availableQuantity
    }

    // Update imageUrl if provided
    if (imageUrl !== null) {
      updateData.imageUrl = imageUrl
    }

    // Update equipment
    const equipment = await prisma.equipment.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json(equipment)
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error updating equipment:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// DELETE equipment (admin only)
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const { id } = await params

    // Check if equipment has existing rentals
    const rentalsCount = await prisma.equipmentRental.count({
      where: { equipmentId: id },
    })

    if (rentalsCount > 0) {
      return NextResponse.json(
        { error: `Cannot delete equipment that has ${rentalsCount} rental(s)` },
        { status: 400 }
      )
    }

    // Delete equipment
    await prisma.equipment.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Equipment deleted successfully' })
  } catch (error) {
    console.error('Error deleting equipment:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
