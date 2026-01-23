'use client'

import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Loader2, Shield, Mail, Phone, Calendar, Trophy, Check } from 'lucide-react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

interface User {
  id: string
  name: string
  email: string
  phone: string | null
  role: string
  isMember: boolean
  memberSince: string | null
  balance: string
  createdAt: string
  _count: {
    reservations: number
  }
}

// Query keys factory
const usersKeys = {
  all: ['admin', 'users'] as const,
  lists: () => [...usersKeys.all, 'list'] as const,
}

// API function
async function fetchUsers(): Promise<User[]> {
  const response = await fetch('/api/admin/users')
  if (!response.ok) throw new Error('Failed to fetch users')
  return response.json()
}

export default function AdminUsersPage() {
  // Fetch users with React Query
  const { data: users = [], isLoading } = useQuery({
    queryKey: usersKeys.lists(),
    queryFn: fetchUsers,
  })

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-purple-100 text-purple-700'
      case 'MEMBER':
        return 'bg-blue-100 text-blue-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'Admin'
      case 'MEMBER':
        return 'Membre'
      default:
        return role
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gestion des Utilisateurs</h1>
        <p className="text-muted-foreground">Gérer les comptes utilisateurs et les permissions</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Tous les Utilisateurs ({users.length})
          </CardTitle>
          <CardDescription>Voir et gérer les utilisateurs inscrits</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : users.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">Aucun utilisateur inscrit pour le moment</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-4 font-medium">Utilisateur</th>
                    <th className="text-left p-4 font-medium">Email</th>
                    <th className="text-left p-4 font-medium">Téléphone</th>
                    <th className="text-left p-4 font-medium">Rôle</th>
                    <th className="text-left p-4 font-medium">Membre</th>
                    <th className="text-left p-4 font-medium">Solde</th>
                    <th className="text-left p-4 font-medium">Réservations</th>
                    <th className="text-left p-4 font-medium">Inscrit le</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b hover:bg-muted/50">
                      <td className="p-4">
                        <div>
                          <p className="font-medium">{user.name}</p>
                          {user.role === 'ADMIN' && (
                            <span className="inline-flex items-center gap-1 text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                              <Shield className="h-3 w-3" />
                              Admin
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{user.email}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        {user.phone ? (
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{user.phone}</span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">-</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={`rounded-full px-2 py-1 text-xs ${getRoleColor(user.role)}`}>
                          {getRoleLabel(user.role)}
                        </span>
                      </td>
                      <td className="p-4">
                        {user.isMember ? (
                          <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                            <Check className="h-3 w-3" />
                            Oui
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">Non</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className="font-medium">{user.balance} DH</span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{user._count.reservations}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-muted-foreground">
                        {format(new Date(user.createdAt), 'dd MMM yyyy', { locale: fr })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
