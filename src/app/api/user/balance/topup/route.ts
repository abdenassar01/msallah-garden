import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { balanceTopUpSchema } from '@/lib/validations'
import { ZodError } from 'zod'
import { getServerSession } from '@/lib/auth'
import { authOptions } from '@/lib/auth'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const validatedData = balanceTopUpSchema.parse(body)

    // Check if user has a pending top-up request
    const pendingRequest = await prisma.balanceTransaction.findFirst({
      where: {
        userId: session.user.id,
        type: 'TOP_UP',
        status: 'PENDING',
      },
    })

    if (pendingRequest) {
      return NextResponse.json(
        { error: 'You already have a pending top-up request. Please wait for it to be processed.' },
        { status: 400 }
      )
    }

    let proofUrl = null

    // Handle proof image upload if provided as base64
    if (validatedData.proofImage) {
      try {
        const base64Data = validatedData.proofImage.replace(/^data:image\/\w+;base64,/, '')
        const buffer = Buffer.from(base64Data, 'base64')

        // Create proofs directory if it doesn't exist
        const proofsDir = join(process.cwd(), 'public', 'proofs')
        if (!existsSync(proofsDir)) {
          await mkdir(proofsDir, { recursive: true })
        }

        // Generate unique filename
        const filename = `proof_${session.user.id}_${Date.now()}.jpg`
        const filepath = join(proofsDir, filename)

        await writeFile(filepath, buffer)
        proofUrl = `/proofs/${filename}`
      } catch (uploadError) {
        console.error('Image upload error:', uploadError)
        return NextResponse.json(
          { error: 'Failed to upload proof image' },
          { status: 500 }
        )
      }
    }

    // Create top-up transaction
    const transaction = await prisma.balanceTransaction.create({
      data: {
        userId: session.user.id,
        type: 'TOP_UP',
        amount: validatedData.amount,
        status: 'PENDING',
        proofUrl,
        description: `Balance top-up request`,
      },
    })

    return NextResponse.json({
      ...transaction,
      amount: Number(transaction.amount),
    }, { status: 201 })
  } catch (error) {
    console.error('Top-up request error:', error)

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
