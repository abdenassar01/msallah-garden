'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Users, Loader2, Shield, Mail, Phone, Calendar, Trophy, Check, MoreHorizontal, Ban, Wallet, Edit, ShieldCheck } from 'lucide-react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { toast } from 'sonner'

interface User {
  id: string
  name: string
  email: string
  phone: string | null
  role: string
  isMember: boolean
  memberSince: string | null
  balance: string
  isBanned?: boolean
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

async function updateUser(id: string, data: any): Promise<User> {
  const response = await fetch(`/api/admin/users/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error('Failed to update user')
  return response.json()
}

async function adjustBalance(id: string, amount: number, reason: string): Promise<User> {
  const response = await fetch(`/api/admin/users/${id}/balance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount, reason }),
  })
  if (!response.ok) throw new Error('Failed to adjust balance')
  return response.json()
}

async function banUser(id: string): Promise<User> {
  const response = await fetch(`/api/admin/users/${id}`, {
    method: 'DELETE',
  })
  if (!response.ok) throw new Error('Failed to ban user')
  return response.json()
}

export default function AdminUsersPage() {
  const queryClient = useQueryClient()

  // Dialog states
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isBalanceDialogOpen, setIsBalanceDialogOpen] = useState(false)
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false)

  // Form states
  const [editForm, setEditForm] = useState({ name: '', email: '', phone: '' })
  const [balanceForm, setBalanceForm] = useState({ amount: '', reason: '' })
  const [roleForm, setRoleForm] = useState({ role: 'MEMBER', isMember: false })

  // Fetch users with React Query
  const { data: users = [], isLoading } = useQuery({
    queryKey: usersKeys.lists(),
    queryFn: fetchUsers,
  })

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.lists() })
      toast.success('Utilisateur mis à jour avec succès')
      closeAllDialogs()
    },
    onError: () => {
      toast.error('Erreur lors de la mise à jour de l\'utilisateur')
    },
  })

  // Balance adjustment mutation
  const balanceMutation = useMutation({
    mutationFn: ({ id, amount, reason }: { id: string; amount: number; reason: string }) =>
      adjustBalance(id, amount, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.lists() })
      toast.success('Solde ajusté avec succès')
      closeAllDialogs()
    },
    onError: () => {
      toast.error('Erreur lors de l\'ajustement du solde')
    },
  })

  // Role update mutation
  const updateRoleMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.lists() })
      toast.success('Rôle mis à jour avec succès')
      closeAllDialogs()
    },
    onError: () => {
      toast.error('Erreur lors de la mise à jour du rôle')
    },
  })

  // Ban user mutation
  const banUserMutation = useMutation({
    mutationFn: (id: string) => banUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.lists() })
      toast.success('Utilisateur banni avec succès')
      closeAllDialogs()
    },
    onError: () => {
      toast.error('Erreur lors du bannissement de l\'utilisateur')
    },
  })

  const closeAllDialogs = () => {
    setIsEditDialogOpen(false)
    setIsBalanceDialogOpen(false)
    setIsRoleDialogOpen(false)
    setSelectedUser(null)
  }

  const openEditDialog = (user: User) => {
    setSelectedUser(user)
    setEditForm({ name: user.name, email: user.email, phone: user.phone || '' })
    setIsEditDialogOpen(true)
  }

  const openBalanceDialog = (user: User) => {
    setSelectedUser(user)
    setBalanceForm({ amount: '', reason: '' })
    setIsBalanceDialogOpen(true)
  }

  const openRoleDialog = (user: User) => {
    setSelectedUser(user)
    setRoleForm({ role: user.role, isMember: user.isMember })
    setIsRoleDialogOpen(true)
  }

  const handleUpdateUser = () => {
    if (!selectedUser) return
    updateUserMutation.mutate({
      id: selectedUser.id,
      data: editForm,
    })
  }

  const handleAdjustBalance = () => {
    if (!selectedUser) return
    const amount = parseFloat(balanceForm.amount)
    if (isNaN(amount)) {
      toast.error('Montant invalide')
      return
    }
    balanceMutation.mutate({
      id: selectedUser.id,
      amount,
      reason: balanceForm.reason,
    })
  }

  const handleUpdateRole = () => {
    if (!selectedUser) return
    updateRoleMutation.mutate({
      id: selectedUser.id,
      data: roleForm,
    })
  }

  const handleBanUser = () => {
    if (!selectedUser) return
    if (confirm(`Êtes-vous sûr de vouloir bannir ${selectedUser.name} ?`)) {
      banUserMutation.mutate(selectedUser.id)
    }
  }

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
                    <th className="text-left p-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className={`border-b hover:bg-muted/50 ${user.isBanned ? 'opacity-50' : ''}`}>
                      <td className="p-4">
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <div className="flex gap-1 mt-1">
                            {user.role === 'ADMIN' && (
                              <span className="inline-flex items-center gap-1 text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                                <Shield className="h-3 w-3" />
                                Admin
                              </span>
                            )}
                            {user.isBanned && (
                              <span className="inline-flex items-center gap-1 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded">
                                <Ban className="h-3 w-3" />
                                Banni
                              </span>
                            )}
                          </div>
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
                      <td className="p-4">
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(user)}
                            title="Modifier les détails"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openBalanceDialog(user)}
                            title="Ajuster le solde"
                          >
                            <Wallet className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openRoleDialog(user)}
                            title="Modifier le rôle"
                          >
                            <ShieldCheck className="h-4 w-4" />
                          </Button>
                          {!user.isBanned && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setSelectedUser(user)
                                handleBanUser()
                              }}
                              title="Bannir l'utilisateur"
                            >
                              <Ban className="h-4 w-4 text-red-500" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier l'utilisateur</DialogTitle>
            <DialogDescription>
              Modifier les informations de {selectedUser?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom</Label>
              <Input
                id="name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Téléphone</Label>
              <Input
                id="phone"
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeAllDialogs}>
              Annuler
            </Button>
            <Button onClick={handleUpdateUser} disabled={updateUserMutation.isPending}>
              {updateUserMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Enregistrer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Balance Adjustment Dialog */}
      <Dialog open={isBalanceDialogOpen} onOpenChange={setIsBalanceDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajuster le solde</DialogTitle>
            <DialogDescription>
              Ajuster le solde de {selectedUser?.name} (Solde actuel: {selectedUser?.balance} DH)
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Montant (positif ou négatif)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="Ex: 50 ou -30"
                value={balanceForm.amount}
                onChange={(e) => setBalanceForm({ ...balanceForm, amount: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Utilisez un montant positif pour ajouter, négatif pour retirer
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Raison</Label>
              <Input
                id="reason"
                placeholder="Ex: Remboursement, Bonus, etc."
                value={balanceForm.reason}
                onChange={(e) => setBalanceForm({ ...balanceForm, reason: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeAllDialogs}>
              Annuler
            </Button>
            <Button onClick={handleAdjustBalance} disabled={balanceMutation.isPending}>
              {balanceMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Ajuster'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Role Update Dialog */}
      <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier le rôle</DialogTitle>
            <DialogDescription>
              Modifier le rôle et le statut membre de {selectedUser?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="role">Rôle</Label>
              <Select
                value={roleForm.role}
                onValueChange={(value) => setRoleForm({ ...roleForm, role: value })}
              >
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MEMBER">Membre</SelectItem>
                  <SelectItem value="ADMIN">Administrateur</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isMember"
                checked={roleForm.isMember}
                onChange={(e) => setRoleForm({ ...roleForm, isMember: e.target.checked })}
                className="rounded"
              />
              <Label htmlFor="isMember" className="cursor-pointer">
                Est un membre payant
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeAllDialogs}>
              Annuler
            </Button>
            <Button onClick={handleUpdateRole} disabled={updateRoleMutation.isPending}>
              {updateRoleMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Enregistrer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
