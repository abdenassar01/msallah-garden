import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from '@/lib/auth'
import { authOptions } from '@/lib/auth'

// GET all equipment pricing
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      )
    }

    const equipment = await prisma.equipment.findMany({
      orderBy: { name: 'asc' },
    })

    return NextResponse.json({
      equipment: equipment.map((e) => ({
        ...e,
        memberPrice: Number(e.memberPrice),
        nonMemberPrice: Number(e.nonMemberPrice),
      })),
    })
  } catch (error) {
    console.error('Get equipment pricing error:', error)
    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// PUT - Update equipment pricing
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const { equipmentId, memberPrice, nonMemberPrice } = body

    if (!equipmentId) {
      return NextResponse.json(
        { error: 'Equipment ID is required' },
        { status: 400 }
      )
    }

    if (memberPrice === undefined || memberPrice < 0 || nonMemberPrice === undefined || nonMemberPrice < 0) {
      return NextResponse.json(
        { error: 'Valid prices are required' },
        { status: 400 }
      )
    }

    // Check if equipment exists
    const equipment = await prisma.equipment.findUnique({
      where: { id: equipmentId },
    })

    if (!equipment) {
      return NextResponse.json(
        { error: 'Equipment not found' },
        { status: 404 }
      )
    }

    // Update pricing
    const updated = await prisma.equipment.update({
      where: { id: equipmentId },
      data: {
        memberPrice,
        nonMemberPrice,
      },
    })

    return NextResponse.json({
      ...updated,
      memberPrice: Number(updated.memberPrice),
      nonMemberPrice: Number(updated.nonMemberPrice),
    })
  } catch (error) {
    console.error('Update equipment pricing error:', error)
    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
