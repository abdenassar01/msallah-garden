'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Calendar, Search, Filter, Trash2, XCircle, Loader2, Eye } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { api } from '@/lib/api'

interface Reservation {
  id: string
  date: string
  startTime: string
  endTime: string
  status: string
  totalPrice: number
  isMemberPrice: boolean
  notes: string | null
  cancelledAt: string | null
  user: {
    id: string
    name: string
    email: string
    phone: string | null
  }
  court: {
    id: string
    name: string
    type: string
  }
}

// Query keys factory
const reservationKeys = {
  all: ['admin', 'reservations'] as const,
  lists: () => [...reservationKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...reservationKeys.lists(), filters] as const,
}

// API functions
async function fetchReservations(filters: Record<string, any> = {}) {
  const params = new URLSearchParams()
  if (filters.status) params.append('status', filters.status)
  if (filters.userId) params.append('userId', filters.userId)
  if (filters.courtId) params.append('courtId', filters.courtId)
  if (filters.dateFrom) params.append('dateFrom', filters.dateFrom)
  if (filters.dateTo) params.append('dateTo', filters.dateTo)
  params.append('limit', '100')

  const response = await api.get<{ reservations: Reservation[] }>(
    `/api/admin/reservations?${params.toString()}`
  )
  return response.reservations || []
}

async function cancelReservation(id: string) {
  return api.put('/api/admin/reservations', { id, status: 'CANCELLED' })
}

async function deleteReservation(id: string) {
  return api.delete(`/api/admin/reservations/${id}`)
}

export default function AdminReservationsPage() {
  const queryClient = useQueryClient()
  const [filters, setFilters] = useState({
    status: '',
    userId: '',
    courtId: '',
    dateFrom: '',
    dateTo: '',
  })
  const [searchQuery, setSearchQuery] = useState('')

  // Fetch reservations with React Query
  const { data: reservations = [], isLoading } = useQuery({
    queryKey: reservationKeys.list(filters),
    queryFn: () => fetchReservations(filters),
  })

  // Cancel reservation mutation
  const cancelMutation = useMutation({
    mutationFn: cancelReservation,
    onSuccess: () => {
      toast.success('Réservation annulée et remboursée')
      queryClient.invalidateQueries({ queryKey: reservationKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Échec de l\'annulation de la réservation')
    },
  })

  // Delete reservation mutation
  const deleteMutation = useMutation({
    mutationFn: deleteReservation,
    onSuccess: () => {
      toast.success('Réservation supprimée avec succès')
      queryClient.invalidateQueries({ queryKey: reservationKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Échec de la suppression de la réservation')
    },
  })

  const handleCancelReservation = (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette réservation ? L\'utilisateur sera remboursé.')) {
      return
    }
    cancelMutation.mutate(id)
  }

  const handleDeleteReservation = (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer définitivement cette réservation ? L\'utilisateur sera remboursé.')) {
      return
    }
    deleteMutation.mutate(id)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-green-100 text-green-700'
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-700'
      case 'CANCELLED':
        return 'bg-red-100 text-red-700'
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'Confirmé'
      case 'PENDING':
        return 'En attente'
      case 'CANCELLED':
        return 'Annulé'
      case 'COMPLETED':
        return 'Terminé'
      default:
        return status
    }
  }

  const isMutating = cancelMutation.isPending || deleteMutation.isPending

  const filteredReservations = reservations.filter((r) => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return (
      r.user.name.toLowerCase().includes(query) ||
      r.user.email.toLowerCase().includes(query) ||
      r.court.name.toLowerCase().includes(query) ||
      r.id.toLowerCase().includes(query)
    )
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gestion des Réservations</h1>
        <p className="text-muted-foreground">Visualisez et gérez toutes les réservations</p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-primary" />
            Filtres
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Statut</Label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                <option value="">Tous</option>
                <option value="CONFIRMED">Confirmé</option>
                <option value="PENDING">En attente</option>
                <option value="CANCELLED">Annulé</option>
                <option value="COMPLETED">Terminé</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Date de début</Label>
              <Input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Date de fin</Label>
              <Input
                type="date"
                value={filters.dateTo}
                onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Recherche</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Nom, email, terrain..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reservations Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Réservations ({filteredReservations.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : filteredReservations.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">Aucune réservation trouvée</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Heure</TableHead>
                    <TableHead>Terrain</TableHead>
                    <TableHead>Utilisateur</TableHead>
                    <TableHead>Prix</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReservations.map((reservation) => (
                    <TableRow key={reservation.id}>
                      <TableCell>{new Date(reservation.date).toLocaleDateString('fr-FR')}</TableCell>
                      <TableCell>
                        {reservation.startTime} - {reservation.endTime}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{reservation.court.name}</p>
                          <p className="text-xs text-muted-foreground">{reservation.court.type}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{reservation.user.name}</p>
                          <p className="text-xs text-muted-foreground">{reservation.user.email}</p>
                          {reservation.user.phone && (
                            <p className="text-xs text-muted-foreground">{reservation.user.phone}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-bold">{Number(reservation.totalPrice).toFixed(2)} DH</p>
                          {reservation.isMemberPrice && (
                            <span className="text-xs text-primary">Membre</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`rounded-full px-2 py-1 text-xs ${getStatusColor(reservation.status)}`}>
                          {getStatusLabel(reservation.status)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <p className="max-w-xs truncate text-sm text-muted-foreground">
                          {reservation.notes || '-'}
                        </p>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {reservation.status === 'CONFIRMED' && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleCancelReservation(reservation.id)}
                              disabled={isMutating}
                              title="Annuler"
                            >
                              {cancelMutation.isPending && cancelMutation.variables === reservation.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <XCircle className="h-4 w-4 text-yellow-600" />
                              )}
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteReservation(reservation.id)}
                            disabled={isMutating}
                            title="Supprimer"
                          >
                            {deleteMutation.isPending && deleteMutation.variables === reservation.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4 text-red-600" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
