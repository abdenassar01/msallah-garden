import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface TimeSlot {
  start: string
  end: string
  label: string
}

/**
 * Generate time slots based on court opening hours and duration
 * @param openHourStart - Court opening time in HH:MM format (e.g., "08:00")
 * @param openHourEnd - Court closing time in HH:MM format (e.g., "20:00")
 * @param durationMinutes - Duration of each slot in minutes (default: 60)
 * @returns Array of time slots
 */
export function generateTimeSlots(
  openHourStart?: string | null,
  openHourEnd?: string | null,
  durationMinutes: number = 60
): TimeSlot[] {
  const defaultStart = '08:00'
  const defaultEnd = '20:00'

  const start = openHourStart || defaultStart
  const end = openHourEnd || defaultEnd

  const slots: TimeSlot[] = []

  // Convert times to minutes since midnight
  const [startHour, startMin] = start.split(':').map(Number)
  const [endHour, endMin] = end.split(':').map(Number)

  let currentMinutes = startHour * 60 + startMin
  const endMinutes = endHour * 60 + endMin

  // Generate slots with specified duration
  while (currentMinutes + durationMinutes <= endMinutes) {
    const slotStartMinutes = currentMinutes
    const slotEndMinutes = currentMinutes + durationMinutes

    const slotStart = `${String(Math.floor(slotStartMinutes / 60)).padStart(2, '0')}:${String(slotStartMinutes % 60).padStart(2, '0')}`
    const slotEnd = `${String(Math.floor(slotEndMinutes / 60)).padStart(2, '0')}:${String(slotEndMinutes % 60).padStart(2, '0')}`
    const label = `${String(Math.floor(slotStartMinutes / 60))}h${String(slotStartMinutes % 60).padStart(2, '0')}-${String(Math.floor(slotEndMinutes / 60))}h${String(slotEndMinutes % 60).padStart(2, '0')}`

    slots.push({ start: slotStart, end: slotEnd, label })
    currentMinutes += durationMinutes
  }

  return slots
}

/**
 * Default time slots when court hours are not available (8:00 - 20:00)
 */
export const DEFAULT_TIME_SLOTS = generateTimeSlots('08:00', '20:00', 60)
