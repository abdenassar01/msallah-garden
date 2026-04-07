'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Calendar, Clock, MapPin, CreditCard, Check, Loader2 } from 'lucide-react'
import { DayPicker } from 'react-day-picker'
import 'react-day-picker/dist/style.css'
import { format, isSameDay, isBefore, startOfDay } from 'date-fns'
import { fr } from 'date-fns/locale'
import { api } from '@/lib/api'

interface Court {
  id: string
  name: string
  description?: string
  type: string
  surface?: string
  lighting: boolean
  pricing: {
    memberPrice: number | null
    nonMemberPrice: number | null
  }
}

interface AvailableCourtsResponse {
  date: string
  startTime: string | null
  endTime: string | null
  availableCourts: Court[]
  total: number
}

interface Reservation {
  id: string
  court: {
    name: string
  }
  date: string
  startTime: string
  endTime: string
  totalPrice: number
  status: string
}

interface ReservationsData {
  reservations: Reservation[]
}

interface CreateReservationData {
  courtId: string
  date: string
  startTime: string
  endTime: string
  notes?: string
}

interface ReservationCalendarProps {
  isMember?: boolean
  userBalance?: number
  onReservationCreated?: () => void
}

// Query keys factory
const courtsKeys = {
  all: ['courts'] as const,
  availability: (params?: { date?: string; startTime?: string; endTime?: string }) =>
    [...courtsKeys.all, 'availability', params] as const,
}

const reservationsKeys = {
  all: ['reservations'] as const,
  lists: (params?: { status?: string; limit?: number }) => [...reservationsKeys.all, 'list', params] as const,
}

// API functions
async function fetchAvailableCourts(params: { date: string; startTime: string; endTime: string }): Promise<AvailableCourtsResponse> {
  return api.get<AvailableCourtsResponse>('/api/courts/availability', params)
}

async function fetchUpcomingReservations(): Promise<Reservation[]> {
  const data = await api.get<ReservationsData>('/api/reservations', { limit: 5, status: 'CONFIRMED' })
  return data.reservations || []
}

async function createReservation(data: CreateReservationData): Promise<Reservation> {
  return api.post<Reservation>('/api/reservations', data)
}

