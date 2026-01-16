'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Loader2, Check, X, Copy, Trash2, Circle, Clock } from 'lucide-react'
import { toast } from 'sonner'

interface Court {
  id: string
  name: string
  nameFr: string | null
}

interface AvailabilitySlot {
  id: string
  courtId: string
  dayOfWeek: number
  timeSlotStart: string
  timeSlotEnd: string
  isAvailable: boolean
}

const TIME_SLOTS = [
  { start: '08:00', end: '09:30', label: '8h00-9h30' },
  { start: '09:30', end: '11:00', label: '9h30-11h00' },
  { start: '11:00', end: '12:30', label: '11h00-12h30' },
  { start: '12:30', end: '14:00', label: '12h30-14h00' },
  { start: '14:00', end: '15:30', label: '14h00-15h30' },
  { start: '15:30', end: '17:00', label: '15h30-17h00' },
  { start: '17:00', end: '18:30', label: '17h00-18h30' },
  { start: '18:30', end: '20:00', label: '18h30-20h00' },
  { start: '20:00', end: '21:30', label: '20h00-21h30' },
]

const DAYS = [
  { key: 'monday', label: 'Lundi', dayIndex: 1 },
  { key: 'tuesday', label: 'Mardi', dayIndex: 2 },
  { key: 'wednesday', label: 'Mercredi', dayIndex: 3 },
  { key: 'thursday', label: 'Jeudi', dayIndex: 4 },
  { key: 'friday', label: 'Vendredi', dayIndex: 5 },
  { key: 'saturday', label: 'Samedi', dayIndex: 6 },
  { key: 'sunday', label: 'Dimanche', dayIndex: 0 },
]

const SLOT_COLORS = {
  AVAILABLE: 'bg-green-100 text-green-700 border-green-300',
  UNAVAILABLE: 'bg-red-100 text-red-700 border-red-300',
  DEFAULT: 'bg-gray-100 text-gray-400 border-gray-300',
}

