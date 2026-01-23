'use client'

import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, Check, X, Copy, Trash2, Circle } from 'lucide-react'
import { toast } from 'sonner'
import { generateTimeSlots, type TimeSlot } from '@/lib/utils'

interface Court {
  id: string
  name: string
  nameFr: string | null
  openHourStart?: string | null
  openHourEnd?: string | null
}

interface AvailabilitySlot {
  id: string
  courtId: string
  dayOfWeek: number
  timeSlotStart: string
  timeSlotEnd: string
  isAvailable: boolean
}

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

// Query keys
const COURTS_QUERY_KEY = ['courts']
const AVAILABILITY_QUERY_KEY = (courtId: string) => ['court-availability', courtId]

async function fetchCourts(): Promise<Court[]> {
  const response = await fetch('/api/courts')
  if (!response.ok) throw new Error('Failed to fetch courts')
  return response.json()
}

async function fetchAvailability(courtId: string): Promise<AvailabilitySlot[]> {
  const response = await fetch(`/api/admin/courts/availability?courtId=${courtId}`)
  if (!response.ok) throw new Error('Failed to fetch availability')
  return response.json()
}

async function upsertAvailability(payload: {
  courtId: string
  dayOfWeek: number
  timeSlotStart: string
  timeSlotEnd: string
  isAvailable: boolean
}): Promise<AvailabilitySlot> {
  const response = await fetch('/api/admin/courts/availability', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error('Failed to update availability')
  return response.json()
}

async function deleteAvailability(slotId: string): Promise<void> {
  const response = await fetch(`/api/admin/courts/availability?id=${slotId}`, {
    method: 'DELETE',
  })
  if (!response.ok) throw new Error('Failed to reset availability')
}

export default function AdminAvailabilityPage() {
  const queryClient = useQueryClient()
  const [selectedCourt, setSelectedCourt] = useState<Court | null>(null)
  const [selectedDay, setSelectedDay] = useState<number>(1)

  // Fetch courts
  const { data: courts = [], isLoading: isLoadingCourts } = useQuery({
    queryKey: COURTS_QUERY_KEY,
    queryFn: fetchCourts,
  })

  // Fetch availability slots for selected court
  const { data: availabilitySlotsData = [], isLoading: isLoadingAvailability } = useQuery({
    queryKey: AVAILABILITY_QUERY_KEY(selectedCourt?.id || ''),
    queryFn: () => fetchAvailability(selectedCourt!.id),
    enabled: !!selectedCourt,
  })

  // Transform availability slots into a map for easy lookup
  const availabilitySlots: Record<string, AvailabilitySlot> = {}
  availabilitySlotsData.forEach((slot) => {
    const key = `${slot.dayOfWeek}-${slot.timeSlotStart}`
    availabilitySlots[key] = slot
  })

  // Auto-select first court when courts are loaded
  if (courts.length > 0 && !selectedCourt && !isLoadingCourts) {
    setSelectedCourt(courts[0])
  }

  // Generate time slots dynamically based on court's opening hours
  const timeSlots = useMemo(() => {
    return generateTimeSlots(selectedCourt?.openHourStart, selectedCourt?.openHourEnd)
  }, [selectedCourt])

  // Mutation for toggling slot availability
  const toggleSlotMutation = useMutation({
    mutationFn: (payload: {
      dayIndex: number
      slot: TimeSlot
    }) => {
      const key = `${payload.dayIndex}-${payload.slot.start}`
      const existingSlot = availabilitySlots[key]
      return upsertAvailability({
        courtId: selectedCourt!.id,
        dayOfWeek: payload.dayIndex,
        timeSlotStart: payload.slot.start,
        timeSlotEnd: payload.slot.end,
        isAvailable: existingSlot ? !existingSlot.isAvailable : false,
      })
    },
    onSuccess: (data, variables) => {
      const key = `${variables.dayIndex}-${variables.slot.start}`
      queryClient.setQueryData(
        AVAILABILITY_QUERY_KEY(selectedCourt!.id),
        (old: AvailabilitySlot[] = []) => {
          const index = old.findIndex(
            (s) => s.dayOfWeek === data.dayOfWeek && s.timeSlotStart === data.timeSlotStart
          )
          if (index >= 0) {
            const newSlots = [...old]
            newSlots[index] = data
            return newSlots
          }
          return [...old, data]
        }
      )
      toast.success('Availability updated')
    },
    onError: () => {
      toast.error('Failed to update availability')
    },
  })

  // Mutation for copying to all days
  const copyToAllDaysMutation = useMutation({
    mutationFn: async (slot: TimeSlot) => {
      const sourceSlot = availabilitySlots[`${selectedDay}-${slot.start}`]
      const targetIsAvailable = sourceSlot ? sourceSlot.isAvailable : false

      const promises = DAYS.map((day) =>
        upsertAvailability({
          courtId: selectedCourt!.id,
          dayOfWeek: day.dayIndex,
          timeSlotStart: slot.start,
          timeSlotEnd: slot.end,
          isAvailable: targetIsAvailable,
        })
      )

      await Promise.all(promises)
      return slot
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: AVAILABILITY_QUERY_KEY(selectedCourt!.id),
      })
      toast.success('Copied to all days')
    },
    onError: () => {
      toast.error('Failed to copy availability')
    },
  })

  // Mutation for resetting a slot
  const resetSlotMutation = useMutation({
    mutationFn: (payload: { slotId: string; key: string }) =>
      deleteAvailability(payload.slotId),
    onSuccess: (_, variables) => {
      queryClient.setQueryData(
        AVAILABILITY_QUERY_KEY(selectedCourt!.id),
        (old: AvailabilitySlot[] = []) => old.filter((s) => s.id !== variables.slotId)
      )
      toast.success('Slot reset')
    },
    onError: () => {
      toast.error('Failed to reset slot')
    },
  })

  const getSlotStatus = (dayIndex: number, slot: TimeSlot) => {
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

  const isMutating =
    toggleSlotMutation.isPending ||
    copyToAllDaysMutation.isPending ||
    resetSlotMutation.isPending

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
              <CardTitle>Créneaux Horaires - {DAYS.find((d) => d.dayIndex === selectedDay)?.label}</CardTitle>
              <CardDescription className="flex items-center gap-4">
                <span>Actions rapides:</span>
                <button
                  onClick={() => {
                    // Set all slots to available
                    timeSlots.forEach((slot) => {
                      const key = `${selectedDay}-${slot.start}`
                      const existingSlot = availabilitySlots[key]
                      if (!existingSlot || !existingSlot.isAvailable) {
                        toggleSlotMutation.mutate({ dayIndex: selectedDay, slot })
                      }
                    })
                  }}
                  disabled={isMutating}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 bg-green-100 text-green-700 border-green-300 hover:opacity-80 disabled:opacity-50 transition-all"
                >
                  <Check className="h-4 w-4" />
                  <span className="text-sm font-medium">Tout rendre disponible</span>
                </button>
                <button
                  onClick={() => {
                    // Set all slots to unavailable
                    timeSlots.forEach((slot) => {
                      const key = `${selectedDay}-${slot.start}`
                      const existingSlot = availabilitySlots[key]
                      if (!existingSlot || existingSlot.isAvailable) {
                        toggleSlotMutation.mutate({ dayIndex: selectedDay, slot })
                      }
                    })
                  }}
                  disabled={isMutating}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 bg-red-100 text-red-700 border-red-300 hover:opacity-80 disabled:opacity-50 transition-all"
                >
                  <X className="h-4 w-4" />
                  <span className="text-sm font-medium">Tout rendre indisponible</span>
                </button>
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingAvailability ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  {timeSlots.map((slot) => {
                    const status = getSlotStatus(selectedDay, slot)
                    const colorClass = getSlotColor(status)
                    const key = `${selectedDay}-${slot.start}`
                    const existingSlot = availabilitySlots[key]

                    return (
                      <div key={slot.start} className="relative group">
                        <button
                          onClick={() => toggleSlotMutation.mutate({ dayIndex: selectedDay, slot })}
                          disabled={isMutating}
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
                              {status === 'DEFAULT' && <span className="text-xs">Par défaut</span>}
                            </div>
                          </div>
                        </button>

                        {/* Actions overlay */}
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                          {status !== 'DEFAULT' && existingSlot && (
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-6 w-6 bg-background"
                              onClick={(e) => {
                                e.stopPropagation()
                                resetSlotMutation.mutate({ slotId: existingSlot.id, key })
                              }}
                              title="Reset to default"
                              disabled={isMutating}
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
                              copyToAllDaysMutation.mutate(slot)
                            }}
                            title="Copy to all days"
                            disabled={isMutating}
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
