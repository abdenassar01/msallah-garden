'use client'

import { useState, useEffect, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { ChevronLeft, ChevronRight, Plus, Loader2, Minus, User, Trophy, X, Info } from 'lucide-react'
import { format, addDays, subDays, startOfWeek, isSameDay } from 'date-fns'
import { fr } from 'date-fns/locale'
import { api } from '@/lib/api'
import { generateTimeSlots, type TimeSlot } from '@/lib/utils'
import { ReservationDetailsDialog } from './reservation-details-dialog'

interface Court {
  id: string
  name: string
  type: string
  surface?: string
  lighting: boolean
  openHourStart?: string | null
  openHourEnd?: string | null
  timeSlotDuration?: number
}

interface Equipment {
  id: string
  name: string
  category: string
  memberPrice: number
  nonMemberPrice: number
  availableQuantity: number
}

interface Coach {
  id: string
  name: string
  price: number
}

interface ReservationSlot {
  courtId: string
  date: string
  startTime: string
  endTime: string
  status: 'AVAILABLE' | 'RESERVED' | 'UNAVAILABLE'
  reservation?: {
    id: string
    user: { id: string; name: string }
  }
  pricing?: {
    memberPrice: number | null
    nonMemberPrice: number | null
  }
}

interface ReservationTimelineProps {
  isMember?: boolean
  userBalance?: number
  onReservationCreated?: () => void
}

const DAYS_TO_SHOW = 7

// Query keys factories
const courtKeys = {
  all: ['courts'] as const,
  lists: () => [...courtKeys.all, 'list'] as const,
}

const equipmentKeys = {
  all: ['equipment'] as const,
  lists: () => [...equipmentKeys.all, 'list'] as const,
}

const coachKeys = {
  all: ['coaches'] as const,
  lists: () => [...coachKeys.all, 'list'] as const,
}

const activeReservationKeys = {
  all: ['active-reservations'] as const,
}

const weeklyAvailabilityKeys = {
  all: ['courts', 'weekly-availability'] as const,
  court: (courtId: string, startDate: string) => [...weeklyAvailabilityKeys.all, courtId, startDate] as const,
}

const availabilityKeys = {
  all: ['availability'] as const,
  slot: (courtId: string, date: string, startTime: string, endTime: string) =>
    [...availabilityKeys.all, 'slot', courtId, date, startTime, endTime] as const,
}

// API functions
async function fetchCourts(): Promise<Court[]> {
  const response = await api.get<{ courts: Court[] }>('/api/courts')
  return response.courts || response || []
}

async function fetchEquipment(): Promise<Equipment[]> {
  const response = await api.get<{ equipment: Equipment[] }>('/api/equipment')
  return response.equipment || response || []
}

async function fetchCoaches(): Promise<Coach[]> {
  try {
    const response = await api.get<{ coaches: Coach[] }>('/api/coaches')
    return response.coaches || response || []
  } catch {
    // Coaches endpoint might not exist yet
    return []
  }
}

async function fetchActiveReservations(): Promise<{ reservations: any[] }> {
  return api.get('/api/reservations/active')
}

async function fetchCourtWeeklyAvailability(
  courtId: string,
  startDate: string
): Promise<{
  weeklyData: Record<string, {
    slots: Array<{
      startTime: string
      endTime: string
      status: 'AVAILABLE' | 'RESERVED' | 'UNAVAILABLE'
      pricing?: {
        memberPrice: number | null
        nonMemberPrice: number | null
      }
      reservation?: {
        id: string
        user: {
          id: string
          name: string
        }
      }
    }>
  }>
}> {
  return api.get(`/api/courts/${courtId}/weekly-availability?startDate=${startDate}`)
}

async function createReservation(data: {
  courtId: string
  date: string
  startTime: string
  endTime: string
  notes?: string
  playerNames: string[]
  equipmentIds?: Array<{ equipmentId: string; quantity: number }>
  coachId?: string | null
}): Promise<void> {
  return api.post('/api/reservations', data)
}

export function ReservationTimeline({
  isMember = false,
  userBalance = 0,
  onReservationCreated,
}: ReservationTimelineProps) {
  const queryClient = useQueryClient()
  const [selectedCourt, setSelectedCourt] = useState<Court | null>(null)
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }))
  const [timelineData, setTimelineData] = useState<Record<string, ReservationSlot>>({})
  const [selectedSlot, setSelectedSlot] = useState<ReservationSlot | null>(null)
  const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false)
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)
  const [selectedReservation, setSelectedReservation] = useState<any>(null)

  // Player names
  const [playerNames, setPlayerNames] = useState(['', ''])
  const [playerCount, setPlayerCount] = useState(2)

  // Equipment selection
  const [selectedEquipment, setSelectedEquipment] = useState<Record<string, number>>({})

  // Coach selection
  const [wantCoach, setWantCoach] = useState(false)
  const [selectedCoach, setSelectedCoach] = useState<string | null>(null)

  // Notes
  const [notes, setNotes] = useState('')

  const weekDates = Array.from({ length: DAYS_TO_SHOW }, (_, i) => addDays(weekStart, i))

  // Fetch courts
  const { data: courts = [] } = useQuery({
    queryKey: courtKeys.lists(),
    queryFn: fetchCourts,
  })

  // Auto-select first court when courts are loaded
  useEffect(() => {
    if (courts.length > 0 && !selectedCourt) {
      setSelectedCourt(courts[0])
    }
  }, [courts, selectedCourt])

  // Fetch equipment
  const { data: availableEquipment = [] } = useQuery({
    queryKey: equipmentKeys.lists(),
    queryFn: fetchEquipment,
  })

  // Fetch coaches
  const { data: availableCoaches = [] } = useQuery({
    queryKey: coachKeys.lists(),
    queryFn: fetchCoaches,
  })

  // Fetch active reservations
  const { data: activeReservationsData } = useQuery({
    queryKey: activeReservationKeys.all,
    queryFn: fetchActiveReservations,
  })
  const activeReservations = activeReservationsData?.reservations || []
  const hasActiveReservation = activeReservations.length > 0

  // Fetch weekly availability with React Query
  const startDate = format(weekStart, 'yyyy-MM-dd')
  const { data: weeklyAvailability } = useQuery({
    queryKey: selectedCourt ? weeklyAvailabilityKeys.court(selectedCourt.id, startDate) : ['weekly-availability', 'idle'],
    queryFn: () => fetchCourtWeeklyAvailability(selectedCourt!.id, startDate),
    enabled: !!selectedCourt,
  })

  // Process weekly availability into timeline data and extract unique time slots
  const timeSlots = useMemo(() => {
    if (!weeklyAvailability) {
      // Fallback to court's opening hours if no data yet
      return generateTimeSlots(
        selectedCourt?.openHourStart,
        selectedCourt?.openHourEnd,
        selectedCourt?.timeSlotDuration || 60
      )
    }

    // Extract unique slot times from the API data
    const uniqueSlots = new Map<string, TimeSlot>()

    Object.entries(weeklyAvailability.weeklyData).forEach(([dateStr, dayData]) => {
      dayData.slots.forEach((slot) => {
        const key = slot.startTime
        if (!uniqueSlots.has(key)) {
          // Create a label like "8h00-9h00"
          const [startHour, startMin] = slot.startTime.split(':').map(Number)
          const [endHour, endMin] = slot.endTime.split(':').map(Number)
          const label = `${startHour}h${String(startMin).padStart(2, '0')}-${endHour}h${String(endMin).padStart(2, '0')}`
          uniqueSlots.set(key, { start: slot.startTime, end: slot.endTime, label })
        }
      })
    })

    // Convert to array and sort by start time
    return Array.from(uniqueSlots.values()).sort((a, b) => {
      const [aHour, aMin] = a.start.split(':').map(Number)
      const [bHour, bMin] = b.start.split(':').map(Number)
      return (aHour * 60 + aMin) - (bHour * 60 + bMin)
    })
  }, [weeklyAvailability, selectedCourt])

  // Process weekly availability into timeline data
  useEffect(() => {
    if (!weeklyAvailability) return

    const dataMap: Record<string, ReservationSlot> = {}

    Object.entries(weeklyAvailability.weeklyData).forEach(([dateStr, dayData]) => {
      dayData.slots.forEach((slot) => {
        dataMap[`${dateStr}-${slot.startTime}`] = {
          courtId: selectedCourt!.id,
          date: dateStr,
          startTime: slot.startTime,
          endTime: slot.endTime,
          status: slot.status,
          pricing: slot.pricing,
          reservation: slot.reservation,
        }
      })
    })

    setTimelineData(dataMap)
  }, [weeklyAvailability, selectedCourt])

  const fetchTimelineData = async () => {
    // This function is now handled by React Query above
    // Kept for compatibility with existing code
  }

  // Create reservation mutation
  const createReservationMutation = useMutation({
    mutationFn: createReservation,
    onSuccess: () => {
      toast.success('Réservation créée avec succès!')
      closeBookingDialog()
      queryClient.invalidateQueries({ queryKey: courtKeys.lists() })
      queryClient.invalidateQueries({ queryKey: activeReservationKeys.all })
      if (selectedCourt) {
        queryClient.invalidateQueries({ queryKey: weeklyAvailabilityKeys.court(selectedCourt.id, startDate) })
      }

      if (onReservationCreated) {
        onReservationCreated()
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create reservation')
    },
  })

  const handlePreviousWeek = () => {
    setWeekStart(subDays(weekStart, DAYS_TO_SHOW))
  }

  const handleNextWeek = () => {
    const newWeekStart = addDays(weekStart, DAYS_TO_SHOW)
    setWeekStart(newWeekStart)
  }

  const openBookingDialog = (slot: ReservationSlot) => {
    setSelectedSlot(slot)
    setNotes('')
    setPlayerNames(['', ''])
    setPlayerCount(2)
    setSelectedEquipment({})
    setWantCoach(false)
    setSelectedCoach(null)
    setIsBookingDialogOpen(true)
  }

  const closeBookingDialog = () => {
    setIsBookingDialogOpen(false)
    setSelectedSlot(null)
  }

  const openDetailsDialog = async (slot: ReservationSlot) => {
    if (!slot.reservation) return

    try {
      const response = await api.get(`/api/reservations/${slot.reservation.id}`)
      setSelectedReservation(response)
      setIsDetailsDialogOpen(true)
    } catch (error) {
      console.error('Error fetching reservation details:', error)
      toast.error('Impossible de charger les détails de la réservation')
    }
  }

  const closeDetailsDialog = () => {
    setIsDetailsDialogOpen(false)
    setSelectedReservation(null)
  }

  const handleAddPlayer = () => {
    if (playerCount < 4) {
      setPlayerNames([...playerNames, ''])
      setPlayerCount(playerCount + 1)
    }
  }

  const handleRemovePlayer = (index: number) => {
    if (playerCount > 1) {
      const newNames = playerNames.filter((_, i) => i !== index)
      setPlayerNames(newNames)
      setPlayerCount(playerCount - 1)
    }
  }

  const handlePlayerNameChange = (index: number, value: string) => {
    const newNames = [...playerNames]
    newNames[index] = value
    setPlayerNames(newNames)
  }

  const handleEquipmentChange = (equipmentId: string, quantity: number) => {
    setSelectedEquipment((prev) => {
      const newState = { ...prev }
      if (quantity > 0) {
        newState[equipmentId] = quantity
      } else {
        delete newState[equipmentId]
      }
      return newState
    })
  }

  const calculateTotal = () => {
    let total = 0

    // Court price
    const courtPrice = isMember
      ? selectedSlot?.pricing?.memberPrice
      : selectedSlot?.pricing?.nonMemberPrice
    if (courtPrice) total += courtPrice

    // Equipment prices
    Object.entries(selectedEquipment).forEach(([equipmentId, quantity]) => {
      const equipment = availableEquipment.find((e) => e.id === equipmentId)
      if (equipment && quantity) {
        const price = isMember ? equipment.memberPrice : equipment.nonMemberPrice
        total += price * quantity
      }
    })

    // Coach price
    if (wantCoach && selectedCoach) {
      const coach = availableCoaches.find((c) => c.id === selectedCoach)
      if (coach) total += coach.price
    }

    return total
  }

  const handleCreateReservation = () => {
    if (!selectedSlot) return

    // Check if user has active reservations
    if (hasActiveReservation) {
      toast.error('Vous avez déjà une réservation active. Vous ne pouvez pas avoir plusieurs réservations en même temps.')
      return
    }

    // Validate player names
    const validPlayerNames = playerNames.filter((name) => name.trim())
    if (validPlayerNames.length === 0) {
      toast.error('Veuillez entrer au moins un nom de joueur')
      return
    }

    const total = calculateTotal()

    if (userBalance < total) {
      toast.error(
        `Solde insuffisant. Requis: ${total.toFixed(2)}, Votre solde: ${userBalance.toFixed(2)}`
      )
      return
    }

    const equipmentIds = Object.entries(selectedEquipment)
      .filter(([_, quantity]) => quantity && quantity > 0)
      .map(([equipmentId, quantity]) => ({ equipmentId, quantity }))

    createReservationMutation.mutate({
      courtId: selectedCourt!.id,
      date: selectedSlot.date,
      startTime: selectedSlot.startTime,
      endTime: selectedSlot.endTime,
      notes: notes || undefined,
      playerNames: validPlayerNames,
      equipmentIds: equipmentIds.length > 0 ? equipmentIds : undefined,
      coachId: wantCoach ? selectedCoach : undefined,
    })
  }

  return (
    <div className="space-y-4">
      {/* Active Reservation Alert */}
      {hasActiveReservation && (
        <div className="rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-4">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-yellow-600" />
            <p className="text-sm text-yellow-700 dark:text-yellow-600">
              Vous avez une réservation active. Vous ne pouvez pas effectuer de nouvelles réservations.
            </p>
          </div>
        </div>
      )}

      {/* Navigation Header */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            {/* Navigation */}
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handlePreviousWeek}>
                <ChevronLeft className="h-4 w-4" />
                Précédent
              </Button>
              <span className="text-sm font-medium px-4">
                {format(weekStart, 'dd MMM', { locale: fr })} -{' '}
                {format(addDays(weekStart, DAYS_TO_SHOW - 1), 'dd MMM yyyy', { locale: fr })}
              </span>
              <Button variant="outline" size="sm" onClick={handleNextWeek}>
                Suivant
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Court Selector */}
            <div className="flex gap-2">
              {courts.map((court) => (
                <Button
                  key={court.id}
                  variant={selectedCourt?.id === court.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCourt(court)}
                  className={selectedCourt?.id === court.id ? 'bg-green-600 hover:bg-green-700' : ''}
                >
                  {court.name}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timeline Table */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {Object.keys(timelineData).length === 0 && selectedCourt ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                {/* Header Row - Dates */}
                <thead>
                  <tr className="bg-muted/50">
                    <th className="p-3 text-left font-medium text-sm border-r w-[140px]">Heure</th>
                    {weekDates.map((date) => {
                      const dayName = format(date, 'EEE', { locale: fr })
                      const dayNum = format(date, 'dd')
                      const isToday = isSameDay(date, new Date())

                      return (
                        <th
                          key={date.toISOString()}
                          className={`p-3 text-center font-medium text-sm border-r last:border-r-0 min-w-[100px] ${
                            isToday ? 'bg-primary/10' : ''
                          }`}
                        >
                          <div className="flex flex-col items-center">
                            <span className="text-xs uppercase text-muted-foreground">{dayName}</span>
                            <span className={`text-lg font-bold ${isToday ? 'text-primary' : ''}`}>
                              {dayNum}
                            </span>
                          </div>
                        </th>
                      )
                    })}
                  </tr>
                </thead>

                {/* Time Slots */}
                <tbody>
                  {timeSlots.map((slot, rowIndex) => (
                    <tr key={`${slot.start}-${slot.end}`} className="border-t">
                      {/* Time Label */}
                      <td className="p-2 text-sm font-medium border-r bg-muted/30 text-center">
                        {slot.label}
                      </td>

                      {/* Day Cells */}
                      {weekDates.map((date) => {
                        const dateStr = format(date, 'yyyy-MM-dd')
                        const key = `${dateStr}-${slot.start}`
                        const slotData = timelineData[key]

                        if (!slotData) {
                          return (
                            <td
                              key={date.toISOString()}
                              className="p-2 border-r last:border-r-0 bg-gray-50"
                            >
                              <div className="h-12 bg-gray-200 animate-pulse rounded" />
                            </td>
                          )
                        }

                        const isReserved = slotData.status === 'RESERVED'
                        const isUnavailable = slotData.status === 'UNAVAILABLE'
                        const isAvailable = slotData.status === 'AVAILABLE'

                        // Check if reserved slot belongs to current user
                        const isOwnReservation = isReserved && slotData.reservation?.user?.id

                        const canClick = isAvailable || isOwnReservation
                        const isDisabled = hasActiveReservation && isAvailable

                        return (
                          <td
                            key={date.toISOString()}
                            className={`p-2 border-r last:border-r-0 ${
                              isReserved
                                ? 'bg-blue-500 cursor-pointer hover:bg-blue-600'
                                : isUnavailable
                                ? 'bg-red-100'
                                : isDisabled
                                ? 'bg-gray-200 cursor-not-allowed'
                                : 'bg-white cursor-pointer'
                            } transition-colors`}
                            onClick={() => {
                              if (isDisabled) return
                              if (isAvailable && !hasActiveReservation) {
                                openBookingDialog(slotData)
                              } else if (isOwnReservation) {
                                openDetailsDialog(slotData)
                              }
                            }}
                          >
                            <div className="h-12 flex items-center justify-center">
                              {isReserved && (
                                <div className="text-white text-xs font-medium text-center px-1">
                                  {isOwnReservation ? 'Ma Réservation' : 'Réservé'}
                                </div>
                              )}
                              {isUnavailable && (
                                <div className="w-full h-full border-2 border-dashed border-red-300 rounded"></div>
                              )}
                              {isAvailable && (
                                <div className={`flex flex-col items-center justify-center ${isDisabled ? 'opacity-50' : 'hover:bg-blue-50'} transition-colors rounded px-2 py-1`}>
                                  <Plus className={`h-4 w-4 ${isDisabled ? 'text-gray-400' : 'text-blue-600'}`} />
                                  <span className={`text-xs font-medium ${isDisabled ? 'text-gray-400' : 'text-blue-600'}`}>Réserver</span>
                                </div>
                              )}
                            </div>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Booking Dialog */}
      <Dialog open={isBookingDialogOpen} onOpenChange={setIsBookingDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Détails de la Réservation</DialogTitle>
            <DialogDescription>
              {selectedCourt?.name} -{' '}
              {selectedSlot && format(new Date(selectedSlot.date), 'dd MMM yyyy', { locale: fr })} de{' '}
              {selectedSlot?.startTime} à {selectedSlot?.endTime}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Player Names */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <Label className="font-medium">Noms des joueurs</Label>
              </div>
              {playerNames.map((name, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder={`Joueur ${index + 1}`}
                    value={name}
                    onChange={(e) => handlePlayerNameChange(index, e.target.value)}
                  />
                  {playerCount > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => handleRemovePlayer(index)}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              {playerCount < 4 && (
                <Button type="button" variant="outline" onClick={handleAddPlayer} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un joueur
                </Button>
              )}
            </div>

            {/* Equipment Selection */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4" />
                <Label className="font-medium">Équipement supplémentaire</Label>
              </div>
              {availableEquipment.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aucun équipement disponible</p>
              ) : (
                <div className="space-y-2">
                  {availableEquipment.map((equipment) => {
                    const price = isMember ? equipment.memberPrice : equipment.nonMemberPrice
                    const quantity = selectedEquipment[equipment.id] || 0

                    return (
                      <div
                        key={equipment.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div>
                          <p className="font-medium">{equipment.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {price} DH {isMember && '(prix membre)'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() =>
                              handleEquipmentChange(equipment.id, Math.max(0, quantity - 1))
                            }
                            disabled={quantity === 0}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-8 text-center">{quantity}</span>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => handleEquipmentChange(equipment.id, quantity + 1)}
                            disabled={quantity >= equipment.availableQuantity}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Coach Selection */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4" />
                <Label className="font-medium">Coach privé</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="coach"
                  checked={wantCoach}
                  onCheckedChange={(checked: boolean) => {
                    setWantCoach(checked)
                    if (!checked) setSelectedCoach(null)
                  }}
                />
                <Label htmlFor="coach" className="cursor-pointer">
                  Je veux un coach pour cette séance
                </Label>
              </div>

              {wantCoach && (
                <div className="space-y-2 ml-6">
                  {availableCoaches.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Aucun coach disponible</p>
                  ) : (
                    <>
                      {availableCoaches.map((coach) => (
                        <div
                          key={coach.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div>
                            <p className="font-medium">{coach.name}</p>
                            <p className="text-sm text-muted-foreground">{coach.price} DH</p>
                          </div>
                          <Button
                            type="button"
                            variant={selectedCoach === coach.id ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectedCoach(coach.id)}
                          >
                            {selectedCoach === coach.id ? 'Sélectionné' : 'Sélectionner'}
                          </Button>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optionnel)</Label>
              <textarea
                id="notes"
                placeholder="Précisions supplémentaires..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm min-h-[80px]"
              />
            </div>

            {/* Total */}
            <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-4">
              <div>
                <p className="text-sm text-muted-foreground">Votre solde</p>
                <p className="text-2xl font-bold">{userBalance.toFixed(2)} DH</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Total à payer</p>
                <p className="text-2xl font-bold text-primary">{calculateTotal().toFixed(2)} DH</p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeBookingDialog} disabled={createReservationMutation.isPending}>
              Annuler
            </Button>
            <Button
              onClick={handleCreateReservation}
              disabled={createReservationMutation.isPending || userBalance < calculateTotal()}
            >
              {createReservationMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Réservation...
                </>
              ) : (
                'Confirmer la Réservation'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reservation Details Dialog */}
      <ReservationDetailsDialog
        reservation={selectedReservation}
        open={isDetailsDialogOpen}
        onClose={closeDetailsDialog}
      />

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-white border-2 border-gray-200 flex items-center justify-center">
            <Plus className="h-4 w-4 text-blue-600" />
          </div>
          <span>Disponible</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-blue-500"></div>
          <span>Réservé</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-red-100 border-2 border-dashed border-red-300"></div>
          <span>Indisponible</span>
        </div>
      </div>
    </div>
  )
}
