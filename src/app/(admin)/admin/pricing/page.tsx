'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { DollarSign, Trash2, Copy, Loader2, Plus, ChevronDown, ChevronUp } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface Court {
  id: string
  name: string
  type: string
  nameFr: string | null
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

const DAYS_OF_WEEK = [
  { value: 0, label: 'Dimanche' },
  { value: 1, label: 'Lundi' },
  { value: 2, label: 'Mardi' },
  { value: 3, label: 'Mercredi' },
  { value: 4, label: 'Jeudi' },
  { value: 5, label: 'Vendredi' },
  { value: 6, label: 'Samedi' },
]

const TIME_SLOTS = [
  { start: '08:00', end: '09:30', label: '8h00-9h30' },
  { start: '09:30', end: '11:00', label: '9h30-11h00' },
  { start: '11:00', end: '12:30', label: '11h00-12h30' },
  { start: '12:30', end: '14:00', label: '12h30-14h00' },
  { start: '14:00', end: '15:30', label: '14h00-15h30' },
  { start: '15:30', end: '17:00', label: '15h30-17h00' },
  { start: '17:00', end: '18:30', label: '17h00-18h30' },
  { start: '18:30', end: '20:00', label: '18h30-20h00' },
]

export default function AdminPricingPage() {
  const [activeTab, setActiveTab] = useState<'courts' | 'equipment'>('courts')
  const [courts, setCourts] = useState<Court[]>([])
  const [pricing, setPricing] = useState<CourtPricing[]>([])
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  // New pricing form
  const [newPricing, setNewPricing] = useState({
    courtId: '',
    dayOfWeek: 1,
    timeSlotStart: '08:00',
    timeSlotEnd: '09:30',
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

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [courtsRes, pricingRes, equipRes] = await Promise.all([
        fetch('/api/courts'),
        fetch('/api/admin/pricing/courts'),
        fetch('/api/admin/pricing/equipment'),
      ])

      if (courtsRes.ok) {
        const courtsData = await courtsRes.json()
        setCourts(courtsData || [])
      }

      if (pricingRes.ok) {
        const pricingData = await pricingRes.json()
        setPricing(pricingData.pricing || [])
      }

      if (equipRes.ok) {
        const equipData = await equipRes.json()
        setEquipment(equipData.equipment || [])
        const prices: Record<string, { memberPrice: string; nonMemberPrice: string }> = {}
        equipData.equipment.forEach((e: Equipment) => {
          prices[e.id] = {
            memberPrice: e.memberPrice.toString(),
            nonMemberPrice: e.nonMemberPrice.toString(),
          }
        })
        setEquipmentPrices(prices)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddPricing = async () => {
    const memberPrice = parseFloat(newPricing.memberPrice)
    const nonMemberPrice = parseFloat(newPricing.nonMemberPrice)

    if (!newPricing.courtId || isNaN(memberPrice) || isNaN(nonMemberPrice)) {
      toast.error('Please fill all fields with valid values')
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch('/api/admin/pricing/courts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newPricing,
          memberPrice,
          nonMemberPrice,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to add pricing')
      }

      toast.success('Pricing added successfully')
      setNewPricing({
        courtId: '',
        dayOfWeek: 1,
        timeSlotStart: '08:00',
        timeSlotEnd: '09:30',
        memberPrice: '',
        nonMemberPrice: '',
      })
      fetchData()
    } catch (error: any) {
      toast.error(error.message || 'Failed to add pricing')
    } finally {
      setIsSaving(false)
    }
  }

  const handleBulkAddPricing = async () => {
    const memberPrice = parseFloat(bulkPricing.memberPrice)
    const nonMemberPrice = parseFloat(bulkPricing.nonMemberPrice)

    if (!bulkPricing.courtId || isNaN(memberPrice) || isNaN(nonMemberPrice)) {
      toast.error('Please fill all fields with valid values')
      return
    }

    setIsSaving(true)
    try {
      const promises = []

      // Create pricing rules for all days and all time slots
      for (const day of DAYS_OF_WEEK) {
        for (const slot of TIME_SLOTS) {
          promises.push(
            fetch('/api/admin/pricing/courts', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                courtId: bulkPricing.courtId,
                dayOfWeek: day.value,
                timeSlotStart: slot.start,
                timeSlotEnd: slot.end,
                memberPrice,
                nonMemberPrice,
              }),
            })
          )
        }
      }

      await Promise.all(promises)

      toast.success(`Created ${DAYS_OF_WEEK.length * TIME_SLOTS.length} pricing rules successfully`)
      setBulkPricing({
        courtId: '',
        memberPrice: '',
        nonMemberPrice: '',
      })
      fetchData()
    } catch (error: any) {
      toast.error(error.message || 'Failed to create bulk pricing')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeletePricing = async (id: string) => {
    if (!confirm('Are you sure you want to delete this pricing rule?')) {
      return
    }

    try {
      const response = await fetch(`/api/admin/pricing/courts/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete pricing')
      }

      toast.success('Pricing deleted successfully')
      fetchData()
    } catch (error) {
      toast.error('Failed to delete pricing')
    }
  }

  const handleDeleteAllCourtPricing = async (courtId: string) => {
    if (
      !confirm(
        'Are you sure you want to delete ALL pricing rules for this court? This action cannot be undone.'
      )
    ) {
      return
    }

    setIsSaving(true)
    try {
      const courtPricing = pricing.filter((p) => p.courtId === courtId)
      await Promise.all(
        courtPricing.map((p) =>
          fetch(`/api/admin/pricing/courts/${p.id}`, {
            method: 'DELETE',
          })
        )
      )

      toast.success(`Deleted ${courtPricing.length} pricing rules`)
      fetchData()
    } catch (error) {
      toast.error('Failed to delete pricing')
    } finally {
      setIsSaving(false)
    }
  }

  const handleUpdateEquipmentPrice = async (equipmentId: string) => {
    const prices = equipmentPrices[equipmentId]
    const memberPrice = parseFloat(prices.memberPrice)
    const nonMemberPrice = parseFloat(prices.nonMemberPrice)

    if (isNaN(memberPrice) || isNaN(nonMemberPrice)) {
      toast.error('Please enter valid prices')
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch(`/api/admin/equipment/${equipmentId}/pricing`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberPrice, nonMemberPrice }),
      })

      if (!response.ok) {
        throw new Error('Failed to update pricing')
      }

      toast.success('Pricing updated successfully')
      setEditingEquipment(null)
      fetchData()
    } catch (error) {
      toast.error('Failed to update pricing')
    } finally {
      setIsSaving(false)
    }
  }

  const getCourtLabel = (court: Court) => {
    return court.nameFr || court.name
  }

  const getPricingCount = (courtId: string) => {
    return pricing.filter((p) => p.courtId === courtId).length
  }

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
                Créez automatiquement toutes les règles de tarification pour un terrain (7 jours × 8 créneaux = 56 règles)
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
              <Button onClick={handleBulkAddPricing} disabled={isSaving} className="mt-4">
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Plus className="h-4 w-4 mr-2" />
                )}
                Créer 56 Règles (7 jours × 8 créneaux)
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
                  const isComplete = count === DAYS_OF_WEEK.length * TIME_SLOTS.length

                  return (
                    <div
                      key={court.id}
                      className="flex items-center justify-between rounded-lg border p-4"
                    >
                      <div>
                        <p className="font-medium">{getCourtLabel(court)}</p>
                        <p className="text-sm text-muted-foreground">
                          {count} / {DAYS_OF_WEEK.length * TIME_SLOTS.length} règles configurées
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
                            disabled={isSaving}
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
                      const slot = TIME_SLOTS.find((s) => s.start === e.target.value)
                      if (slot) {
                        setNewPricing({ ...newPricing, timeSlotStart: slot.start, timeSlotEnd: slot.end })
                      }
                    }}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot.start} value={slot.start}>
                        {slot.label}
                      </option>
                    ))}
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
              <Button onClick={handleAddPricing} disabled={isSaving} className="mt-4">
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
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
              {isLoading ? (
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
              {isLoading ? (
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
                              disabled={isSaving}
                            >
                              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setEditingEquipment(null)
                                fetchData()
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
