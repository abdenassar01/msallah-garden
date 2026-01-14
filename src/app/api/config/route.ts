import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET public site config values (for frontend)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const keys = searchParams.get('keys')

    let configs

    if (keys) {
      // Fetch specific keys
      const keyArray = keys.split(',')
      configs = await prisma.siteConfig.findMany({
        where: {
          key: { in: keyArray },
        },
      })
    } else {
      // Fetch all configs
      configs = await prisma.siteConfig.findMany()
    }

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
