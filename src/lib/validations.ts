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
