'use client'

import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Wallet, Upload, CheckCircle, Clock, AlertCircle, Loader2, History } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { api } from '@/lib/api'

interface Transaction {
  id: string
  type: string
  amount: number
  status: string
  description: string | null
  createdAt: string
}

interface BalanceResponse {
  balance: number
}

interface TransactionsResponse {
  transactions: Transaction[]
}

// Query keys factory
const balanceKeys = {
  all: ['balance'] as const,
  transactions: () => [...balanceKeys.all, 'transactions'] as const,
}

// API functions
async function fetchUserBalance(): Promise<BalanceResponse> {
  return api.get<BalanceResponse>('/api/user/balance')
}

async function fetchTransactions(limit: number = 20): Promise<TransactionsResponse> {
  return api.get<TransactionsResponse>('/api/user/balance/transactions', { limit })
}

async function submitTopUp(data: { amount: number; proofImage: string }) {
  return api.post('/api/user/balance/topup', data)
}

export default function UserBalancePage() {
  const queryClient = useQueryClient()
  const [topUpAmount, setTopUpAmount] = useState('')
  const [proofImage, setProofImage] = useState<string | null>(null)
  const [proofPreview, setProofPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Fetch balance
  const { data: balanceData, isLoading: isLoadingBalance } = useQuery({
    queryKey: balanceKeys.all,
    queryFn: fetchUserBalance,
  })

  // Fetch transactions
  const { data: transactionsData, isLoading: isLoadingTransactions } = useQuery({
    queryKey: balanceKeys.transactions(),
    queryFn: () => fetchTransactions(20),
  })

  const balance = balanceData?.balance ?? 0
  const transactions = transactionsData?.transactions ?? []
  const isLoading = isLoadingBalance || isLoadingTransactions

  // Top-up mutation
  const topUpMutation = useMutation({
    mutationFn: submitTopUp,
    onSuccess: () => {
      toast.success('Top-up request submitted successfully. Wait for admin approval.')

      // Reset form
      setTopUpAmount('')
      setProofImage(null)
      setProofPreview(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      // Invalidate queries to refetch data
      queryClient.invalidateQueries({ queryKey: balanceKeys.all })
      queryClient.invalidateQueries({ queryKey: balanceKeys.transactions() })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to submit top-up request')
    },
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB')
      return
    }

    // Convert to base64
    const reader = new FileReader()
    reader.onloadend = () => {
      const base64 = reader.result as string
      setProofImage(base64)
      setProofPreview(base64)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmitTopUp = () => {
    const amount = parseFloat(topUpAmount)

    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount')
      return
    }

    if (amount < 10) {
      toast.error('Minimum top-up amount is 10 DH')
      return
    }

    if (!proofImage) {
      toast.error('Please upload proof of payment')
      return
    }

    topUpMutation.mutate({ amount, proofImage })
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'TOP_UP':
        return 'Recharge'
      case 'RESERVATION':
        return 'Réservation'
      case 'EQUIPMENT_RENTAL':
        return 'Location'
      case 'REFUND':
        return 'Remboursement'
      case 'ADJUSTMENT':
        return 'Ajustement'
      default:
        return type
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-700'
      case 'COMPLETED':
      case 'APPROVED':
        return 'bg-green-100 text-green-700'
      case 'REJECTED':
        return 'bg-red-100 text-red-700'
      case 'CANCELLED':
        return 'bg-gray-100 text-gray-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'En attente'
      case 'COMPLETED':
      case 'APPROVED':
        return 'Complété'
      case 'REJECTED':
        return 'Rejeté'
      case 'CANCELLED':
        return 'Annulé'
      default:
        return status
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mon Solde</h1>
        <p className="text-muted-foreground">Gérez votre solde et vos transactions</p>
      </div>

      {/* Balance Card */}
      <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Votre Solde Actuel
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="text-5xl font-bold text-primary">
              {balance.toFixed(2)} DH
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top-Up Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" />
              Recharger Votre Solde
            </CardTitle>
            <CardDescription>
              Effectuez un virement bancaire et soumettez la preuve pour approbation
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-secondary/50 p-4 space-y-2 text-sm">
              <p className="font-medium">Coordonnées Bancaires:</p>
              <p>Banque: <span className="font-mono">ALBARID BANK</span></p>
              <p>RIB: <span className="font-mono">12345678901234567891</span></p>
              <p>Titulaire: <span className="font-mono">MSALLAH GARDEN</span></p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Montant (DH)</Label>
              <Input
                id="amount"
                type="number"
                min="10"
                step="0.01"
                placeholder="50.00"
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="proof">Preuve de Paiement</Label>
              <Input
                ref={fileInputRef}
                id="proof"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
              />
              {proofPreview && (
                <div className="mt-2">
                  <img
                    src={proofPreview}
                    alt="Proof preview"
                    className="max-h-40 rounded-lg border"
                  />
                </div>
              )}
            </div>

            <Button
              onClick={handleSubmitTopUp}
              disabled={topUpMutation.isPending || !topUpAmount || !proofImage}
              className="w-full"
            >
              {topUpMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Soumission en cours...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Soumettre la Demande
                </>
              )}
            </Button>

            <div className="flex items-start gap-2 text-xs text-muted-foreground">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <p>
                Votre demande sera examinée par l&apos;administration. Le solde sera ajouté après
                approbation de la preuve de paiement.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Transaction History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5 text-primary" />
              Historique des Transactions
            </CardTitle>
            <CardDescription>Vos dernières transactions</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : transactions.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Aucune transaction
              </p>
            ) : (
              <div className="space-y-3">
                {transactions.slice(0, 5).map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`rounded-full p-2 ${
                          transaction.type === 'TOP_UP' || transaction.type === 'REFUND'
                            ? 'bg-green-100 text-green-600'
                            : 'bg-red-100 text-red-600'
                        }`}
                      >
                        {transaction.type === 'TOP_UP' || transaction.type === 'REFUND' ? (
                          <CheckCircle className="h-4 w-4" />
                        ) : (
                          <Clock className="h-4 w-4" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{getTypeLabel(transaction.type)}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(transaction.createdAt).toLocaleDateString('fr-FR')}
                        </p>
                        {transaction.description && (
                          <p className="text-xs text-muted-foreground">{transaction.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-bold ${
                          transaction.type === 'TOP_UP' || transaction.type === 'REFUND'
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}
                      >
                        {transaction.type === 'TOP_UP' || transaction.type === 'REFUND' ? '+' : '-'}
                        {transaction.amount.toFixed(2)} DH
                      </p>
                      <span
                        className={`text-xs rounded-full px-2 py-1 ${getStatusColor(transaction.status)}`}
                      >
                        {getStatusLabel(transaction.status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Full Transaction History Table */}
      {transactions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Toutes les Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>
                      {new Date(transaction.createdAt).toLocaleDateString('fr-FR')}
                    </TableCell>
                    <TableCell>{getTypeLabel(transaction.type)}</TableCell>
                    <TableCell>{transaction.description || '-'}</TableCell>
                    <TableCell
                      className={
                        transaction.type === 'TOP_UP' || transaction.type === 'REFUND'
                          ? 'text-green-600 font-medium'
                          : 'text-red-600 font-medium'
                      }
                    >
                      {transaction.type === 'TOP_UP' || transaction.type === 'REFUND' ? '+' : '-'}
                      {transaction.amount.toFixed(2)} DH
                    </TableCell>
                    <TableCell>
                      <span className={`rounded-full px-2 py-1 text-xs ${getStatusColor(transaction.status)}`}>
                        {getStatusLabel(transaction.status)}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
