'use client'

import { useState, useEffect } from 'react'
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

export default function AdminTestimonialsPage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<string>('pending')
  const [isProcessing, setIsProcessing] = useState<string | null>(null)

  useEffect(() => {
    fetchTestimonials()
  }, [filterStatus])

  const fetchTestimonials = async () => {
    setIsLoading(true)
    try {
      const status = filterStatus === 'pending' ? 'pending' : filterStatus === 'approved' ? 'approved' : ''
      const response = await fetch(`/api/admin/testimonials?status=${status}&limit=50`)

      if (!response.ok) {
        throw new Error('Failed to fetch testimonials')
      }

      const data = await response.json()
      setTestimonials(data.testimonials || [])
    } catch (error) {
      console.error('Error fetching testimonials:', error)
      toast.error('Failed to load testimonials')
    } finally {
      setIsLoading(false)
    }
  }

  const handleApprove = async (id: string, approved: boolean) => {
    setIsProcessing(id)
    try {
      const response = await fetch('/api/admin/testimonials', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          isApproved: approved,
          isVisible: approved,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update testimonial')
      }

      toast.success(`Testimonial ${approved ? 'approved' : 'unapproved'} successfully`)
      fetchTestimonials()
    } catch (error) {
      console.error('Error updating testimonial:', error)
      toast.error('Failed to update testimonial')
    } finally {
      setIsProcessing(null)
    }
  }

  const handleToggleVisibility = async (id: string, visible: boolean) => {
    setIsProcessing(id)
    try {
      const response = await fetch('/api/admin/testimonials', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          isVisible: visible,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update testimonial')
      }

      toast.success(`Testimonial ${visible ? 'shown' : 'hidden'} successfully`)
      fetchTestimonials()
    } catch (error) {
      console.error('Error updating testimonial:', error)
      toast.error('Failed to update testimonial')
    } finally {
      setIsProcessing(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this testimonial?')) {
      return
    }

    setIsProcessing(id)
    try {
      const response = await fetch(`/api/admin/testimonials?id=${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete testimonial')
      }

      toast.success('Testimonial deleted successfully')
      fetchTestimonials()
    } catch (error) {
      console.error('Error deleting testimonial:', error)
      toast.error('Failed to delete testimonial')
    } finally {
      setIsProcessing(null)
    }
  }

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
                            disabled={isProcessing === testimonial.id}
                            title="Approuver"
                          >
                            {isProcessing === testimonial.id ? (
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
                              disabled={isProcessing === testimonial.id}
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
                              disabled={isProcessing === testimonial.id}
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
                          disabled={isProcessing === testimonial.id}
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
