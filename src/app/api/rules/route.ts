import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET all active rule sections (public)
export async function GET(req: NextRequest) {
  try {
    const rules = await prisma.ruleSection.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
    })

    return NextResponse.json(rules)
  } catch (error) {
    console.error('Error fetching rule sections:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
