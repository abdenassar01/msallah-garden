'use client'

import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Calendar, Circle, Package, TrendingUp, Loader2 } from 'lucide-react'

interface StatsResponse {
  users: number
  reservations: number
  courts: number
  equipment: number
}

async function fetchStats(): Promise<StatsResponse> {
  const res = await fetch('/api/admin/stats')
  if (!res.ok) throw new Error('Failed to fetch stats')
  return res.json()
}

export default function AdminDashboardPage() {
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: fetchStats,
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Tableau de Bord Admin</h1>
        <p className="text-muted-foreground">Gérez votre club de tennis</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Utilisateurs</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : error ? (
              <div className="text-2xl font-bold text-red-500">—</div>
            ) : (
              <div className="text-2xl font-bold">{stats?.users ?? 0}</div>
            )}
            <p className="text-xs text-muted-foreground">Utilisateurs inscrits</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Réservations</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : error ? (
              <div className="text-2xl font-bold text-red-500">—</div>
            ) : (
              <div className="text-2xl font-bold">{stats?.reservations ?? 0}</div>
            )}
            <p className="text-xs text-muted-foreground">Total des réservations</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Terrains</CardTitle>
            <Circle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : error ? (
              <div className="text-2xl font-bold text-red-500">—</div>
            ) : (
              <div className="text-2xl font-bold">{stats?.courts ?? 0}</div>
            )}
            <p className="text-xs text-muted-foreground">Terrains actifs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Équipements</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : error ? (
              <div className="text-2xl font-bold text-red-500">—</div>
            ) : (
              <div className="text-2xl font-bold">{stats?.equipment ?? 0}</div>
            )}
            <p className="text-xs text-muted-foreground">Articles disponibles</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Actions Rapides</CardTitle>
            <CardDescription>Tâches administratives courantes</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <a href="/admin/users" className="block text-sm hover:underline">
              Gérer les utilisateurs →
            </a>
            <a href="/admin/courts" className="block text-sm hover:underline">
              Ajouter un terrain →
            </a>
            <a href="/admin/equipment" className="block text-sm hover:underline">
              Mettre à jour l'inventaire →
            </a>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Activité Récente</CardTitle>
            <CardDescription>Derniers événements système</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Aucune activité récente</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
