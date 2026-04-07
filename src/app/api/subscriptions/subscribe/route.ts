import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// POST subscribe to a plan
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { planId } = body

    if (!planId) {
      return NextResponse.json({ error: 'Plan ID is required' }, { status: 400 })
    }

    // Get the plan
    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: planId },
    })

    if (!plan || !plan.isActive) {
      return NextResponse.json({ error: 'Invalid subscription plan' }, { status: 404 })
    }

    // Check if user has sufficient balance
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const userBalance = Number(user.balance)
    const planPrice = Number(plan.price)

    if (userBalance < planPrice) {
      return NextResponse.json(
        { error: `Insufficient balance. Required: ${planPrice}, Your balance: ${userBalance}` },
        { status: 400 }
      )
    }

    // Check if user already has an active subscription
    const existingSubscription = await prisma.userSubscription.findFirst({
      where: {
        userId: session.user.id,
        isActive: true,
        endDate: { gte: new Date() },
      },
    })

    if (existingSubscription) {
      return NextResponse.json(
        { error: 'You already have an active subscription' },
        { status: 400 }
      )
    }

    // Calculate dates
    const startDate = new Date()
    const endDate = new Date()
    endDate.setDate(endDate.getDate() + plan.duration)

    // Create subscription and deduct balance in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create subscription
      const subscription = await tx.userSubscription.create({
        data: {
          userId: session.user.id,
          planId,
          startDate,
          endDate,
          isActive: true,
          reservationsUsed: 0,
        },
      })

      // Deduct balance
      await tx.user.update({
        where: { id: session.user.id },
        data: {
          balance: { decrement: planPrice },
        },
      })

      // Create transaction record
      await tx.balanceTransaction.create({
        data: {
          userId: session.user.id,
          type: 'TOP_UP', // Using TOP_UP as subscription payment
          amount: planPrice,
          status: 'COMPLETED',
          description: `Subscription: ${plan.name}`,
        },
      })

      return subscription
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error('Error creating subscription:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
