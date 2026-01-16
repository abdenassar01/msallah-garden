import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET contact info (public)
export async function GET(req: NextRequest) {
  try {
    let contactInfo = await prisma.contactInfo.findFirst()

    // Return default values if not set
    if (!contactInfo) {
      contactInfo = {
        address: '29 Av. Belgique, Tanger',
        phonePrimary: '06 66 27 75 13',
        phoneSecondary: '06 61 07 37 44',
        emailPrimary: 'msallahgarden.tennis@gmail.com',
        emailSecondary: null,
        website: null,
        socialLinks: null,
        workingHours: null,
      } as any
    }

    return NextResponse.json(contactInfo)
  } catch (error) {
    console.error('Error fetching contact info:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
