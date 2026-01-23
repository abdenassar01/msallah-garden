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
 * Generate 1-hour time slots based on court opening hours
 * @param openHourStart - Court opening time in HH:MM format (e.g., "08:00")
 * @param openHourEnd - Court closing time in HH:MM format (e.g., "20:00")
 * @returns Array of 1-hour time slots
 */
export function generateTimeSlots(openHourStart?: string | null, openHourEnd?: string | null): TimeSlot[] {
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

  // Generate 1-hour slots
  while (currentMinutes + 60 <= endMinutes) {
    const slotStartMinutes = currentMinutes
    const slotEndMinutes = currentMinutes + 60

    const slotStart = `${String(Math.floor(slotStartMinutes / 60)).padStart(2, '0')}:${String(slotStartMinutes % 60).padStart(2, '0')}`
    const slotEnd = `${String(Math.floor(slotEndMinutes / 60)).padStart(2, '0')}:${String(slotEndMinutes % 60).padStart(2, '0')}`
    const label = `${String(Math.floor(slotStartMinutes / 60))}h${String(slotStartMinutes % 60).padStart(2, '0')}-${String(Math.floor(slotEndMinutes / 60))}h${String(slotEndMinutes % 60).padStart(2, '0')}`

    slots.push({ start: slotStart, end: slotEnd, label })
    currentMinutes += 60
  }

  return slots
}

/**
 * Default time slots when court hours are not available (8:00 - 20:00)
 */
export const DEFAULT_TIME_SLOTS = generateTimeSlots('08:00', '20:00')
