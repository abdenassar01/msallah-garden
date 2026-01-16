'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { DollarSign, Trash2, Edit, Loader2, Plus } from 'lucide-react'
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
    timeSlotStart: '09:00',
    timeSlotEnd: '10:00',
    memberPrice: '',
    nonMemberPrice: '',
  })

  // Equipment editing
  const [editingEquipment, setEditingEquipment] = useState<string | null>(null)
  const [equipmentPrices, setEquipmentPrices] = useState<Record<string, { memberPrice: string; nonMemberPrice: string }>>({})

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      // Fetch courts
      const courtsRes = await fetch('/api/courts')
      if (courtsRes.ok) {
        const courtsData = await courtsRes.json()
        setCourts(courtsData || [])
      }

      // Fetch pricing
      const pricingRes = await fetch('/api/admin/pricing/courts')
      if (pricingRes.ok) {
        const pricingData = await pricingRes.json()
        setPricing(pricingData.pricing || [])
      }

      // Fetch equipment
      const equipRes = await fetch('/api/admin/pricing/equipment')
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
        timeSlotStart: '09:00',
        timeSlotEnd: '10:00',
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
          {/* Add New Pricing */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-primary" />
                Ajouter une Règle de Tarification
              </CardTitle>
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
                        {court.name} ({court.type})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Jour</Label>
                  <select
                    value={newPricing.dayOfWeek}
                    onChange={(e) => setNewPricing({ ...newPricing, dayOfWeek: parseInt(e.target.value) })}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  >
                    {DAYS_OF_WEEK.map((day) => (
                      <option key={day.value} value={day.value}>
                        {day.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label>Début</Label>
                    <Input
                      type="time"
                      value={newPricing.timeSlotStart}
                      onChange={(e) => setNewPricing({ ...newPricing, timeSlotStart: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Fin</Label>
                    <Input
                      type="time"
                      value={newPricing.timeSlotEnd}
                      onChange={(e) => setNewPricing({ ...newPricing, timeSlotEnd: e.target.value })}
                    />
                  </div>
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
                  Aucune règle de tarification trouvée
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
                        <TableCell>{rule.court.name}</TableCell>
                        <TableCell>{DAYS_OF_WEEK[rule.dayOfWeek].label}</TableCell>
                        <TableCell>{rule.timeSlotStart} - {rule.timeSlotEnd}</TableCell>
                        <TableCell className="text-green-600 font-medium">{rule.memberPrice.toFixed(2)} DH</TableCell>
                        <TableCell className="text-blue-600 font-medium">{rule.nonMemberPrice.toFixed(2)} DH</TableCell>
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
                    const prices = equipmentPrices[item.id] || { memberPrice: '', nonMemberPrice: '' }

                    return (
                      <div key={item.id} className="flex items-center justify-between rounded-lg border p-4">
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
                                // Reset prices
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
                              <p className="font-bold text-blue-600">{item.nonMemberPrice.toFixed(2)} DH</p>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingEquipment(item.id)}
                            >
                              <Edit className="h-4 w-4" />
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
