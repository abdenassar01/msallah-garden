import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { adminBalanceActionSchema, balanceAdjustmentSchema } from '@/lib/validations'
import { ZodError } from 'zod'
import { getServerSession } from '@/lib/auth'
import { authOptions } from '@/lib/auth'

// GET all balance requests (filterable)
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
    const status = searchParams.get('status')
    const type = searchParams.get('type')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    const where: any = {}

    if (status && ['PENDING', 'APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED'].includes(status)) {
      where.status = status
    }

    if (type && ['TOP_UP', 'RESERVATION', 'EQUIPMENT_RENTAL', 'REFUND', 'ADJUSTMENT'].includes(type)) {
      where.type = type
    }

    const [transactions, total] = await Promise.all([
      prisma.balanceTransaction.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              balance: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.balanceTransaction.count({ where }),
    ])

    return NextResponse.json({
      transactions: transactions.map((t) => ({
        ...t,
        amount: Number(t.amount),
        user: {
          ...t.user,
          balance: Number(t.user.balance),
        },
      })),
      total,
      limit,
      offset,
    })
  } catch (error) {
    console.error('Get balance requests error:', error)
    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// PUT - Approve/reject balance request or manual adjustment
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

    // Check if this is a manual balance adjustment
    if (body.userId && body.amount !== undefined && body.description) {
      const validatedData = balanceAdjustmentSchema.parse(body)

      // Create adjustment transaction and update balance
      const result = await prisma.$transaction(async (tx) => {
        const transaction = await tx.balanceTransaction.create({
          data: {
            userId: validatedData.userId,
            type: 'ADJUSTMENT',
            amount: validatedData.amount,
            status: 'COMPLETED',
            description: validatedData.description,
            processedBy: session.user.id,
            processedAt: new Date(),
          },
        })

        // Update user balance
        const user = await tx.user.update({
          where: { id: validatedData.userId },
          data: {
            balance: {
              increment: validatedData.amount,
            },
          },
        })

        return { transaction, user }
      })

      return NextResponse.json({
        ...result,
        transaction: {
          ...result.transaction,
          amount: Number(result.transaction.amount),
        },
        user: {
          ...result.user,
          balance: Number(result.user.balance),
        },
      })
    }

    // Otherwise, handle approve/reject of existing request
    if (!body.transactionId) {
      return NextResponse.json(
        { error: 'Transaction ID is required' },
        { status: 400 }
      )
    }

    const validatedData = adminBalanceActionSchema.parse({
      status: body.status,
      notes: body.notes,
    })

    // Get the transaction
    const transaction = await prisma.balanceTransaction.findUnique({
      where: { id: body.transactionId },
      include: { user: true },
    })

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      )
    }

    if (transaction.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Transaction has already been processed' },
        { status: 400 }
      )
    }

    if (transaction.type !== 'TOP_UP') {
      return NextResponse.json(
        { error: 'Only top-up transactions can be approved/rejected' },
        { status: 400 }
      )
    }

    // Process the approval/rejection
    const result = await prisma.$transaction(async (tx) => {
      let updatedTransaction

      if (validatedData.status === 'APPROVED') {
        // Approve: Add balance to user
        updatedTransaction = await tx.balanceTransaction.update({
          where: { id: body.transactionId },
          data: {
            status: 'COMPLETED',
            description: transaction.description + (validatedData.notes ? ` - ${validatedData.notes}` : ''),
            processedBy: session.user.id,
            processedAt: new Date(),
          },
        })

        await tx.user.update({
          where: { id: transaction.userId },
          data: {
            balance: {
              increment: transaction.amount,
            },
          },
        })
      } else {
        // Reject: Just update status
        updatedTransaction = await tx.balanceTransaction.update({
          where: { id: body.transactionId },
          data: {
            status: 'REJECTED',
            description: transaction.description + (validatedData.notes ? ` - Rejected: ${validatedData.notes}` : ''),
            processedBy: session.user.id,
            processedAt: new Date(),
          },
        })
      }

      return updatedTransaction
    })

    return NextResponse.json({
      ...result,
      amount: Number(result.amount),
    })
  } catch (error) {
    console.error('Process balance request error:', error)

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
