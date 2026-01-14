'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { MessageSquare, Trash2, Reply, Loader2, AlertCircle, CheckCircle2, Clock } from 'lucide-react'

interface Feedback {
  id: string
  type: string
  subject: string | null
  content: string
  status: string
  priority: string
  adminResponse: string | null
  createdAt: string
  user: {
    id: string
    name: string
    email: string
    isMember: boolean
  }
}

export default function AdminFeedbacksPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null)
  const [responseText, setResponseText] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [priorityFilter, setPriorityFilter] = useState<string>('all')

  useEffect(() => {
    fetchFeedbacks()
  }, [statusFilter, typeFilter, priorityFilter])

  const fetchFeedbacks = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (statusFilter !== 'all') params.append('status', statusFilter)
      if (typeFilter !== 'all') params.append('type', typeFilter)
      if (priorityFilter !== 'all') params.append('priority', priorityFilter)

      const response = await fetch(`/api/admin/feedback?${params.toString()}`)
      const data = await response.json()
      setFeedbacks(data)
    } catch (error) {
      toast.error('Failed to load feedbacks')
    } finally {
      setIsLoading(false)
    }
  }

  const handleView = (feedback: Feedback) => {
    setSelectedFeedback(feedback)
    setResponseText(feedback.adminResponse || '')
    setIsDialogOpen(true)
  }

  const handleRespond = async () => {
    if (!selectedFeedback) return

    setIsSaving(true)
    try {
      const response = await fetch(`/api/admin/feedback`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedFeedback.id,
          adminResponse: responseText,
          status: 'IN_PROGRESS',
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update feedback')
      }

      toast.success('Response saved successfully')
      setIsDialogOpen(false)
      fetchFeedbacks()
    } catch (error) {
      toast.error('Failed to save response')
    } finally {
      setIsSaving(false)
    }
  }

  const handleStatusChange = async (feedback: Feedback, newStatus: string) => {
    try {
      const response = await fetch(`/api/admin/feedback`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: feedback.id,
          status: newStatus,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update status')
      }

      toast.success('Status updated successfully')
      fetchFeedbacks()
    } catch (error) {
      toast.error('Failed to update status')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this feedback?')) return

    try {
      const response = await fetch(`/api/admin/feedback?id=${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete feedback')
      }

      toast.success('Feedback deleted successfully')
      fetchFeedbacks()
    } catch (error) {
      toast.error('Failed to delete feedback')
    }
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-700',
      IN_PROGRESS: 'bg-blue-100 text-blue-700',
      RESOLVED: 'bg-green-100 text-green-700',
      CLOSED: 'bg-gray-100 text-gray-700',
    }
    const labels = {
      PENDING: 'En attente',
      IN_PROGRESS: 'En cours',
      RESOLVED: 'Résolu',
      CLOSED: 'Fermé',
    }
    return (
      <span className={`rounded-full px-2 py-1 text-xs ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    )
  }

  const getPriorityBadge = (priority: string) => {
    const styles = {
      LOW: 'bg-gray-100 text-gray-700',
      MEDIUM: 'bg-orange-100 text-orange-700',
      HIGH: 'bg-red-100 text-red-700',
      URGENT: 'bg-red-200 text-red-800',
    }
    const labels = {
      LOW: 'Bas',
      MEDIUM: 'Moyen',
      HIGH: 'Haut',
      URGENT: 'Urgent',
    }
    return (
      <span className={`rounded-full px-2 py-1 text-xs ${styles[priority as keyof typeof styles]}`}>
        {labels[priority as keyof typeof labels]}
      </span>
    )
  }

  const getTypeIcon = (type: string) => {
    const icons = {
      GENERAL: <MessageSquare className="h-4 w-4" />,
      BUG_REPORT: <AlertCircle className="h-4 w-4 text-red-600" />,
      FEATURE_REQUEST: <Clock className="h-4 w-4 text-blue-600" />,
      COMPLAINT: <AlertCircle className="h-4 w-4 text-orange-600" />,
      COMPLIMENT: <CheckCircle2 className="h-4 w-4 text-green-600" />,
    }
    return icons[type as keyof typeof icons] || icons.GENERAL
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Feedbacks Utilisateurs</h1>
          <p className="text-muted-foreground">Gérez et répondez aux feedbacks des utilisateurs</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            Filtres
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Statut</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous</SelectItem>
                  <SelectItem value="PENDING">En attente</SelectItem>
                  <SelectItem value="IN_PROGRESS">En cours</SelectItem>
                  <SelectItem value="RESOLVED">Résolu</SelectItem>
                  <SelectItem value="CLOSED">Fermé</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Type</label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous</SelectItem>
                  <SelectItem value="GENERAL">Général</SelectItem>
                  <SelectItem value="BUG_REPORT">Bug</SelectItem>
                  <SelectItem value="FEATURE_REQUEST">Feature</SelectItem>
                  <SelectItem value="COMPLAINT">Plainte</SelectItem>
                  <SelectItem value="COMPLIMENT">Compliment</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Priorité</label>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes</SelectItem>
                  <SelectItem value="LOW">Bas</SelectItem>
                  <SelectItem value="MEDIUM">Moyen</SelectItem>
                  <SelectItem value="HIGH">Haut</SelectItem>
                  <SelectItem value="URGENT">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Liste des Feedbacks</CardTitle>
          <CardDescription>
            {feedbacks.length} feedback(s) trouvé(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : feedbacks.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Aucun feedback trouvé
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Sujet</TableHead>
                  <TableHead>Utilisateur</TableHead>
                  <TableHead>Priorité</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {feedbacks.map((feedback) => (
                  <TableRow key={feedback.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getTypeIcon(feedback.type)}
                        <span className="text-sm">{feedback.type}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{feedback.subject || 'Sans sujet'}</p>
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {feedback.content}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{feedback.user.name}</p>
                        <p className="text-sm text-muted-foreground">{feedback.user.email}</p>
                        {feedback.user.isMember && (
                          <span className="text-xs rounded-full bg-primary/10 px-2 py-0.5 text-primary">
                            Membre
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getPriorityBadge(feedback.priority)}</TableCell>
                    <TableCell>
                      <Select
                        value={feedback.status}
                        onValueChange={(value) => handleStatusChange(feedback, value)}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PENDING">En attente</SelectItem>
                          <SelectItem value="IN_PROGRESS">En cours</SelectItem>
                          <SelectItem value="RESOLVED">Résolu</SelectItem>
                          <SelectItem value="CLOSED">Fermé</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(feedback.createdAt).toLocaleDateString('fr-FR')}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleView(feedback)}
                        >
                          <Reply className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(feedback.id)}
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

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Détails du Feedback</DialogTitle>
            <DialogDescription>Afficher et répondre au feedback</DialogDescription>
          </DialogHeader>

          {selectedFeedback && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Type:</span>{' '}
                  <span className="flex items-center gap-1 inline-flex">
                    {getTypeIcon(selectedFeedback.type)}
                    {selectedFeedback.type}
                  </span>
                </div>
                <div>
                  <span className="font-medium">Priorité:</span>{' '}
                  {getPriorityBadge(selectedFeedback.priority)}
                </div>
                <div className="col-span-2">
                  <span className="font-medium">Statut:</span>{' '}
                  {getStatusBadge(selectedFeedback.status)}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-1">Sujet</h4>
                <p className="text-sm">{selectedFeedback.subject || 'Sans sujet'}</p>
              </div>

              <div>
                <h4 className="font-medium mb-1">Message</h4>
                <p className="text-sm bg-secondary/50 p-3 rounded-lg">
                  {selectedFeedback.content}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                <div>
                  <span className="font-medium">Utilisateur:</span>{' '}
                  {selectedFeedback.user.name}
                </div>
                <div>
                  <span className="font-medium">Email:</span>{' '}
                  {selectedFeedback.user.email}
                </div>
                <div className="col-span-2">
                  <span className="font-medium">Date:</span>{' '}
                  {new Date(selectedFeedback.createdAt).toLocaleString('fr-FR')}
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="response" className="font-medium">
                  Réponse de l&apos;admin
                </label>
                <Textarea
                  id="response"
                  placeholder="Votre réponse..."
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  rows={4}
                />
              </div>

              {selectedFeedback.adminResponse && (
                <div className="rounded-lg bg-blue-50 p-3 border border-blue-200">
                  <p className="text-sm font-medium text-blue-900 mb-1">
                    Réponse précédente:
                  </p>
                  <p className="text-sm text-blue-800">{selectedFeedback.adminResponse}</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Fermer
            </Button>
            <Button onClick={handleRespond} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                <>
                  <Reply className="mr-2 h-4 w-4" />
                  Envoyer la Réponse
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