export default function AdminAvailabilityPage() {
  const [courts, setCourts] = useState<Court[]>([])
  const [selectedCourt, setSelectedCourt] = useState<Court | null>(null)
  const [availabilitySlots, setAvailabilitySlots] = useState<Record<string, AvailabilitySlot>>({})
  const [isLoadingCourts, setIsLoadingCourts] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [selectedDay, setSelectedDay] = useState<number>(1) // Monday default

  useEffect(() => {
    fetchCourts()
  }, [])

  useEffect(() => {
    if (selectedCourt) {
      fetchAvailability()
    }
  }, [selectedCourt, selectedDay])

  const fetchCourts = async () => {
    setIsLoadingCourts(true)
    try {
      const response = await fetch('/api/courts')
      if (!response.ok) throw new Error('Failed to fetch courts')

      const data = await response.json()
      setCourts(data)

      if (data.length > 0 && !selectedCourt) {
        setSelectedCourt(data[0])
      }
    } catch (error) {
      console.error('Failed to load courts:', error)
      toast.error('Failed to load courts')
    } finally {
      setIsLoadingCourts(false)
    }
  }

  const fetchAvailability = async () => {
    if (!selectedCourt) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/admin/courts/availability?courtId=${selectedCourt.id}`)
      if (!response.ok) throw new Error('Failed to fetch availability')

      const data = await response.json()

      const slotsMap: Record<string, AvailabilitySlot> = {}
      data.forEach((slot: AvailabilitySlot) => {
        const key = `${slot.dayOfWeek}-${slot.timeSlotStart}`
        slotsMap[key] = slot
      })

      setAvailabilitySlots(slotsMap)
    } catch (error) {
      console.error('Failed to load availability:', error)
      toast.error('Failed to load availability')
    } finally {
      setIsLoading(false)
    }
  }

  const handleToggleSlot = async (dayIndex: number, slot: typeof TIME_SLOTS[0]) => {
    if (!selectedCourt) return

    const key = `${dayIndex}-${slot.start}`
    const existingSlot = availabilitySlots[key]

    setIsSaving(true)
    try {
      const payload = {
        courtId: selectedCourt.id,
        dayOfWeek: dayIndex,
        timeSlotStart: slot.start,
        timeSlotEnd: slot.end,
        isAvailable: existingSlot ? !existingSlot.isAvailable : false,
      }

      const response = await fetch('/api/admin/courts/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error('Failed to update availability')
      }

      const data = await response.json()
      setAvailabilitySlots(prev => ({
        ...prev,
        [key]: data,
      }))

      toast.success('Availability updated')
    } catch (error) {
      console.error('Failed to update availability:', error)
      toast.error('Failed to update availability')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCopyToAllDays = async (slot: typeof TIME_SLOTS[0]) => {
    if (!selectedCourt) return

    setIsSaving(true)
    try {
      const sourceSlot = availabilitySlots[`${selectedDay}-${slot.start}`]
      const targetIsAvailable = sourceSlot ? sourceSlot.isAvailable : false

      const promises = DAYS.map(day => {
        return fetch('/api/admin/courts/availability', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            courtId: selectedCourt.id,
            dayOfWeek: day.dayIndex,
            timeSlotStart: slot.start,
            timeSlotEnd: slot.end,
            isAvailable: targetIsAvailable,
          }),
        })
      })

      await Promise.all(promises)

      await fetchAvailability()

      toast.success('Copied to all days')
    } catch (error) {
      console.error('Failed to copy availability:', error)
      toast.error('Failed to copy availability')
    } finally {
      setIsSaving(false)
    }
  }

  const handleResetSlot = async (dayIndex: number, slot: typeof TIME_SLOTS[0]) => {
    if (!selectedCourt) return

    const key = `${dayIndex}-${slot.start}`
    const existingSlot = availabilitySlots[key]

    if (!existingSlot) return

    setIsSaving(true)
    try {
      const response = await fetch(`/api/admin/courts/availability?id=${existingSlot.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to reset availability')
      }

      setAvailabilitySlots(prev => {
        const newSlots = { ...prev }
        delete newSlots[key]
        return newSlots
      })

      toast.success('Slot reset')
    } catch (error) {
      console.error('Failed to reset slot:', error)
      toast.error('Failed to reset slot')
    } finally {
      setIsSaving(false)
    }
  }

  const getSlotStatus = (dayIndex: number, slot: typeof TIME_SLOTS[0]) => {
    const key = `${dayIndex}-${slot.start}`
    const slotData = availabilitySlots[key]

    if (!slotData) return 'DEFAULT'
    return slotData.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'
  }

  const getSlotColor = (status: string) => {
    return SLOT_COLORS[status as keyof typeof SLOT_COLORS] || SLOT_COLORS.DEFAULT
  }

  const getCourtLabel = (court: Court) => {
    return court.nameFr || court.name
  }

  if (isLoadingCourts) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (courts.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Disponibilités</h1>
          <p className="text-muted-foreground">Configurez les créneaux horaires disponibles pour la réservation</p>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Circle className="h-12 w-12 mb-4 text-muted-foreground" />
            <p className="text-muted-foreground mb-2">Aucun terrain configuré</p>
            <p className="text-sm text-muted-foreground">
              Veuillez d'abord créer des terrains dans la section "Courts"
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Disponibilités</h1>
          <p className="text-muted-foreground">Configurez les créneaux horaires disponibles pour la réservation</p>
        </div>
      </div>

      {/* Court Selector */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Circle className="h-5 w-5 text-primary" />
            Sélection du Terrain
          </CardTitle>
          <CardDescription>Choisissez un terrain pour gérer ses disponibilités</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {courts.map((court) => (
              <Button
                key={court.id}
                variant={selectedCourt?.id === court.id ? 'default' : 'outline'}
                onClick={() => setSelectedCourt(court)}
                className={selectedCourt?.id === court.id ? 'bg-green-600 hover:bg-green-700' : ''}
              >
                {getCourtLabel(court)}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {selectedCourt && (
        <>
          {/* Day Selector */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-2">
                {DAYS.map((day) => (
                  <Button
                    key={day.key}
                    variant={selectedDay === day.dayIndex ? 'default' : 'outline'}
                    onClick={() => setSelectedDay(day.dayIndex)}
                    size="sm"
                  >
                    {day.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Availability Grid */}
          <Card>
            <CardHeader>
              <CardTitle>Créneaux Horaires - {DAYS.find(d => d.dayIndex === selectedDay)?.label}</CardTitle>
              <CardDescription>
                Cliquez sur un créneau pour le rendre disponible (vert) ou indisponible (rouge)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  {TIME_SLOTS.map((slot) => {
                    const status = getSlotStatus(selectedDay, slot)
                    const colorClass = getSlotColor(status)

                    return (
                      <div key={slot.start} className="relative group">
                        <button
                          onClick={() => handleToggleSlot(selectedDay, slot)}
                          disabled={isSaving}
                          className={`w-full p-4 rounded-lg border-2 transition-all ${colorClass} hover:opacity-80 disabled:opacity-50`}
                        >
                          <div className="text-center">
                            <div className="font-semibold text-sm">{slot.label}</div>
                            <div className="text-xs opacity-75">
                              {slot.start} - {slot.end}
                            </div>
                            <div className="mt-2">
                              {status === 'AVAILABLE' && <Check className="h-5 w-5 mx-auto" />}
                              {status === 'UNAVAILABLE' && <X className="h-5 w-5 mx-auto" />}
                              {status === 'DEFAULT' && (
                                <span className="text-xs">Par défaut</span>
                              )}
                            </div>
                          </div>
                        </button>

                        {/* Actions overlay */}
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                          {status !== 'DEFAULT' && (
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-6 w-6 bg-background"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleResetSlot(selectedDay, slot)
                              }}
                              title="Reset to default"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}
                          <Button
                            size="icon"
                            variant="outline"
                            className="h-6 w-6 bg-background"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleCopyToAllDays(slot)
                            }}
                            title="Copy to all days"
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Legend */}
          <Card>
            <CardHeader>
              <CardTitle>Légende</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg border-2 ${SLOT_COLORS.AVAILABLE}`}>
                    <Check className="h-5 w-5 m-auto" />
                  </div>
                  <span className="text-sm">Disponible pour réservation</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg border-2 ${SLOT_COLORS.UNAVAILABLE}`}>
                    <X className="h-5 w-5 m-auto" />
                  </div>
                  <span className="text-sm">Indisponible (bloqué)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg border-2 ${SLOT_COLORS.DEFAULT}`}>
                    <span className="text-xs">Def</span>
                  </div>
                  <span className="text-sm">Par défaut (suivre les heures d'ouverture)</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
