'use client'

import { useState, useEffect } from 'react'
import { ReservationTimeline } from '@/components/reservation/reservation-timeline'
import { Loader2 } from 'lucide-react'

export default function ReservationsPage() {
  const [userBalance, setUserBalance] = useState(0)
  const [isMember, setIsMember] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchUserInfo()
  }, [])

  const fetchUserInfo = async () => {
    try {
      const response = await fetch('/api/user/balance')

      if (!response.ok) {
        throw new Error('Failed to fetch user info')
      }

      const data = await response.json()
      setUserBalance(data.balance || 0)

      // Get membership status from session
      const sessionResponse = await fetch('/api/auth/session')
      if (sessionResponse.ok) {
        const sessionData = await sessionResponse.json()
        setIsMember(sessionData.user?.isMember || false)
      }
    } catch (error) {
      console.error('Error fetching user info:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Réserver un Terrain</h1>
        <p className="text-muted-foreground">Sélectionnez un créneau horaire disponible</p>
      </div>
      <ReservationTimeline
        isMember={isMember}
        userBalance={userBalance}
        onReservationCreated={fetchUserInfo}
      />
    </div>
  )
}
