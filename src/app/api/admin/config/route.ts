import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { siteConfigSchema } from '@/lib/validations'
import { ZodError } from 'zod'
import { getServerSession } from '@/lib/auth'
import { authOptions } from '@/lib/auth'

// GET all site config values
export async function GET(req: NextRequest) {
  try {
    const configs = await prisma.siteConfig.findMany()

    // Convert to key-value object
    const configMap = configs.reduce((acc, config) => {
      let value = config.value

      // Parse JSON if type is json
      if (config.type === 'json') {
        try {
          value = JSON.parse(config.value)
        } catch {
          // Keep as string if parsing fails
        }
      }

      acc[config.key] = value
      return acc
    }, {} as Record<string, any>)

    return NextResponse.json(configMap)
  } catch (error) {
    console.error('Get config error:', error)
    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// POST/PUT - Create or update config values
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      )
    }

    const body = await req.json()

    // Handle bulk update
    if (body.configs && Array.isArray(body.configs)) {
      const results = await Promise.all(
        body.configs.map(async (config: any) => {
          const validated = siteConfigSchema.parse(config)

          return prisma.siteConfig.upsert({
            where: { key: validated.key },
            update: {
              value: validated.value,
              type: validated.type,
              updatedAt: new Date(),
            },
            create: {
              key: validated.key,
              value: validated.value,
              type: validated.type,
            },
          })
        })
      )

      return NextResponse.json({ success: true, count: results.length })
    }

    // Handle single config
    const validatedData = siteConfigSchema.parse(body)

    const config = await prisma.siteConfig.upsert({
      where: { key: validatedData.key },
      update: {
        value: validatedData.value,
        type: validatedData.type,
        updatedAt: new Date(),
      },
      create: {
        key: validatedData.key,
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

// PUT - Update config
export async function PUT(req: NextRequest) {
  return POST(req)
}
