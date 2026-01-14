'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { CreditCard, CheckCircle, Loader2, Crown, Sparkles, Star } from 'lucide-react'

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

export default function UserSubscriptionsPage() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [userSubscription, setUserSubscription] = useState<UserSubscription | null>(null)
  const [userBalance, setUserBalance] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubscribing, setIsSubscribing] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [plansRes, subRes, balanceRes] = await Promise.all([
        fetch('/api/subscriptions/plans'),
        fetch('/api/subscriptions/my'),
        fetch('/api/user/balance'),
      ])

      const plansData = await plansRes.json()
      const subData = await subRes.json()
      const balanceData = await balanceRes.json()

      setPlans(plansData)
      setUserSubscription(subData.subscription)
      setUserBalance(balanceData.balance || 0)
    } catch (error) {
      toast.error('Failed to load subscription data')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubscribe = async (planId: string) => {
    setIsSubscribing(true)
    try {
      const response = await fetch('/api/subscriptions/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to subscribe')
      }

      toast.success('Subscription activated successfully!')
      fetchData()
    } catch (error: any) {
      toast.error(error.message || 'Failed to subscribe')
    } finally {
      setIsSubscribing(false)
    }
  }

  const handleCancelSubscription = async () => {
    if (!confirm('Are you sure you want to cancel your subscription?')) return

    setIsCancelling(true)
    try {
      const response = await fetch('/api/subscriptions/my', {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to cancel subscription')
      }

      toast.success('Subscription cancelled successfully')
      fetchData()
    } catch (error) {
      toast.error('Failed to cancel subscription')
    } finally {
      setIsCancelling(false)
    }
  }

  const handleToggleAutoRenew = async () => {
    if (!userSubscription) return

    try {
      const response = await fetch('/api/subscriptions/my', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autoRenew: !userSubscription.autoRenew }),
      })

      if (!response.ok) {
        throw new Error('Failed to update subscription')
      }

      toast.success('Auto-renew updated successfully')
      fetchData()
    } catch (error) {
      toast.error('Failed to update auto-renew')
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-TN', {
      style: 'currency',
      currency: 'TND',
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

      {/* Current Subscription */}
      {userSubscription && (
        <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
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
              >
                {userSubscription.autoRenew ? 'Désactiver' : 'Activer'} le renouvellement automatique
              </Button>
              <Button
                variant="destructive"
                onClick={handleCancelSubscription}
                disabled={isCancelling}
              >
                {isCancelling ? (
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

      {/* User Balance */}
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

      {/* Available Plans */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Plans Disponibles</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan, index) => {
            const isCurrentPlan = userSubscription?.plan.id === plan.id
            const canAfford = userBalance >= plan.price

            return (
              <Card
                key={plan.id}
                className={`relative transition-all hover:shadow-lg ${
                  isCurrentPlan ? 'ring-2 ring-primary' : ''
                }`}
              >
                {isCurrentPlan && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-primary-foreground text-xs px-3 py-1 rounded-full font-medium">
                      Plan Actuel
                    </span>
                  </div>
                )}

                <CardHeader className={`bg-gradient-to-br ${getPlanGradient(index)} text-white rounded-t-lg`}>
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
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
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
                    disabled={isCurrentPlan || isSubscribing || !canAfford}
                  >
                    {isCurrentPlan ? (
                      'Actif'
                    ) : !canAfford ? (
                      'Solde insuffisant'
                    ) : isSubscribing ? (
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
