import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET active subscription plans (public)
export async function GET(req: NextRequest) {
  try {
    const plans = await prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: 'asc' }, { price: 'asc' }],
    })

    return NextResponse.json(plans)
  } catch (error) {
    console.error('Error fetching subscription plans:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
