'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { MessageSquare, CheckCircle, XCircle, Trash2, Star, Eye, EyeOff, Loader2 } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { api } from '@/lib/api'

interface Testimonial {
  id: string
  userId: string
  name: string
  email: string | null
  role: string | null
  content: string
  rating: number
  isApproved: boolean
  isVisible: boolean
  createdAt: string
  user: {
    id: string
    name: string
    email: string
    isMember: boolean
  }
}

interface TestimonialsResponse {
  testimonials: Testimonial[]
}

// Query keys factory
const testimonialKeys = {
  all: ['admin', 'testimonials'] as const,
  lists: (status: string) => [...testimonialKeys.all, 'list', status] as const,
}

// API functions
async function fetchTestimonials(filterStatus: string): Promise<Testimonial[]> {
  const status = filterStatus === 'pending' ? 'pending' : filterStatus === 'approved' ? 'approved' : ''
  const response = await api.get<TestimonialsResponse>(
    `/api/admin/testimonials?status=${status}&limit=50`
  )
  return response.testimonials || []
}

async function updateTestimonial(data: { id: string; isApproved?: boolean; isVisible?: boolean }) {
  return api.put('/api/admin/testimonials', data)
}

async function deleteTestimonial(id: string) {
  return api.delete(`/api/admin/testimonials?id=${id}`)
}

export default function AdminTestimonialsPage() {
  const queryClient = useQueryClient()
  const [filterStatus, setFilterStatus] = useState<string>('pending')

  // Fetch testimonials with React Query
  const { data: testimonials = [], isLoading } = useQuery({
    queryKey: testimonialKeys.lists(filterStatus),
    queryFn: () => fetchTestimonials(filterStatus),
  })

  // Approve/Unapprove mutation
  const approveMutation = useMutation({
    mutationFn: (data: { id: string; approved: boolean }) => {
      return updateTestimonial({
        id: data.id,
        isApproved: data.approved,
        isVisible: data.approved,
      })
    },
    onSuccess: (_, variables) => {
      toast.success(`Testimonial ${variables.approved ? 'approved' : 'unapproved'} successfully`)
      queryClient.invalidateQueries({ queryKey: testimonialKeys.all })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update testimonial')
    },
  })

  // Toggle visibility mutation
  const visibilityMutation = useMutation({
    mutationFn: (data: { id: string; visible: boolean }) => {
      return updateTestimonial({ id: data.id, isVisible: data.visible })
    },
    onSuccess: (_, variables) => {
      toast.success(`Testimonial ${variables.visible ? 'shown' : 'hidden'} successfully`)
      queryClient.invalidateQueries({ queryKey: testimonialKeys.all })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update testimonial')
    },
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: deleteTestimonial,
    onSuccess: () => {
      toast.success('Testimonial deleted successfully')
      queryClient.invalidateQueries({ queryKey: testimonialKeys.all })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete testimonial')
    },
  })

  const handleApprove = (id: string, approved: boolean) => {
    approveMutation.mutate({ id, approved })
  }

  const handleToggleVisibility = (id: string, visible: boolean) => {
    visibilityMutation.mutate({ id, visible })
  }

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to delete this testimonial?')) {
      return
    }
    deleteMutation.mutate(id)
  }

  const isMutating = approveMutation.isPending || visibilityMutation.isPending || deleteMutation.isPending

  const renderStars = (rating: number) => {
    return (
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gestion des Témoignages</h1>
        <p className="text-muted-foreground">Modérez les témoignages des utilisateurs</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        <Button
          variant={filterStatus === 'pending' ? 'default' : 'outline'}
          onClick={() => setFilterStatus('pending')}
        >
          En Attente
        </Button>
        <Button
          variant={filterStatus === 'approved' ? 'default' : 'outline'}
          onClick={() => setFilterStatus('approved')}
        >
          Approuvés
        </Button>
        <Button
          variant={filterStatus === '' ? 'default' : 'outline'}
          onClick={() => setFilterStatus('')}
        >
          Tous
        </Button>
      </div>

      {/* Testimonials Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            Liste des Témoignages
          </CardTitle>
          <CardDescription>
            {testimonials.length} témoignage(s) trouvé(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : testimonials.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Aucun témoignage trouvé
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Auteur</TableHead>
                  <TableHead>Note</TableHead>
                  <TableHead>Témoignage</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {testimonials.map((testimonial) => (
                  <TableRow key={testimonial.id}>
                    <TableCell>
                      {new Date(testimonial.createdAt).toLocaleDateString('fr-FR')}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{testimonial.name}</p>
                        <p className="text-xs text-muted-foreground">{testimonial.email || '-'}</p>
                        {testimonial.role && (
                          <span className="text-xs rounded-full bg-secondary px-2 py-0.5">
                            {testimonial.role}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{renderStars(testimonial.rating)}</TableCell>
                    <TableCell>
                      <p className="max-w-md truncate text-sm">{testimonial.content}</p>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <span
                          className={`rounded-full px-2 py-1 text-xs ${
                            testimonial.isApproved
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {testimonial.isApproved ? 'Approuvé' : 'En attente'}
                        </span>
                        {testimonial.isApproved && (
                          <div className="flex items-center gap-1 text-xs">
                            {testimonial.isVisible ? (
                              <><Eye className="h-3 w-3" /> Visible</>
                            ) : (
                              <><EyeOff className="h-3 w-3" /> Masqué</>
                            )}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        {!testimonial.isApproved && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleApprove(testimonial.id, true)}
                            disabled={isMutating}
                            title="Approuver"
                          >
                            {approveMutation.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            )}
                          </Button>
                        )}
                        {testimonial.isApproved && (
                          <>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleToggleVisibility(testimonial.id, !testimonial.isVisible)}
                              disabled={isMutating}
                              title={testimonial.isVisible ? 'Masquer' : 'Afficher'}
                            >
                              {testimonial.isVisible ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleApprove(testimonial.id, false)}
                              disabled={isMutating}
                              title="Désapprouver"
                            >
                              <XCircle className="h-4 w-4 text-yellow-600" />
                            </Button>
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(testimonial.id)}
                          disabled={isMutating}
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
