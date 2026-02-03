'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Calendar, Clock, MapPin, User, Trophy } from 'lucide-react'
import { useSession } from 'next-auth/react'

interface ReservationDetailsDialogProps {
  reservation: {
    id: string
    date: string
    startTime: string
    endTime: string
    status: string
    notes?: string | null
    court: {
      id: string
      name: string
      type: string
    }
    user: {
      id: string
      name: string
      email: string
    }
    playerNames?: string[] | null
    equipmentRentals?: Array<{
      id: string
      quantity: number
      equipment: {
        name: string
      }
    }> | null
    coach?: {
      name: string
    } | null
  } | null
  open: boolean
  onClose: () => void
}

export function ReservationDetailsDialog({
  reservation,
  open,
  onClose,
}: ReservationDetailsDialogProps) {
  const { data: session } = useSession()
  const isAdmin = session?.user?.role === 'ADMIN'
  const isOwnReservation = session?.user?.id === reservation?.user.id

  const canView = isAdmin || isOwnReservation

  if (!reservation || !canView) {
    return null
  }

  const statusColors: Record<string, string> = {
    PENDING: 'bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20',
    CONFIRMED: 'bg-green-500/10 text-green-500 hover:bg-green-500/20',
    CANCELLED: 'bg-red-500/10 text-red-500 hover:bg-red-500/20',
    COMPLETED: 'bg-blue-500/10 text-blue-500 hover:bg-blue-500/20',
  }

  const statusLabels: Record<string, string> = {
    PENDING: 'En attente',
    CONFIRMED: 'Confirmé',
    CANCELLED: 'Annulé',
    COMPLETED: 'Terminé',
  }

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Détails de la Réservation</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Status Badge */}
          <div className="flex justify-center">
            <Badge className={statusColors[reservation.status] || ''}>
              {statusLabels[reservation.status] || reservation.status}
            </Badge>
          </div>

          {/* Reservation Details */}
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {format(new Date(reservation.date), 'dd MMMM yyyy', { locale: fr })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {reservation.startTime} - {reservation.endTime}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{reservation.court.name}</span>
                  <span className="text-xs text-muted-foreground">({reservation.court.type})</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Player Names */}
          {reservation.playerNames && reservation.playerNames.length > 0 && (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Joueurs</span>
                </div>
                <ul className="text-sm space-y-1">
                  {reservation.playerNames.map((name, i) => (
                    <li key={i} className="text-muted-foreground">
                      • {name}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Equipment */}
          {reservation.equipmentRentals && reservation.equipmentRentals.length > 0 && (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <Trophy className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Équipements</span>
                </div>
                <ul className="text-sm space-y-1">
                  {reservation.equipmentRentals.map((rental) => (
                    <li key={rental.id} className="text-muted-foreground">
                      • {rental.equipment.name} x{rental.quantity}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Coach */}
          {reservation.coach && (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    <span className="font-medium">Coach:</span> {reservation.coach.name}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notes */}
          {reservation.notes && (
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">{reservation.notes}</p>
              </CardContent>
            </Card>
          )}

          {/* User Info (admin only) */}
          {isAdmin && !isOwnReservation && (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div className="text-sm">
                    <p className="font-medium">{reservation.user.name}</p>
                    <p className="text-muted-foreground">{reservation.user.email}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
