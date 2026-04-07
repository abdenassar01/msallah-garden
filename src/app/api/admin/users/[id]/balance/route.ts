import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const balanceAdjustmentSchema = z.object({
  amount: z.number(),
  reason: z.string().min(1).optional().or(z.literal('')),
})

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession()
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const { id } = await params
    const body = await req.json()
    const { amount, reason } = balanceAdjustmentSchema.parse(body)

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id },
        data: {
          balance: { increment: amount }
        }
      })

      // Create balance transaction record
      await tx.balanceTransaction.create({
        data: {
          userId: id,
          type: amount >= 0 ? 'CREDIT' : 'DEBIT',
          amount: Math.abs(amount),
          status: 'COMPLETED',
          description: reason || 'Ajustement de solde par l\'administrateur',
          processedBy: session.user.id,
          processedAt: new Date()
        }
      })

      return user
    })

    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error adjusting balance:', error)
    return NextResponse.json({ error: 'Failed to adjust balance' }, { status: 500 })
  }
}
