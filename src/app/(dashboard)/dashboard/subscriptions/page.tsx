'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { CreditCard, CheckCircle, Loader2, Crown, Sparkles, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { api } from '@/lib/api'

interface SubscriptionPlan {
  id: string
  name: string
  description: string | null
  price: number
  duration: number
  features: string[]
  courtDiscount: number | null
  equipmentDiscount: number | null
  maxReservations: number | null
}

interface UserSubscription {
  id: string
  startDate: string
  endDate: string
  isActive: boolean
  autoRenew: boolean
  reservationsUsed: number
  plan: SubscriptionPlan
}

interface UserBalanceResponse {
  balance: number
}

interface MySubscriptionResponse {
  subscription: UserSubscription | null
}

// Query keys factory
const subscriptionKeys = {
  all: ['subscriptions'] as const,
  plans: () => [...subscriptionKeys.all, 'plans'] as const,
  my: () => [...subscriptionKeys.all, 'my'] as const,
}

const balanceKeys = {
  all: ['balance'] as const,
}

// API functions
async function fetchSubscriptionPlans(): Promise<SubscriptionPlan[]> {
  return api.get<SubscriptionPlan[]>('/api/subscriptions/plans')
}

async function fetchMySubscription(): Promise<MySubscriptionResponse> {
  return api.get<MySubscriptionResponse>('/api/subscriptions/my')
}

async function fetchUserBalance(): Promise<UserBalanceResponse> {
  return api.get<UserBalanceResponse>('/api/user/balance')
}

async function subscribeToPlan(planId: string) {
  return api.post('/api/subscriptions/subscribe', { planId })
}

async function cancelSubscription() {
  return api.delete('/api/subscriptions/my')
}

async function updateSubscriptionAutoRenew(autoRenew: boolean) {
  return api.put('/api/subscriptions/my', { autoRenew })
}