export function ReservationCalendar({
  isMember = false,
  userBalance = 0,
  onReservationCreated,
}: ReservationCalendarProps) {
  const queryClient = useQueryClient()
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('10:00')
  const [selectedCourt, setSelectedCourt] = useState<Court | null>(null)
  const [notes, setNotes] = useState('')

  // Time slots
  const timeSlots = [
    '08:00', '09:00', '10:00', '11:00', '12:00', '13:00',
    '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00',
  ]

  // Fetch available courts when date and time change
  const { data: availableCourtsData, isLoading: isLoadingCourts } = useQuery({
    queryKey: courtsKeys.availability({
      date: selectedDate ? format(selectedDate, 'yyyy-MM-dd') : undefined,
      startTime,
      endTime,
    }),
    queryFn: () => {
      if (!selectedDate) throw new Error('No date selected')
      return fetchAvailableCourts({
        date: format(selectedDate, 'yyyy-MM-dd'),
        startTime,
        endTime,
      })
    },
    enabled: !!selectedDate && !!startTime && !!endTime,
  })

  // Fetch upcoming reservations on mount
  const { data: upcomingReservations = [] } = useQuery({
    queryKey: reservationsKeys.lists({ status: 'CONFIRMED', limit: 5 }),
    queryFn: fetchUpcomingReservations,
  })

  // Create reservation mutation
  const createReservationMutation = useMutation({
    mutationFn: createReservation,
    onSuccess: () => {
      toast.success('Reservation created successfully!')

      // Reset form
      setSelectedCourt(null)
      setNotes('')

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: courtsKeys.availability() })
      queryClient.invalidateQueries({ queryKey: reservationsKeys.lists() })

      if (onReservationCreated) {
        onReservationCreated()
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create reservation')
    },
  })

  const availableCourts = availableCourtsData?.availableCourts || []

  const handleCreateReservation = () => {
    if (!selectedDate || !selectedCourt) {
      toast.error('Please select a date, time, and court')
      return
    }

    const price = Number(isMember
      ? selectedCourt.pricing.memberPrice
      : selectedCourt.pricing.nonMemberPrice)

    if (!price) {
      toast.error('Pricing not available for this time slot')
      return
    }

    if (userBalance < price) {
      toast.error(`Insufficient balance. Required: ${price.toFixed(2)}, Your balance: ${userBalance.toFixed(2)}`)
      return
    }

    const dateStr = format(selectedDate, 'yyyy-MM-dd')
    createReservationMutation.mutate({
      courtId: selectedCourt.id,
      date: dateStr,
      startTime,
      endTime,
      notes: notes || undefined,
    })
  }

  const disabledDays = { before: startOfDay(new Date()) }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Réserver un Terrain</h1>
        <p className="text-muted-foreground">Réservez votre terrain à l'avance</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Calendar */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Sélectionner une Date
            </CardTitle>
            <CardDescription>Choisissez quand vous voulez jouer</CardDescription>
          </CardHeader>
          <CardContent>
            <DayPicker
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              disabled={disabledDays}
              locale={fr}
              className="rounded-md border"
              modifiersClassNames={{
                selected: 'bg-primary text-primary-foreground rounded-full',
                today: 'font-bold',
              }}
            />
          </CardContent>
        </Card>

        {/* Time Selection */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Sélectionner l'Horaire
            </CardTitle>
            <CardDescription>Choisissez votre créneau horaire</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Heure de Début</Label>
              <select
                id="startTime"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                {timeSlots.slice(0, -1).map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">Heure de Fin</Label>
              <select
                id="endTime"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                {timeSlots.slice(1).map((slot) => (
                  <option key={slot} value={slot} disabled={slot <= startTime}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            {isMember && (
              <div className="rounded-lg bg-primary/10 p-3">
                <div className="flex items-center gap-2 text-sm font-medium text-primary">
                  <CreditCard className="h-4 w-4" />
                  Prix Membre: {selectedCourt?.pricing.memberPrice ?? '--'} DH
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Available Courts */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Terrains Disponibles
            </CardTitle>
            <CardDescription>
              {availableCourts.length > 0
                ? `${availableCourts.length} terrain(s) disponible(s)`
                : 'Sélectionnez une date et un horaire'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoadingCourts ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : availableCourts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Aucun terrain disponible pour ce créneau
              </p>
            ) : (
              availableCourts.map((court) => {
                const price = isMember ? court.pricing.memberPrice : court.pricing.nonMemberPrice
                const isSelected = selectedCourt?.id === court.id

                return (
                  <div
                    key={court.id}
                    className={`cursor-pointer rounded-lg border-2 p-4 transition-colors ${
                      isSelected
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => setSelectedCourt(court)}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold">{court.name}</h4>
                        {court.description && (
                          <p className="text-sm text-muted-foreground">{court.description}</p>
                        )}
                        <div className="mt-2 flex flex-wrap gap-2 text-xs">
                          <span className="rounded-full bg-secondary px-2 py-1">
                            {court.type}
                          </span>
                          {court.surface && (
                            <span className="rounded-full bg-secondary px-2 py-1">
                              {court.surface}
                            </span>
                          )}
                          {court.lighting && (
                            <span className="rounded-full bg-secondary px-2 py-1">
                              Éclairé
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold">
                          {price ? `${price} DH` : '--'}
                        </div>
                        {isMember && (
                          <div className="text-xs text-primary">Prix Membre</div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* Notes and Confirm */}
      {selectedCourt && (
        <Card>
          <CardHeader>
            <CardTitle>Confirmer la Réservation</CardTitle>
            <CardDescription>
              {selectedCourt.name} - {format(selectedDate!, 'dd MMM yyyy', { locale: fr })} de {startTime} à {endTime}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optionnel)</Label>
              <Input
                id="notes"
                placeholder="Précisions supplémentaires..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-4">
              <div>
                <p className="text-sm text-muted-foreground">Votre solde</p>
                <p className="text-2xl font-bold">{userBalance.toFixed(2)} DH</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Total à payer</p>
                <p className="text-2xl font-bold text-primary">
                  {(isMember ? selectedCourt.pricing.memberPrice : selectedCourt.pricing.nonMemberPrice)?.toFixed(2)} DH
                </p>
              </div>
            </div>

            <Button
              onClick={handleCreateReservation}
              disabled={createReservationMutation.isPending || userBalance < (isMember ? selectedCourt.pricing.memberPrice! : selectedCourt.pricing.nonMemberPrice!)}
              className="w-full"
              size="lg"
            >
              {createReservationMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Réservation en cours...
                </>
              ) : (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Confirmer la Réservation
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Upcoming Reservations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Vos Réservations à Venir
          </CardTitle>
          <CardDescription>Gérez vos réservations</CardDescription>
        </CardHeader>
        <CardContent>
          {upcomingReservations.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Aucune réservation à venir
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingReservations.map((reservation) => (
                <div
                  key={reservation.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div>
                    <p className="font-semibold">{reservation.court.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(reservation.date), 'dd MMM yyyy', { locale: fr })} • {reservation.startTime} - {reservation.endTime}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">{Number(reservation.totalPrice).toFixed(2)} DH</p>
                    <span className="text-xs rounded-full bg-green-100 px-2 py-1 text-green-700">
                      {reservation.status === 'CONFIRMED' ? 'Confirmé' : reservation.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
