import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { siteConfigSchema } from '@/lib/validations'
import { ZodError } from 'zod'
import { getServerSession } from '@/lib/auth'
import { authOptions } from '@/lib/auth'

// GET single config value (admin only for this route)
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      )
    }

    const { key } = await params

    const config = await prisma.siteConfig.findUnique({
      where: { key },
    })

    if (!config) {
      return NextResponse.json(
        { error: 'Config not found' },
        { status: 404 }
      )
    }

    let value = config.value

    // Parse JSON if type is json
    if (config.type === 'json') {
      try {
        value = JSON.parse(config.value)
      } catch {
        // Keep as string if parsing fails
      }
    }

    return NextResponse.json({
      key: config.key,
      value,
      type: config.type,
      updatedAt: config.updatedAt,
    })
  } catch (error) {
    console.error('Get config error:', error)
    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// PUT - Update single config value
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      )
    }

    const { key } = await params
    const body = await req.json()

    const validatedData = siteConfigSchema.parse({
      ...body,
      key, // Ensure key matches URL param
    })

    const config = await prisma.siteConfig.upsert({
      where: { key },
      update: {
        value: validatedData.value,
        type: validatedData.type,
        updatedAt: new Date(),
      },
      create: {
        key,
        value: validatedData.value,
        type: validatedData.type,
      },
    })

    return NextResponse.json(config)
  } catch (error) {
    console.error('Update config error:', error)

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

// DELETE - Remove config value
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      )
    }

    const { key } = await params

    await prisma.siteConfig.delete({
      where: { key },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete config error:', error)
    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
