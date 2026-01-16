'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { Star, Send, Loader2, MessageSquare, AlertCircle, Clock, CheckCircle2, History } from 'lucide-react'
import { api } from '@/lib/api'

interface Feedback {
  id: string
  type: string
  subject: string | null
  content: string
  status: string
  priority: string
  adminResponse: string | null
  createdAt: string
}

interface TestimonialData {
  name: string
  email?: string
  role?: string
  content: string
  rating: number
}

interface FeedbackData {
  type: string
  subject: string
  content: string
  priority: string
}

// Query keys factory
const feedbackKeys = {
  all: ['feedback'] as const,
  lists: () => [...feedbackKeys.all, 'list'] as const,
}

const testimonialKeys = {
  all: ['testimonials'] as const,
}

// API functions
async function fetchFeedbacks(): Promise<Feedback[]> {
  return api.get<Feedback[]>('/api/feedback')
}

async function submitTestimonial(data: TestimonialData): Promise<void> {
  return api.post('/api/testimonials', data)
}

async function submitFeedback(data: FeedbackData): Promise<void> {
  return api.post('/api/feedback', data)
}

export default function FeedbackPage() {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'testimonial' | 'feedback' | 'history'>('testimonial')

  // Testimonial form
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('')
  const [content, setContent] = useState('')
  const [rating, setRating] = useState(5)
  const [hoveredRating, setHoveredRating] = useState(0)

  // Feedback form
  const [feedbackType, setFeedbackType] = useState('GENERAL')
  const [feedbackSubject, setFeedbackSubject] = useState('')
  const [feedbackContent, setFeedbackContent] = useState('')
  const [feedbackPriority, setFeedbackPriority] = useState('MEDIUM')

  // Fetch feedbacks with React Query (only when history tab is active)
  const { data: pastFeedbacks = [], isLoading: isLoadingFeedbacks } = useQuery({
    queryKey: feedbackKeys.lists(),
    queryFn: fetchFeedbacks,
    enabled: activeTab === 'history',
  })

  // Submit testimonial mutation
  const testimonialMutation = useMutation({
    mutationFn: submitTestimonial,
    onSuccess: () => {
      toast.success('Merci pour votre témoignage ! Il sera visible après approbation.')
      // Reset form
      setName('')
      setEmail('')
      setRole('')
      setContent('')
      setRating(5)
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de la soumission')
    },
  })

  // Submit feedback mutation
  const feedbackMutation = useMutation({
    mutationFn: submitFeedback,
    onSuccess: () => {
      toast.success('Merci pour votre feedback ! Nous vous répondrons bientôt.')
      // Reset form
      setFeedbackType('GENERAL')
      setFeedbackSubject('')
      setFeedbackContent('')
      setFeedbackPriority('MEDIUM')
      // Invalidate feedbacks query to refresh history
      queryClient.invalidateQueries({ queryKey: feedbackKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de la soumission')
    },
  })

  const handleTestimonialSubmit = () => {
    if (!name || !content) {
      toast.error('Veuillez remplir tous les champs obligatoires')
      return
    }

    if (content.length < 10) {
      toast.error('Votre témoignage doit contenir au moins 10 caractères')
      return
    }

    if (content.length > 1000) {
      toast.error('Votre témoignage ne peut pas dépasser 1000 caractères')
      return
    }

    testimonialMutation.mutate({
      name,
      email: email || undefined,
      role: role || undefined,
      content,
      rating,
    })
  }

  const handleFeedbackSubmit = () => {
    if (!feedbackSubject || !feedbackContent) {
      toast.error('Veuillez remplir tous les champs obligatoires')
      return
    }

    if (feedbackContent.length < 10) {
      toast.error('Votre message doit contenir au moins 10 caractères')
      return
    }

    if (feedbackContent.length > 2000) {
      toast.error('Votre message ne peut pas dépasser 2000 caractères')
      return
    }

    feedbackMutation.mutate({
      type: feedbackType,
      subject: feedbackSubject,
      content: feedbackContent,
      priority: feedbackPriority,
    })
  }

  const getFeedbackTypeIcon = (type: string) => {
    const icons = {
      GENERAL: <MessageSquare className="h-4 w-4" />,
      BUG_REPORT: <AlertCircle className="h-4 w-4 text-red-600" />,
      FEATURE_REQUEST: <Clock className="h-4 w-4 text-blue-600" />,
      COMPLAINT: <AlertCircle className="h-4 w-4 text-orange-600" />,
      COMPLIMENT: <CheckCircle2 className="h-4 w-4 text-green-600" />,
    }
    return icons[type as keyof typeof icons] || icons.GENERAL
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

  const isSubmitting = testimonialMutation.isPending || feedbackMutation.isPending

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Feedback</h1>
        <p className="text-muted-foreground">Partagez votre expérience et vos idées avec nous</p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="testimonial">
            <Star className="h-4 w-4 mr-2" />
            Témoignage
          </TabsTrigger>
          <TabsTrigger value="feedback">
            <MessageSquare className="h-4 w-4 mr-2" />
            Feedback
          </TabsTrigger>
          <TabsTrigger value="history">
            <History className="h-4 w-4 mr-2" />
            Historique
          </TabsTrigger>
        </TabsList>

        {/* Testimonial Tab */}
        <TabsContent value="testimonial">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5 text-primary" />
                Soumettre un Témoignage
              </CardTitle>
              <CardDescription>
                Partagez votre expérience avec notre club. Votre avis sera visible après approbation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Rating */}
              <div className="space-y-2">
                <Label>Note</Label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className="transition-transform hover:scale-110 focus:outline-none"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                    >
                      <Star
                        className={`h-8 w-8 ${
                          star <= (hoveredRating || rating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name">Nom *</Label>
                <Input
                  id="name"
                  placeholder="Votre nom"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">Email (optionnel)</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="votre@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              {/* Role */}
              <div className="space-y-2">
                <Label htmlFor="role">Rôle (optionnel)</Label>
                <Input
                  id="role"
                  placeholder="Ex: Membre depuis 2023"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  maxLength={50}
                />
              </div>

              {/* Content */}
              <div className="space-y-2">
                <Label htmlFor="content">Votre Témoignage *</Label>
                <Textarea
                  id="content"
                  placeholder="Partagez votre expérience..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={6}
                  maxLength={1000}
                />
                <div className="text-right text-xs text-muted-foreground">
                  {content.length} / 1000 caractères
                </div>
              </div>

              {/* Submit Button */}
              <Button
                onClick={handleTestimonialSubmit}
                disabled={isSubmitting || !name || !content}
                className="w-full"
                size="lg"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Soumission en cours...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Soumettre le Témoignage
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Feedback Tab */}
        <TabsContent value="feedback">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                Soumettre un Feedback
              </CardTitle>
              <CardDescription>
                Signalez un bug, suggérez une amélioration ou partagez votre opinion.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Feedback Type */}
              <div className="space-y-2">
                <Label htmlFor="feedbackType">Type de Feedback</Label>
                <Select value={feedbackType} onValueChange={setFeedbackType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GENERAL">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4" />
                        Général
                      </div>
                    </SelectItem>
                    <SelectItem value="BUG_REPORT">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 text-red-600" />
                        Rapport de Bug
                      </div>
                    </SelectItem>
                    <SelectItem value="FEATURE_REQUEST">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-blue-600" />
                        Demande de Fonctionnalité
                      </div>
                    </SelectItem>
                    <SelectItem value="COMPLAINT">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 text-orange-600" />
                        Plainte
                      </div>
                    </SelectItem>
                    <SelectItem value="COMPLIMENT">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        Compliment
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Priority */}
              <div className="space-y-2">
                <Label htmlFor="priority">Priorité</Label>
                <Select value={feedbackPriority} onValueChange={setFeedbackPriority}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">Faible</SelectItem>
                    <SelectItem value="MEDIUM">Moyenne</SelectItem>
                    <SelectItem value="HIGH">Haute</SelectItem>
                    <SelectItem value="URGENT">Urgente</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Subject */}
              <div className="space-y-2">
                <Label htmlFor="subject">Sujet *</Label>
                <Input
                  id="subject"
                  placeholder="Résumé de votre feedback..."
                  value={feedbackSubject}
                  onChange={(e) => setFeedbackSubject(e.target.value)}
                  maxLength={200}
                />
              </div>

              {/* Content */}
              <div className="space-y-2">
                <Label htmlFor="feedbackContent">Message *</Label>
                <Textarea
                  id="feedbackContent"
                  placeholder="Décrivez votre feedback en détail..."
                  value={feedbackContent}
                  onChange={(e) => setFeedbackContent(e.target.value)}
                  rows={8}
                  maxLength={2000}
                />
                <div className="text-right text-xs text-muted-foreground">
                  {feedbackContent.length} / 2000 caractères
                </div>
              </div>

              {/* Submit Button */}
              <Button
                onClick={handleFeedbackSubmit}
                disabled={isSubmitting || !feedbackSubject || !feedbackContent}
                className="w-full"
                size="lg"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Soumission en cours...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Envoyer le Feedback
                  </>
                )}
              </Button>

              {/* Info */}
              <div className="rounded-lg bg-secondary/50 p-4 text-sm text-muted-foreground">
                <p>
                  Votre feedback sera examiné par notre équipe. Nous vous répondrons dès que possible.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5 text-primary" />
                Historique des Feedbacks
              </CardTitle>
              <CardDescription>
                Consultez vos feedbacks précédents et nos réponses
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingFeedbacks ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : pastFeedbacks.length === 0 ? (
                <div className="text-center py-8">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">Aucun feedback envoyé pour le moment</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pastFeedbacks.map((feedback) => (
                    <div key={feedback.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          {getFeedbackTypeIcon(feedback.type)}
                          <span className="font-medium">{feedback.subject}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(feedback.status)}
                        </div>
                      </div>

                      <p className="text-sm bg-secondary/50 p-3 rounded-lg">
                        {feedback.content}
                      </p>

                      {feedback.adminResponse && (
                        <div className="rounded-lg bg-blue-50 p-3 border border-blue-200">
                          <p className="text-sm font-medium text-blue-900 mb-1">
                            Réponse de l'admin:
                          </p>
                          <p className="text-sm text-blue-800">{feedback.adminResponse}</p>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>
                          Envoyé le {new Date(feedback.createdAt).toLocaleDateString('fr-FR')}
                        </span>
                        <span className="capitalize">{feedback.type.toLowerCase()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
