'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { CreditCard, Plus, Pencil, Trash2, Users, Loader2, CheckCircle, XCircle } from 'lucide-react'

interface FeatureInput {
  value: string
  id: string
}

interface SubscriptionPlan {
  id: string
  name: string
  description: string | null
  price: number
  duration: number
  isActive: boolean
  features: string[]
  courtDiscount: number | null
  equipmentDiscount: number | null
  maxReservations: number | null
  displayOrder: number
  _count: { userSubscriptions: number }
}

interface UserSubscription {
  id: string
  startDate: string
  endDate: string
  isActive: boolean
  autoRenew: boolean
  reservationsUsed: number
  user: {
    id: string
    name: string
    email: string
  }
  plan: {
    name: string
    price: number
  }
}

export default function AdminSubscriptionsPage() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [userSubscriptions, setUserSubscriptions] = useState<UserSubscription[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null)
  const [features, setFeatures] = useState<FeatureInput[]>([])
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    duration: '30',
    isActive: true,
    courtDiscount: '',
    equipmentDiscount: '',
    maxReservations: '',
    displayOrder: 0,
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [plansRes, subsRes] = await Promise.all([
        fetch('/api/admin/subscriptions/plans'),
        fetch('/api/admin/subscriptions/user-subs'),
      ])

      const plansData = await plansRes.json()
      // Note: user subs endpoint doesn't exist yet, we'll need to create it
      // For now, just load plans
      setPlans(plansData)
    } catch (error) {
      toast.error('Failed to load subscription data')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = () => {
    setEditingPlan(null)
    setFeatures([])
    setFormData({
      name: '',
      description: '',
      price: '',
      duration: '30',
      isActive: true,
      courtDiscount: '',
      equipmentDiscount: '',
      maxReservations: '',
      displayOrder: plans.length > 0 ? Math.max(...plans.map(p => p.displayOrder)) + 1 : 0,
    })
    setIsDialogOpen(true)
  }

  const handleEdit = (plan: SubscriptionPlan) => {
    setEditingPlan(plan)
    setFeatures(plan.features.map((f, i) => ({ value: f, id: `${i}` })))
    setFormData({
      name: plan.name,
      description: plan.description || '',
      price: plan.price.toString(),
      duration: plan.duration.toString(),
      isActive: plan.isActive,
      courtDiscount: plan.courtDiscount?.toString() || '',
      equipmentDiscount: plan.equipmentDiscount?.toString() || '',
      maxReservations: plan.maxReservations?.toString() || '',
      displayOrder: plan.displayOrder,
    })
    setIsDialogOpen(true)
  }

  const addFeature = () => {
    setFeatures([...features, { value: '', id: Date.now().toString() }])
  }

  const removeFeature = (id: string) => {
    setFeatures(features.filter(f => f.id !== id))
  }

  const updateFeature = (id: string, value: string) => {
    setFeatures(features.map(f => f.id === id ? { ...f, value } : f))
  }

  const handleSave = async () => {
    if (!formData.name || !formData.price) {
      toast.error('Please fill in all required fields')
      return
    }

    setIsSaving(true)
    try {
      const payload = {
        name: formData.name,
        description: formData.description || undefined,
        price: parseFloat(formData.price),
        duration: parseInt(formData.duration),
        isActive: formData.isActive,
        features: features.filter(f => f.value.trim()).map(f => f.value),
        courtDiscount: formData.courtDiscount ? parseFloat(formData.courtDiscount) : null,
        equipmentDiscount: formData.equipmentDiscount ? parseFloat(formData.equipmentDiscount) : null,
        maxReservations: formData.maxReservations ? parseInt(formData.maxReservations) : null,
        displayOrder: formData.displayOrder,
      }

      const url = editingPlan
        ? `/api/admin/subscriptions/plans/${editingPlan.id}`
        : '/api/admin/subscriptions/plans'

      const method = editingPlan ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to save subscription plan')
      }

      toast.success(editingPlan ? 'Plan updated successfully' : 'Plan created successfully')
      setIsDialogOpen(false)
      fetchData()
    } catch (error: unknown) {

      toast.error((error as Error).message || 'Failed to save subscription plan')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/subscriptions/plans/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete plan')
      }

      toast.success('Plan deleted successfully')
      fetchData()
    } catch (error: unknown) {
      toast.error((error instanceof Error ? error.message : 'Failed to delete plan') || 'Failed to delete plan')
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-TN', {
      style: 'currency',
      currency: 'MAD',
    }).format(price)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Abonnements</h1>
          <p className="text-muted-foreground">Gérez les plans d&apos;abonnement mensuels</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Nouveau Plan
        </Button>
      </div>

      <Tabs defaultValue="plans" className="space-y-4">
        <TabsList>
          <TabsTrigger value="plans">Plans d&apos;Abonnement</TabsTrigger>
          <TabsTrigger value="subscribers">
            Abonnés <Users className="ml-2 h-4 w-4" />
          </TabsTrigger>
        </TabsList>

        <TabsContent value="plans" className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : plans.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <CreditCard className="h-12 w-12 mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">Aucun plan d&apos;abonnement configuré</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Créez votre premier plan d&apos;abonnement
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {plans.map((plan) => (
                <Card
                  key={plan.id}
                  className={`relative transition-all ${
                    !plan.isActive ? 'opacity-60' : ''
                  }`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-xl">{plan.name}</CardTitle>
                        <CardDescription>{plan.description}</CardDescription>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(plan)}
                        >
                          <Pencil className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete ${plan.name}?`)) {
                              handleDelete(plan.id)
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="text-3xl font-bold">
                        {formatPrice(plan.price)}
                        <span className="text-sm font-normal text-muted-foreground">
                          /{plan.duration} jours
                        </span>
                      </div>
                    </div>

                    {plan.features.length > 0 && (
                      <ul className="space-y-2">
                        {plan.features.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {(plan.courtDiscount || plan.equipmentDiscount || plan.maxReservations) && (
                      <div className="rounded-lg bg-secondary/50 p-3 space-y-1 text-sm">
                        {plan.courtDiscount !== null && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Réduction terrains</span>
                            <span className="font-medium">-{plan.courtDiscount}%</span>
                          </div>
                        )}
                        {plan.equipmentDiscount !== null && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Réduction équipement</span>
                            <span className="font-medium">-{plan.equipmentDiscount}%</span>
                          </div>
                        )}
                        {plan.maxReservations !== null && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Max réservations</span>
                            <span className="font-medium">{plan.maxReservations}/mois</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-sm pt-2 border-t">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>{plan._count.userSubscriptions} abonné(s)</span>
                      </div>
                      <span
                        className={`rounded-full px-2 py-1 text-xs ${
                          plan.isActive
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {plan.isActive ? 'Actif' : 'Inactif'}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="subscribers">
          <Card>
            <CardHeader>
              <CardTitle>Abonnés Actifs</CardTitle>
              <CardDescription>Liste des utilisateurs avec un abonnement actif</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground text-center py-8">
                Fonctionnalité bientôt disponible
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPlan ? 'Modifier le Plan' : 'Nouveau Plan'}
            </DialogTitle>
            <DialogDescription>
              {editingPlan
                ? 'Modifiez les détails du plan d&apos;abonnement'
                : 'Créez un nouveau plan d&apos;abonnement'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom du Plan *</Label>
                <Input
                  id="name"
                  placeholder="Bronze, Silver, Gold..."
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Durée (jours) *</Label>
                <Input
                  id="duration"
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  min="1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Description du plan..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Prix (DH) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  min="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="displayOrder">Ordre d&apos;affichage</Label>
                <Input
                  id="displayOrder"
                  type="number"
                  value={formData.displayOrder}
                  onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Fonctionnalités du Plan</Label>
              <div className="space-y-2">
                {features.map((feature) => (
                  <div key={feature.id} className="flex gap-2">
                    <Input
                      placeholder="Ex: Accès illimité aux terrains"
                      value={feature.value}
                      onChange={(e) => updateFeature(feature.id, e.target.value)}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => removeFeature(feature.id)}
                    >
                      <XCircle className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={addFeature} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter une fonctionnalité
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="courtDiscount">Réduction Terrains (%)</Label>
                <Input
                  id="courtDiscount"
                  type="number"
                  value={formData.courtDiscount}
                  onChange={(e) => setFormData({ ...formData, courtDiscount: e.target.value })}
                  min="0"
                  max="100"
                  step="1"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="equipmentDiscount">Réduction Équipement (%)</Label>
                <Input
                  id="equipmentDiscount"
                  type="number"
                  value={formData.equipmentDiscount}
                  onChange={(e) => setFormData({ ...formData, equipmentDiscount: e.target.value })}
                  min="0"
                  max="100"
                  step="1"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxReservations">Max Réservations/Mois</Label>
                <Input
                  id="maxReservations"
                  type="number"
                  value={formData.maxReservations}
                  onChange={(e) => setFormData({ ...formData, maxReservations: e.target.value })}
                  min="1"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="isActive" className="cursor-pointer">
                Plan actif
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                'Enregistrer'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
