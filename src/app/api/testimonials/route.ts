import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { testimonialSchema } from '@/lib/validations'
import { ZodError } from 'zod'
import { getServerSession } from '@/lib/auth'
import { authOptions } from '@/lib/auth'

// GET approved testimonials for public display
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    const random = searchParams.get('random') === 'true'

    const where = {
      isApproved: true,
      isVisible: true,
    }

    let testimonials

    if (random) {
      // Get random testimonials
      const allTestimonials = await prisma.testimonial.findMany({
        where,
        select: {
          id: true,
          name: true,
          role: true,
          content: true,
          rating: true,
          createdAt: true,
        },
      })

      // Shuffle and take limit
      const shuffled = allTestimonials.sort(() => Math.random() - 0.5)
      testimonials = shuffled.slice(0, limit)
    } else {
      testimonials = await prisma.testimonial.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        select: {
          id: true,
          name: true,
          role: true,
          content: true,
          rating: true,
          createdAt: true,
        },
      })
    }

    return NextResponse.json({ testimonials })
  } catch (error) {
    console.error('Get testimonials error:', error)
    return NextResponse.json(
      { error: 'Something went wrong', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// POST - Submit new testimonial (registered users only)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized. Please log in to submit a testimonial.' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const validatedData = testimonialSchema.parse(body)

    // Get user info
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, email: true, isMember: true },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Create testimonial (pending approval)
    const testimonial = await prisma.testimonial.create({
      data: {
        userId: session.user.id,
        name: validatedData.name || user.name,
        email: validatedData.email || user.email,
        role: validatedData.role || (user.isMember ? 'Member' : null),
        content: validatedData.content,
        rating: validatedData.rating,
        isApproved: false,
      },
    })

    return NextResponse.json({
      message: 'Testimonial submitted successfully. It will be visible after admin approval.',
      testimonial: {
        id: testimonial.id,
        content: testimonial.content,
        rating: testimonial.rating,
        isApproved: testimonial.isApproved,
      },
    }, { status: 201 })
  } catch (error) {
    console.error('Create testimonial error:', error)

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
