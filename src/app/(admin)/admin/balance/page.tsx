'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Wallet, CheckCircle, XCircle, Plus, Image as ImageIcon, Loader2 } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { api } from '@/lib/api'

interface BalanceRequest {
  id: string
  userId: string
  type: string
  amount: number
  status: string
  proofUrl: string | null
  description: string | null
  createdAt: string
  user: {
    id: string
    name: string
    email: string
    phone: string | null
    balance: number
  }
}

interface BalanceRequestsResponse {
  transactions: BalanceRequest[]
}

// Query keys factory
const balanceKeys = {
  all: ['admin', 'balance-requests'] as const,
  lists: (filters: Record<string, any>) => [...balanceKeys.all, 'list', filters] as const,
}

// API functions
async function fetchBalanceRequests(filters: Record<string, any>): Promise<BalanceRequest[]> {
  const params = new URLSearchParams()
  if (filters.status) params.append('status', filters.status)
  params.append('limit', '50')

  const response = await api.get<BalanceRequestsResponse>(
    `/api/admin/balance-requests?${params.toString()}`
  )
  return response.transactions || []
}

async function updateBalanceRequest(data: { transactionId?: string; userId?: string; amount?: number; description?: string; status?: string }) {
  return api.put('/api/admin/balance-requests', data)
}

export default function AdminBalancePage() {
  const queryClient = useQueryClient()
  const [filterStatus, setFilterStatus] = useState<string>('PENDING')
  const [manualAdjustUser, setManualAdjustUser] = useState('')
  const [manualAdjustAmount, setManualAdjustAmount] = useState('')
  const [manualAdjustDesc, setManualAdjustDesc] = useState('')

  // Fetch balance requests with React Query
  const { data: requests = [], isLoading } = useQuery({
    queryKey: balanceKeys.lists({ status: filterStatus }),
    queryFn: () => fetchBalanceRequests({ status: filterStatus }),
  })

  // Approve/Reject mutation
  const updateMutation = useMutation({
    mutationFn: updateBalanceRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: balanceKeys.all })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update request')
    },
  })

  // Manual adjust mutation
  const adjustMutation = useMutation({
    mutationFn: (data: { userId: string; amount: number; description: string }) => {
      return api.put('/api/admin/balance-requests', {
        userId: data.userId,
        amount: data.amount,
        description: data.description,
      })
    },
    onSuccess: () => {
      toast.success('Balance adjustment created successfully')
      setManualAdjustUser('')
      setManualAdjustAmount('')
      setManualAdjustDesc('')
      queryClient.invalidateQueries({ queryKey: balanceKeys.all })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create adjustment')
    },
  })

  const handleApproveReject = (transactionId: string, action: 'approve' | 'reject') => {
    updateMutation.mutate(
      {
        transactionId,
        status: action === 'approve' ? 'APPROVED' : 'REJECTED',
      },
      {
        onSuccess: () => {
          toast.success(`Request ${action}d successfully`)
        },
      }
    )
  }

  const handleManualAdjust = () => {
    if (!manualAdjustUser || !manualAdjustAmount || !manualAdjustDesc) {
      toast.error('Please fill all fields')
      return
    }

    const amount = parseFloat(manualAdjustAmount)
    if (isNaN(amount) || amount === 0) {
      toast.error('Please enter a valid amount')
      return
    }

    adjustMutation.mutate({
      userId: manualAdjustUser,
      amount,
      description: manualAdjustDesc,
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gestion des Soldes</h1>
        <p className="text-muted-foreground">Approuver les demandes de recharge et ajuster les soldes</p>
      </div>

      {/* Manual Adjustment */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-primary" />
            Ajustement Manuel de Solde
          </CardTitle>
          <CardDescription>Ajouter ou retirer des fonds d'un utilisateur manuellement</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="userId">ID Utilisateur</Label>
              <Input
                id="userId"
                placeholder="User ID"
                value={manualAdjustUser}
                onChange={(e) => setManualAdjustUser(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Montant (positif ou négatif)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="50.00"
                value={manualAdjustAmount}
                onChange={(e) => setManualAdjustAmount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                placeholder="Raison de l'ajustement"
                value={manualAdjustDesc}
                onChange={(e) => setManualAdjustDesc(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleManualAdjust} className="w-full" disabled={adjustMutation.isPending}>
                <Plus className="mr-2 h-4 w-4" />
                Effectuer l'Ajustement
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        <Button
          variant={filterStatus === 'PENDING' ? 'default' : 'outline'}
          onClick={() => setFilterStatus('PENDING')}
        >
          En Attente
        </Button>
        <Button
          variant={filterStatus === 'COMPLETED' ? 'default' : 'outline'}
          onClick={() => setFilterStatus('COMPLETED')}
        >
          Approuvées
        </Button>
        <Button
          variant={filterStatus === 'REJECTED' ? 'default' : 'outline'}
          onClick={() => setFilterStatus('REJECTED')}
        >
          Rejetées
        </Button>
        <Button
          variant={filterStatus === '' ? 'default' : 'outline'}
          onClick={() => setFilterStatus('')}
        >
          Toutes
        </Button>
      </div>

      {/* Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Demandes de Recharge
          </CardTitle>
          <CardDescription>
            {requests.length} demande(s) trouvée(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : requests.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Aucune demande trouvée
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Utilisateur</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Preuve</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell>
                      {new Date(request.createdAt).toLocaleDateString('fr-FR')}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{request.user.name}</p>
                        <p className="text-xs text-muted-foreground">{request.user.email}</p>
                        <p className="text-xs text-muted-foreground">Solde: {request.user.balance.toFixed(2)} DH</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="rounded-full bg-secondary px-2 py-1 text-xs">
                        {request.type === 'TOP_UP' ? 'Recharge' : request.type}
                      </span>
                    </TableCell>
                    <TableCell className="font-bold">
                      {request.amount.toFixed(2)} DH
                    </TableCell>
                    <TableCell>
                      {request.proofUrl ? (
                        <a
                          href={request.proofUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-primary hover:underline"
                        >
                          <ImageIcon className="h-4 w-4" />
                          Voir
                        </a>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`rounded-full px-2 py-1 text-xs ${
                          request.status === 'PENDING'
                            ? 'bg-yellow-100 text-yellow-700'
                            : request.status === 'COMPLETED' || request.status === 'APPROVED'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {request.status === 'PENDING'
                          ? 'En attente'
                          : request.status === 'COMPLETED' || request.status === 'APPROVED'
                          ? 'Approuvée'
                          : 'Rejetée'}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {request.status === 'PENDING' && (
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleApproveReject(request.id, 'approve')}
                            disabled={updateMutation.isPending}
                          >
                            {updateMutation.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleApproveReject(request.id, 'reject')}
                            disabled={updateMutation.isPending}
                          >
                            <XCircle className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
