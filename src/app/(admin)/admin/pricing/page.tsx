'use client'

import { useState, useEffect, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { DollarSign, Trash2, Copy, Loader2, Plus } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { api } from '@/lib/api'
import { generateTimeSlots, DEFAULT_TIME_SLOTS, type TimeSlot } from '@/lib/utils'

interface Court {
  id: string
  name: string
  type: string
  nameFr: string | null
  openHourStart?: string | null
  openHourEnd?: string | null
}

interface CourtPricing {
  id: string
  courtId: string
  court: Court
  dayOfWeek: number
  timeSlotStart: string
  timeSlotEnd: string
  memberPrice: number
  nonMemberPrice: number
}

interface Equipment {
  id: string
  name: string
  category: string
  memberPrice: number
  nonMemberPrice: number
}

interface PricingData {
  pricing: CourtPricing[]
}

interface EquipmentData {
  equipment: Equipment[]
}

const DAYS_OF_WEEK = [
  { value: 0, label: 'Dimanche' },
  { value: 1, label: 'Lundi' },
  { value: 2, label: 'Mardi' },
  { value: 3, label: 'Mercredi' },
  { value: 4, label: 'Jeudi' },
  { value: 5, label: 'Vendredi' },
  { value: 6, label: 'Samedi' },
]

// Query keys factory
const courtsKeys = {
  all: ['courts'] as const,
  lists: () => [...courtsKeys.all, 'list'] as const,
}

const pricingKeys = {
  all: ['admin', 'pricing'] as const,
  courts: () => [...pricingKeys.all, 'courts'] as const,
  equipment: () => [...pricingKeys.all, 'equipment'] as const,
}

// API functions
async function fetchCourts(): Promise<Court[]> {
  return api.get<Court[]>('/api/courts')
}

async function fetchCourtPricing(): Promise<CourtPricing[]> {
  const data = await api.get<PricingData>('/api/admin/pricing/courts')
  return data.pricing || []
}

async function fetchEquipment(): Promise<Equipment[]> {
  const data = await api.get<EquipmentData>('/api/admin/pricing/equipment')
  return data.equipment || []
}

async function addCourtPricing(data: {
  courtId: string
  dayOfWeek: number
  timeSlotStart: string
  timeSlotEnd: string
  memberPrice: number
  nonMemberPrice: number
}): Promise<void> {
  return api.post('/api/admin/pricing/courts', data)
}

async function deleteCourtPricing(id: string): Promise<void> {
  return api.delete(`/api/admin/pricing/courts/${id}`)
}

async function updateEquipmentPricing(
  equipmentId: string,
  data: { memberPrice: number; nonMemberPrice: number }
): Promise<void> {
  return api.put(`/api/admin/equipment/${equipmentId}/pricing`, data)
}

export default function AdminPricingPage() {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'courts' | 'equipment'>('courts')

  // New pricing form
  const [newPricing, setNewPricing] = useState({
    courtId: '',
    dayOfWeek: 1,
    timeSlotStart: '08:00',
    timeSlotEnd: '09:00',
    memberPrice: '',
    nonMemberPrice: '',
  })

  // Bulk pricing form
  const [bulkPricing, setBulkPricing] = useState({
    courtId: '',
    memberPrice: '',
    nonMemberPrice: '',
  })

  // Equipment editing
  const [editingEquipment, setEditingEquipment] = useState<string | null>(null)
  const [equipmentPrices, setEquipmentPrices] = useState<
    Record<string, { memberPrice: string; nonMemberPrice: string }>
  >({})

  // Fetch courts
  const { data: courts = [] } = useQuery({
    queryKey: courtsKeys.lists(),
    queryFn: fetchCourts,
  })

  // Fetch court pricing
  const { data: pricing = [], isLoading: isLoadingPricing } = useQuery({
    queryKey: pricingKeys.courts(),
    queryFn: fetchCourtPricing,
  })

  // Fetch equipment
  const {
    data: equipment = [],
    isLoading: isLoadingEquipment,
  } = useQuery({
    queryKey: pricingKeys.equipment(),
    queryFn: fetchEquipment,
  })

  // Initialize equipment prices when equipment data is loaded
  useEffect(() => {
    if (equipment.length > 0) {
      const prices: Record<string, { memberPrice: string; nonMemberPrice: string }> = {}
      equipment.forEach((e: Equipment) => {
        prices[e.id] = {
          memberPrice: e.memberPrice.toString(),
          nonMemberPrice: e.nonMemberPrice.toString(),
        }
      })
      setEquipmentPrices(prices)
    }
  }, [equipment])

  // Add pricing mutation
  const addPricingMutation = useMutation({
    mutationFn: addCourtPricing,
    onSuccess: () => {
      toast.success('Pricing added successfully')
      setNewPricing({
        courtId: '',
        dayOfWeek: 1,
        timeSlotStart: '08:00',
        timeSlotEnd: '09:00',
        memberPrice: '',
        nonMemberPrice: '',
      })
      queryClient.invalidateQueries({ queryKey: pricingKeys.courts() })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to add pricing')
    },
  })

  // Bulk add pricing mutation
  const bulkAddPricingMutation = useMutation({
    mutationFn: async (data: {
      courtId: string
      memberPrice: number
      nonMemberPrice: number
    }) => {
      const court = courts.find((c) => c.id === data.courtId)
      const slots = generateTimeSlots(court?.openHourStart, court?.openHourEnd)

      const promises = []
      // Create pricing rules for all days and all time slots
      for (const day of DAYS_OF_WEEK) {
        for (const slot of slots) {
          promises.push(
            api.post('/api/admin/pricing/courts', {
              courtId: data.courtId,
              dayOfWeek: day.value,
              timeSlotStart: slot.start,
              timeSlotEnd: slot.end,
              memberPrice: data.memberPrice,
              nonMemberPrice: data.nonMemberPrice,
            })
          )
        }
      }
      await Promise.all(promises)
      return { courtId: data.courtId, slotsCount: slots.length }
    },
    onSuccess: (result) => {
      const slotsCount = result?.slotsCount || DEFAULT_TIME_SLOTS.length
      toast.success(`Created ${DAYS_OF_WEEK.length * slotsCount} pricing rules successfully`)
      setBulkPricing({
        courtId: '',
        memberPrice: '',
        nonMemberPrice: '',
      })
      queryClient.invalidateQueries({ queryKey: pricingKeys.courts() })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create bulk pricing')
    },
  })

  // Delete pricing mutation
  const deletePricingMutation = useMutation({
    mutationFn: deleteCourtPricing,
    onSuccess: () => {
      toast.success('Pricing deleted successfully')
      queryClient.invalidateQueries({ queryKey: pricingKeys.courts() })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete pricing')
    },
  })

  // Delete all court pricing mutation
  const deleteAllCourtPricingMutation = useMutation({
    mutationFn: async (courtId: string) => {
      const courtPricing = pricing.filter((p) => p.courtId === courtId)
      await Promise.all(
        courtPricing.map((p) => api.delete(`/api/admin/pricing/courts/${p.id}`))
      )
    },
    onSuccess: (_, courtId) => {
      const courtPricing = pricing.filter((p) => p.courtId === courtId)
      toast.success(`Deleted ${courtPricing.length} pricing rules`)
      queryClient.invalidateQueries({ queryKey: pricingKeys.courts() })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete pricing')
    },
  })

  // Update equipment pricing mutation
  const updateEquipmentMutation = useMutation({
    mutationFn: ({ equipmentId, data }: { equipmentId: string; data: { memberPrice: number; nonMemberPrice: number } }) =>
      updateEquipmentPricing(equipmentId, data),
    onSuccess: () => {
      toast.success('Pricing updated successfully')
      setEditingEquipment(null)
      queryClient.invalidateQueries({ queryKey: pricingKeys.equipment() })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update pricing')
    },
  })

  const handleAddPricing = () => {
    const memberPrice = parseFloat(newPricing.memberPrice)
    const nonMemberPrice = parseFloat(newPricing.nonMemberPrice)

    if (!newPricing.courtId || isNaN(memberPrice) || isNaN(nonMemberPrice)) {
      toast.error('Please fill all fields with valid values')
      return
    }

    addPricingMutation.mutate({
      courtId: newPricing.courtId,
      dayOfWeek: newPricing.dayOfWeek,
      timeSlotStart: newPricing.timeSlotStart,
      timeSlotEnd: newPricing.timeSlotEnd,
      memberPrice,
      nonMemberPrice,
    })
  }

  const handleBulkAddPricing = () => {
    const memberPrice = parseFloat(bulkPricing.memberPrice)
    const nonMemberPrice = parseFloat(bulkPricing.nonMemberPrice)

    if (!bulkPricing.courtId || isNaN(memberPrice) || isNaN(nonMemberPrice)) {
      toast.error('Please fill all fields with valid values')
      return
    }

    bulkAddPricingMutation.mutate({
      courtId: bulkPricing.courtId,
      memberPrice,
      nonMemberPrice,
    })
  }

  const handleDeletePricing = (id: string) => {
    if (!confirm('Are you sure you want to delete this pricing rule?')) {
      return
    }
    deletePricingMutation.mutate(id)
  }

  const handleDeleteAllCourtPricing = (courtId: string) => {
    if (
      !confirm(
        'Are you sure you want to delete ALL pricing rules for this court? This action cannot be undone.'
      )
    ) {
      return
    }
    deleteAllCourtPricingMutation.mutate(courtId)
  }

  const handleUpdateEquipmentPrice = (equipmentId: string) => {
    const prices = equipmentPrices[equipmentId]
    const memberPrice = parseFloat(prices.memberPrice)
    const nonMemberPrice = parseFloat(prices.nonMemberPrice)

    if (isNaN(memberPrice) || isNaN(nonMemberPrice)) {
      toast.error('Please enter valid prices')
      return
    }

    updateEquipmentMutation.mutate({
      equipmentId,
      data: { memberPrice, nonMemberPrice },
    })
  }

  const getCourtLabel = (court: Court) => {
    return court.nameFr || court.name
  }

  const getPricingCount = (courtId: string) => {
    return pricing.filter((p) => p.courtId === courtId).length
  }

  const isMutating =
    addPricingMutation.isPending ||
    bulkAddPricingMutation.isPending ||
    deletePricingMutation.isPending ||
    deleteAllCourtPricingMutation.isPending ||
    updateEquipmentMutation.isPending

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gestion des Tarifs</h1>
        <p className="text-muted-foreground">Configurez les prix des terrains et équipements</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <Button
          variant={activeTab === 'courts' ? 'default' : 'outline'}
          onClick={() => setActiveTab('courts')}
        >
          Terrains
        </Button>
        <Button
          variant={activeTab === 'equipment' ? 'default' : 'outline'}
          onClick={() => setActiveTab('equipment')}
        >
          Équipements
        </Button>
      </div>

      {activeTab === 'courts' ? (
        <>
          {/* Bulk Add Pricing - Create all rules at once */}
          <Card className="border-primary">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <Plus className="h-5 w-5" />
                Configuration Rapide - Terrains
              </CardTitle>
              <CardDescription>
                Créez automatiquement toutes les règles de tarification pour un terrain (7 jours × créneaux horaires du terrain)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Terrain</Label>
                  <select
                    value={bulkPricing.courtId}
                    onChange={(e) => setBulkPricing({ ...bulkPricing, courtId: e.target.value })}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Sélectionner un terrain</option>
                    {courts.map((court) => (
                      <option key={court.id} value={court.id}>
                        {getCourtLabel(court)} ({court.type})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Prix Membre (DH)</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="60.00"
                    value={bulkPricing.memberPrice}
                    onChange={(e) => setBulkPricing({ ...bulkPricing, memberPrice: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Prix Non-Membre (DH)</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="100.00"
                    value={bulkPricing.nonMemberPrice}
                    onChange={(e) => setBulkPricing({ ...bulkPricing, nonMemberPrice: e.target.value })}
                  />
                </div>
              </div>
              <Button onClick={handleBulkAddPricing} disabled={isMutating} className="mt-4">
                {bulkAddPricingMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Plus className="h-4 w-4 mr-2" />
                )}
                {(() => {
                  const court = courts.find((c) => c.id === bulkPricing.courtId)
                  const slots = generateTimeSlots(court?.openHourStart, court?.openHourEnd)
                  const totalRules = DAYS_OF_WEEK.length * slots.length
                  return `Créer ${totalRules} Règles (7 jours × ${slots.length} créneaux)`
                })()}
              </Button>
            </CardContent>
          </Card>

          {/* Pricing Summary by Court */}
          <Card>
            <CardHeader>
              <CardTitle>Résumé par Terrain</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {courts.map((court) => {
                  const count = getPricingCount(court.id)
                  const slots = generateTimeSlots(court.openHourStart, court.openHourEnd)
                  const isComplete = count === DAYS_OF_WEEK.length * slots.length

                  return (
                    <div
                      key={court.id}
                      className="flex items-center justify-between rounded-lg border p-4"
                    >
                      <div>
                        <p className="font-medium">{getCourtLabel(court)}</p>
                        <p className="text-sm text-muted-foreground">
                          {count} / {DAYS_OF_WEEK.length * slots.length} règles configurées
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {isComplete ? (
                          <span className="text-sm text-green-600 font-medium">Complet</span>
                        ) : (
                          <span className="text-sm text-yellow-600 font-medium">Incomplet</span>
                        )}
                        {count > 0 && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteAllCourtPricing(court.id)}
                            disabled={isMutating}
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Supprimer tout
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Add Individual Pricing Rule */}
          <Card>
            <CardHeader>
              <CardTitle>Ajouter une Règle Individuelle</CardTitle>
              <CardDescription>
                Ajoutez une règle de tarification pour un créneau spécifique
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Terrain</Label>
                  <select
                    value={newPricing.courtId}
                    onChange={(e) => setNewPricing({ ...newPricing, courtId: e.target.value })}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Sélectionner un terrain</option>
                    {courts.map((court) => (
                      <option key={court.id} value={court.id}>
                        {getCourtLabel(court)} ({court.type})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Jour</Label>
                  <select
                    value={newPricing.dayOfWeek}
                    onChange={(e) =>
                      setNewPricing({ ...newPricing, dayOfWeek: parseInt(e.target.value) })
                    }
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  >
                    {DAYS_OF_WEEK.map((day) => (
                      <option key={day.value} value={day.value}>
                        {day.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Créneau</Label>
                  <select
                    value={newPricing.timeSlotStart}
                    onChange={(e) => {
                      const court = courts.find((c) => c.id === newPricing.courtId)
                      const slots = generateTimeSlots(court?.openHourStart, court?.openHourEnd)
                      const slot = slots.find((s) => s.start === e.target.value)
                      if (slot) {
                        setNewPricing({ ...newPricing, timeSlotStart: slot.start, timeSlotEnd: slot.end })
                      }
                    }}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  >
                    {(() => {
                      const court = courts.find((c) => c.id === newPricing.courtId)
                      const slots = generateTimeSlots(court?.openHourStart, court?.openHourEnd)
                      return slots.map((slot) => (
                        <option key={slot.start} value={slot.start}>
                          {slot.label}
                        </option>
                      ))
                    })()}
                  </select>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4 mt-4">
                <div className="space-y-2">
                  <Label>Prix Membre (DH)</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="60.00"
                    value={newPricing.memberPrice}
                    onChange={(e) => setNewPricing({ ...newPricing, memberPrice: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Prix Non-Membre (DH)</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="100.00"
                    value={newPricing.nonMemberPrice}
                    onChange={(e) => setNewPricing({ ...newPricing, nonMemberPrice: e.target.value })}
                  />
                </div>
              </div>
              <Button onClick={handleAddPricing} disabled={isMutating} className="mt-4">
                {addPricingMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                Ajouter
              </Button>
            </CardContent>
          </Card>

          {/* Pricing Rules Table */}
          <Card>
            <CardHeader>
              <CardTitle>Règles de Tarification Existantes</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingPricing ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : pricing.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Aucune règle de tarification trouvée. Utilisez la configuration rapide pour créer toutes
                  les règles.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Terrain</TableHead>
                      <TableHead>Jour</TableHead>
                      <TableHead>Créneau</TableHead>
                      <TableHead>Membre</TableHead>
                      <TableHead>Non-Membre</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pricing.map((rule) => (
                      <TableRow key={rule.id}>
                        <TableCell>{getCourtLabel(rule.court)}</TableCell>
                        <TableCell>{DAYS_OF_WEEK[rule.dayOfWeek].label}</TableCell>
                        <TableCell>{rule.timeSlotStart} - {rule.timeSlotEnd}</TableCell>
                        <TableCell className="text-green-600 font-medium">
                          {rule.memberPrice.toFixed(2)} DH
                        </TableCell>
                        <TableCell className="text-blue-600 font-medium">
                          {rule.nonMemberPrice.toFixed(2)} DH
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeletePricing(rule.id)}
                            disabled={isMutating}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          {/* Equipment Pricing */}
          <Card>
            <CardHeader>
              <CardTitle>Tarifs des Équipements</CardTitle>
              <CardDescription>Gérez les prix de location des équipements</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingEquipment ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : equipment.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Aucun équipement trouvé
                </p>
              ) : (
                <div className="space-y-4">
                  {equipment.map((item) => {
                    const isEditing = editingEquipment === item.id
                    const prices = equipmentPrices[item.id] || {
                      memberPrice: '',
                      nonMemberPrice: '',
                    }

                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-lg border p-4"
                      >
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-muted-foreground">{item.category}</p>
                        </div>
                        {isEditing ? (
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="Membre"
                                value={prices.memberPrice}
                                onChange={(e) =>
                                  setEquipmentPrices({
                                    ...equipmentPrices,
                                    [item.id]: { ...prices, memberPrice: e.target.value },
                                  })
                                }
                                className="w-24"
                              />
                              <span className="text-sm text-muted-foreground">DH</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="Non-membre"
                                value={prices.nonMemberPrice}
                                onChange={(e) =>
                                  setEquipmentPrices({
                                    ...equipmentPrices,
                                    [item.id]: { ...prices, nonMemberPrice: e.target.value },
                                  })
                                }
                                className="w-24"
                              />
                              <span className="text-sm text-muted-foreground">DH</span>
                            </div>
                            <Button
                              size="sm"
                              onClick={() => handleUpdateEquipmentPrice(item.id)}
                              disabled={updateEquipmentMutation.isPending}
                            >
                              {updateEquipmentMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setEditingEquipment(null)
                                queryClient.invalidateQueries({ queryKey: pricingKeys.equipment() })
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-6">
                            <div>
                              <p className="text-sm text-muted-foreground">Membre</p>
                              <p className="font-bold text-green-600">{item.memberPrice.toFixed(2)} DH</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Non-Membre</p>
                              <p className="font-bold text-blue-600">
                                {item.nonMemberPrice.toFixed(2)} DH
                              </p>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingEquipment(item.id)}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
