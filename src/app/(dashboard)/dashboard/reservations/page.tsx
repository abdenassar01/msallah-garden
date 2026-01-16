'use client'

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ReservationTimeline } from '@/components/reservation/reservation-timeline'
import { Loader2 } from 'lucide-react'
import { api } from '@/lib/api'

interface BalanceResponse {
  balance: number
}

interface SessionResponse {
  user?: {
    isMember?: boolean
  }
}

// Query keys factory
const balanceKeys = {
  all: ['balance'] as const,
}

const sessionKeys = {
  all: ['session'] as const,
}

// API functions
async function fetchUserBalance(): Promise<BalanceResponse> {
  return api.get<BalanceResponse>('/api/user/balance')
}

async function fetchSession(): Promise<SessionResponse> {
  return api.get<SessionResponse>('/api/auth/session')
}

export default function ReservationsPage() {
  const queryClient = useQueryClient()

  // Fetch user balance
  const { data: balanceData, isLoading: isLoadingBalance } = useQuery({
    queryKey: balanceKeys.all,
    queryFn: fetchUserBalance,
  })

  // Fetch session for membership status
  const { data: sessionData, isLoading: isLoadingSession } = useQuery({
    queryKey: sessionKeys.all,
    queryFn: fetchSession,
  })

  const userBalance = balanceData?.balance ?? 0
  const isMember = sessionData?.user?.isMember ?? false
  const isLoading = isLoadingBalance || isLoadingSession

  const handleReservationCreated = () => {
    queryClient.invalidateQueries({ queryKey: balanceKeys.all })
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
        onReservationCreated={handleReservationCreated}
      />
    </div>
  )
}