export default function UserSubscriptionsPage() {
  const queryClient = useQueryClient()

  // Fetch all data with React Query
  const { data: plans = [], isLoading: isLoadingPlans } = useQuery({
    queryKey: subscriptionKeys.plans(),
    queryFn: fetchSubscriptionPlans,
  })

  const { data: subscriptionData, isLoading: isLoadingSubscription } = useQuery({
    queryKey: subscriptionKeys.my(),
    queryFn: fetchMySubscription,
  })

  const { data: balanceData, isLoading: isLoadingBalance } = useQuery({
    queryKey: balanceKeys.all,
    queryFn: fetchUserBalance,
  })

  const userSubscription = subscriptionData?.subscription ?? null
  const userBalance = balanceData?.balance ?? 0
  const isLoading = isLoadingPlans || isLoadingSubscription || isLoadingBalance

  // Subscribe mutation
  const subscribeMutation = useMutation({
    mutationFn: subscribeToPlan,
    onSuccess: () => {
      toast.success('Subscription activated successfully!')
      queryClient.invalidateQueries({ queryKey: subscriptionKeys.all })
      queryClient.invalidateQueries({ queryKey: balanceKeys.all })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to subscribe')
    },
  })

  // Cancel subscription mutation
  const cancelMutation = useMutation({
    mutationFn: cancelSubscription,
    onSuccess: () => {
      toast.success('Subscription cancelled successfully')
      queryClient.invalidateQueries({ queryKey: subscriptionKeys.all })
      queryClient.invalidateQueries({ queryKey: balanceKeys.all })
    },
    onError: () => {
      toast.error('Failed to cancel subscription')
    },
  })

  // Toggle auto-renew mutation
  const autoRenewMutation = useMutation({
    mutationFn: (autoRenew: boolean) => updateSubscriptionAutoRenew(autoRenew),
    onSuccess: () => {
      toast.success('Auto-renew updated successfully')
      queryClient.invalidateQueries({ queryKey: subscriptionKeys.my() })
    },
    onError: () => {
      toast.error('Failed to update auto-renew')
    },
  })

  const handleSubscribe = (planId: string) => {
    subscribeMutation.mutate(planId)
  }

  const handleCancelSubscription = () => {
    if (!confirm('Are you sure you want to cancel your subscription?')) return
    cancelMutation.mutate()
  }

  const handleToggleAutoRenew = () => {
    if (!userSubscription) return
    autoRenewMutation.mutate(!userSubscription.autoRenew)
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-TN', {
      style: 'currency',
      currency: 'MAD',
    }).format(price)
  }

  const getPlanIcon = (index: number) => {
    if (index === 0) return <Star className="h-8 w-8" />
    if (index === 1) return <Sparkles className="h-8 w-8" />
    return <Crown className="h-8 w-8" />
  }

  const getPlanGradient = (index: number) => {
    const gradients = [
      'from-gray-500 to-gray-600',
      'from-blue-500 to-blue-600',
      'from-yellow-500 to-yellow-600',
    ]
    return gradients[index % gradients.length]
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Abonnements</h1>
        <p className="text-muted-foreground">Choisissez le plan qui vous convient</p>
      </div>
      {userSubscription && (
        <Card className="bg-linear-to-r from-primary/10 to-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              Votre Abonnement Actif
            </CardTitle>
            <CardDescription>
              Vous êtes abonné au plan <strong>{userSubscription.plan.name}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">Date de début</p>
                <p className="font-medium">
                  {new Date(userSubscription.startDate).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Date de fin</p>
                <p className="font-medium">
                  {new Date(userSubscription.endDate).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Réservations utilisées</p>
                <p className="font-medium">
                  {userSubscription.reservationsUsed}
                  {userSubscription.plan.maxReservations && ` / ${userSubscription.plan.maxReservations}`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-4 border-t">
              <Button
                variant="outline"
                onClick={handleToggleAutoRenew}
                disabled={autoRenewMutation.isPending}
              >
                {autoRenewMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Mise à jour...
                  </>
                ) : (
                  `${userSubscription.autoRenew ? 'Désactiver' : 'Activer'} le renouvellement automatique`
                )}
              </Button>
              <Button
                variant="destructive"
                onClick={handleCancelSubscription}
                disabled={cancelMutation.isPending}
              >
                {cancelMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Annulation...
                  </>
                ) : (
                  'Annuler l\'abonnement'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <CardTitle>Votre Solde</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{formatPrice(userBalance)}</p>
          <p className="text-sm text-muted-foreground mt-1">
            Solde disponible pour les abonnements
          </p>
        </CardContent>
      </Card>
      <div>
        <h2 className="text-xl font-semibold mb-4">Plans Disponibles</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan, index) => {
            const isCurrentPlan = userSubscription?.plan.id === plan.id
            const canAfford = userBalance >= plan.price

            return (
              <Card
                key={plan.id}
                className={cn('relative pt-0 transition-all hover:shadow-lg',
                  isCurrentPlan ? 'ring-2 ring-primary' : '')
                }
              >
                {isCurrentPlan && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-primary-foreground text-xs px-3 py-1 rounded-full font-medium">
                      Plan Actuel
                    </span>
                  </div>
                )}

                <CardHeader className={`bg-linear-to-br p-3 ${getPlanGradient(index)} text-white rounded-t-lg`}>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white flex items-center gap-2">
                      {getPlanIcon(index)}
                      {plan.name}
                    </CardTitle>
                  </div>
                  {plan.description && (
                    <CardDescription className="text-white/80">
                      {plan.description}
                    </CardDescription>
                  )}
                </CardHeader>

                <CardContent className="pt-6 space-y-4">
                  <div>
                    <div className="text-4xl font-bold">
                      {formatPrice(plan.price)}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      / {plan.duration} jours
                    </p>
                  </div>

                  {plan.features.length > 0 && (
                    <ul className="space-y-2">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {(plan.courtDiscount || plan.equipmentDiscount || plan.maxReservations) && (
                    <div className="rounded-lg bg-secondary/50 p-3 space-y-2 text-sm">
                      {plan.courtDiscount !== null && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Réduction terrains</span>
                          <span className="font-medium text-green-600">-{plan.courtDiscount}%</span>
                        </div>
                      )}
                      {plan.equipmentDiscount !== null && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Réduction équipement</span>
                          <span className="font-medium text-green-600">-{plan.equipmentDiscount}%</span>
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

                  <Button
                    className="w-full"
                    onClick={() => handleSubscribe(plan.id)}
                    disabled={isCurrentPlan || subscribeMutation.isPending || !canAfford}
                  >
                    {isCurrentPlan ? (
                      'Actif'
                    ) : !canAfford ? (
                      'Solde insuffisant'
                    ) : subscribeMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Souscription...
                      </>
                    ) : (
                      'S\'abonner'
                    )}
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
      {plans.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <CreditCard className="h-12 w-12 mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Aucun plan d&apos;abonnement disponible</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
