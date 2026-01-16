import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().optional(),
})

export const reservationSchema = z.object({
  courtId: z.string().min(1, 'Court is required'),
  date: z.date(),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format'),
  equipmentIds: z.array(z.object({
    equipmentId: z.string(),
    quantity: z.number().min(1).max(10),
  })).optional(),
  notes: z.string().max(500).optional(),
})

export const courtSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().optional(),
  type: z.enum(['HARD', 'CLAY', 'GRASS', 'CARPET']),
  surface: z.string().optional(),
  lighting: z.boolean().default(false),
})

export const equipmentSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().optional(),
  category: z.enum(['BALLS', 'RACKET', 'ACCESSORIES']),
  totalQuantity: z.number().min(0),
  memberPrice: z.number().min(0),
  nonMemberPrice: z.number().min(0),
})

export const pricingSchema = z.object({
  courtId: z.string().min(1, 'Court is required'),
  dayOfWeek: z.number().min(0).max(6),
  timeSlotStart: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  timeSlotEnd: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  memberPrice: z.number().min(0),
  nonMemberPrice: z.number().min(0),
})

// Reservation validation with date as string
export const createReservationSchema = z.object({
  courtId: z.string().min(1, 'Court is required'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)'),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)'),
  notes: z.string().max(500).optional(),
})

// Update reservation schema
export const updateReservationSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED']).optional(),
  notes: z.string().max(500).optional(),
})

// Balance top-up schema
export const balanceTopUpSchema = z.object({
  amount: z.number().min(1, 'Amount must be at least 1'),
  proofImage: z.string().optional(), // Base64 or image data
})

// Admin balance action schema
export const adminBalanceActionSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  notes: z.string().max(500).optional(),
})

// Manual balance adjustment schema
export const balanceAdjustmentSchema = z.object({
  userId: z.string().min(1, 'User is required'),
  amount: z.number(),
  description: z.string().min(1, 'Description is required'),
})

// Testimonial schema
export const testimonialSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address').optional(),
  role: z.string().optional(),
  content: z.string().min(10, 'Content must be at least 10 characters').max(1000, 'Content must be less than 1000 characters'),
  rating: z.number().min(1).max(5),
})

// Site config schema
export const siteConfigSchema = z.object({
  key: z.string().min(1, 'Key is required'),
  value: z.string(),
  type: z.enum(['text', 'json', 'html']).default('text'),
})

// Gallery image schema
export const galleryImageSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  category: z.enum(['courts', 'equipment', 'action', 'facility']),
  imagePath: z.string().min(1, 'Image path is required'),
  order: z.number().default(0),
})

// Court availability query schema
export const courtAvailabilityQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)').optional(),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)').optional(),
})

// Content page schema
export const contentPageSchema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  title: z.string().min(2, 'Title must be at least 2 characters'),
  titleFr: z.string().min(2, 'French title must be at least 2 characters'),
  content: z.string().min(1, 'Content is required'),
  contentType: z.enum(['html', 'markdown']).default('html'),
  isActive: z.boolean().default(true),
})

// Sport type schema
export const sportTypeSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  nameFr: z.string().min(2, 'French name must be at least 2 characters'),
  description: z.string().optional(),
  icon: z.string().optional(),
  isActive: z.boolean().default(true),
  displayOrder: z.number().default(0),
})

// Subscription plan schema
export const subscriptionPlanSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().optional(),
  price: z.number().min(0, 'Price must be a positive number'),
  duration: z.number().min(1, 'Duration must be at least 1 day').default(30),
  isActive: z.boolean().default(true),
  features: z.array(z.string()).default([]),
  courtDiscount: z.number().min(0).max(100).optional(),
  equipmentDiscount: z.number().min(0).max(100).optional(),
  maxReservations: z.number().min(1).optional(),
  displayOrder: z.number().default(0),
})

// Feedback schema
export const feedbackSchema = z.object({
  type: z.enum(['GENERAL', 'BUG_REPORT', 'FEATURE_REQUEST', 'COMPLAINT', 'COMPLIMENT']).default('GENERAL'),
  subject: z.string().min(2, 'Subject must be at least 2 characters').max(200, 'Subject must be less than 200 characters'),
  content: z.string().min(10, 'Content must be at least 10 characters').max(2000, 'Content must be less than 2000 characters'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
})

// Rule section schema
export const ruleSectionSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters'),
  titleFr: z.string().min(2, 'French title must be at least 2 characters'),
  content: z.string().min(1, 'Content is required'),
  type: z.enum(['REGULAR', 'STRICT']).default('REGULAR'),
  listType: z.enum(['ORDERED', 'UNORDERED']).default('ORDERED'),
  iconName: z.string().optional(),
  iconUrl: z.string().optional(),
  displayOrder: z.number().default(0),
  isActive: z.boolean().default(true),
})

// Contact info schema
export const contactInfoSchema = z.object({
  address: z.string().optional(),
  phonePrimary: z.string().optional(),
  phoneSecondary: z.string().optional(),
  emailPrimary: z.string().email('Invalid email address').optional().or(z.literal('')),
  emailSecondary: z.string().email('Invalid email address').optional().or(z.literal('')),
  website: z.string().url('Invalid website URL').optional().or(z.literal('')),
  socialLinks: z.record(z.string(), z.string()).optional(),
  workingHours: z.string().optional(),
})
