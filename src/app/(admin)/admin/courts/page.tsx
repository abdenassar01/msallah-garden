'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { Circle, Plus, Pencil, Trash2, Eye, EyeOff, Loader2, Clock } from 'lucide-react'
import { api } from '@/lib/api'

interface Court {
  id: string
  name: string
  nameFr: string | null
  description: string | null
  type: 'HARD' | 'CLAY' | 'GRASS' | 'CARPET'
  surface: string | null
  lighting: boolean
  isAvailable: boolean
  openHourStart: string | null
  openHourEnd: string | null
  sportTypeId: string | null
  sportType: { id: string; name: string; nameFr: string } | null
  _count: { reservations: number }
}

interface SportType {
  id: string
  name: string
  nameFr: string
}

// Query keys factory
const courtKeys = {
  all: ['admin', 'courts'] as const,
  lists: () => [...courtKeys.all, 'list'] as const,
}

const sportTypeKeys = {
  all: ['admin', 'sports'] as const,
  lists: () => [...sportTypeKeys.all, 'list'] as const,
}

// API functions
async function fetchCourts(): Promise<Court[]> {
  return api.get<Court[]>('/api/admin/courts')
}

async function fetchSportTypes(): Promise<SportType[]> {
  return api.get<SportType[]>('/api/admin/sports')
}

async function createCourt(data: Partial<Court>) {
  return api.post('/api/admin/courts', data)
}

async function updateCourt(id: string, data: Partial<Court>) {
  return api.put(`/api/admin/courts/${id}`, data)
}

async function deleteCourt(id: string) {
  return api.delete(`/api/admin/courts/${id}`)
}

async function toggleCourtAvailable(court: Court) {
  return api.put(`/api/admin/courts/${court.id}`, { ...court, isAvailable: !court.isAvailable })
}

export default function AdminCourtsPage() {
  const queryClient = useQueryClient()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingCourt, setEditingCourt] = useState<Court | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    nameFr: '',
    description: '',
    type: 'HARD' as 'HARD' | 'CLAY' | 'GRASS' | 'CARPET',
    surface: '',
    lighting: false,
    isAvailable: true,
    openHourStart: '',
    openHourEnd: '',
    sportTypeId: '',
  })

  // Fetch courts with React Query
  const { data: courts = [], isLoading: courtsLoading } = useQuery({
    queryKey: courtKeys.lists(),
    queryFn: fetchCourts,
  })

  // Fetch sport types with React Query
  const { data: sportTypes = [] } = useQuery({
    queryKey: sportTypeKeys.lists(),
    queryFn: fetchSportTypes,
  })

  // Create/Update mutation
  const saveMutation = useMutation({
    mutationFn: (data: { court?: Court; formData: Partial<Court> }) => {
      const payload = {
        ...data.formData,
        nameFr: data.formData.nameFr || null,
        openHourStart: data.formData.openHourStart || null,
        openHourEnd: data.formData.openHourEnd || null,
        sportTypeId: data.formData.sportTypeId || null,
      }
      if (data.court) {
        return updateCourt(data.court.id, payload)
      }
      return createCourt(payload)
    },
    onSuccess: (_, variables) => {
      toast.success(variables.court ? 'Court updated successfully' : 'Court created successfully')
      setIsDialogOpen(false)
      queryClient.invalidateQueries({ queryKey: courtKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to save court')
    },
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: deleteCourt,
    onSuccess: () => {
      toast.success('Court deleted successfully')
      queryClient.invalidateQueries({ queryKey: courtKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete court')
    },
  })

  // Toggle available mutation
  const toggleMutation = useMutation({
    mutationFn: toggleCourtAvailable,
    onSuccess: (_, court) => {
      toast.success(`Court ${court.isAvailable ? 'disabled' : 'enabled'} successfully`)
      queryClient.invalidateQueries({ queryKey: courtKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update court')
    },
  })

  const handleCreate = () => {
    setEditingCourt(null)
    setFormData({
      name: '',
      nameFr: '',
      description: '',
      type: 'HARD',
      surface: '',
      lighting: false,
      isAvailable: true,
      openHourStart: '',
      openHourEnd: '',
      sportTypeId: '',
    })
    setIsDialogOpen(true)
  }

  const handleEdit = (court: Court) => {
    setEditingCourt(court)
    setFormData({
      name: court.name,
      nameFr: court.nameFr || '',
      description: court.description || '',
      type: court.type,
      surface: court.surface || '',
      lighting: court.lighting,
      isAvailable: court.isAvailable,
      openHourStart: court.openHourStart || '',
      openHourEnd: court.openHourEnd || '',
      sportTypeId: court.sportTypeId || '',
    })
    setIsDialogOpen(true)
  }

  const handleSave = () => {
    if (!formData.name) {
      toast.error('Please fill in all required fields')
      return
    }

    saveMutation.mutate({ court: editingCourt || undefined, formData })
  }

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return
    deleteMutation.mutate(id)
  }

  const handleToggleAvailable = (court: Court) => {
    toggleMutation.mutate(court)
  }

  const getCourtTypeColor = (type: string) => {
    switch (type) {
      case 'HARD':
        return 'bg-blue-100 text-blue-700'
      case 'CLAY':
        return 'bg-orange-100 text-orange-700'
      case 'GRASS':
        return 'bg-green-100 text-green-700'
      case 'CARPET':
        return 'bg-purple-100 text-purple-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const formatCourtName = (court: Court) => {
    return court.nameFr || court.name
  }

  const isLoading = courtsLoading
  const isMutating = saveMutation.isPending || deleteMutation.isPending || toggleMutation.isPending

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Terrains</h1>
          <p className="text-muted-foreground">Manage tennis courts, hours, and pricing</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Add Court
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <div className="col-span-full flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : courts.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <Circle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">No courts configured yet</p>
            <p className="text-sm text-muted-foreground mt-2">
              Add your first court to get started
            </p>
          </div>
        ) : (
          courts.map((court) => (
            <Card
              key={court.id}
              className={`relative transition-all ${
                !court.isAvailable ? 'opacity-60' : ''
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <Circle className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{formatCourtName(court)}</CardTitle>
                      <CardDescription className="text-xs">
                        {court.sportType?.nameFr || 'No sport type'}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleToggleAvailable(court)}
                      disabled={isMutating}
                    >
                      {court.isAvailable ? (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <EyeOff className="h-4 w-4 text-green-600" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(court)}
                    >
                      <Pencil className="h-4 w-4 text-blue-600" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete ${formatCourtName(court)}?`)) {
                          handleDelete(court.id, formatCourtName(court))
                        }
                      }}
                      disabled={isMutating}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {court.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {court.description}
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${getCourtTypeColor(court.type)}`}
                  >
                    {court.type}
                  </span>
                  {court.surface && (
                    <span className="text-xs text-muted-foreground">
                      {court.surface}
                    </span>
                  )}
                  {court.lighting && (
                    <span className="text-xs text-muted-foreground">Lighted</span>
                  )}
                </div>
                {court.openHourStart && court.openHourEnd && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>{court.openHourStart} - {court.openHourEnd}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {court._count.reservations} reservation(s)
                  </span>
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${
                      court.isAvailable
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {court.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent size="xl">
          <DialogHeader>
            <DialogTitle>
              {editingCourt ? 'Edit Court' : 'New Court'}
            </DialogTitle>
            <DialogDescription>
              {editingCourt
                ? 'Edit the court information'
                : 'Add a new court to your facility'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Court Name (English) *</Label>
                <Input
                  id="name"
                  placeholder="Court 1"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nameFr">Court Name (French)</Label>
                <Input
                  id="nameFr"
                  placeholder="Terrain 1"
                  value={formData.nameFr}
                  onChange={(e) => setFormData({ ...formData, nameFr: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Court description..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Court Type *</Label>
                <select
                  id="type"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as 'HARD' | 'CLAY' | 'GRASS' | 'CARPET' })}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="HARD">Hard</option>
                  <option value="CLAY">Clay</option>
                  <option value="GRASS">Grass</option>
                  <option value="CARPET">Carpet</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sportTypeId">Sport Type</Label>
                <select
                  id="sportTypeId"
                  value={formData.sportTypeId}
                  onChange={(e) => setFormData({ ...formData, sportTypeId: e.target.value })}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="">None</option>
                  {sportTypes.map((sport) => (
                    <option key={sport.id} value={sport.id}>
                      {sport.nameFr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="surface">Surface Type</Label>
              <Input
                id="surface"
                placeholder="e.g., Synthetic, Clay, Grass"
                value={formData.surface}
                onChange={(e) => setFormData({ ...formData, surface: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="openHourStart">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Opening Time
                  </div>
                </Label>
                <Input
                  id="openHourStart"
                  type="time"
                  value={formData.openHourStart}
                  onChange={(e) => setFormData({ ...formData, openHourStart: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  When can reservations start?
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="openHourEnd">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Closing Time
                  </div>
                </Label>
                <Input
                  id="openHourEnd"
                  type="time"
                  value={formData.openHourEnd}
                  onChange={(e) => setFormData({ ...formData, openHourEnd: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  When do reservations end?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="lighting"
                  checked={formData.lighting}
                  onChange={(e) => setFormData({ ...formData, lighting: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="lighting" className="cursor-pointer">
                  Has lighting
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isAvailable"
                  checked={formData.isAvailable}
                  onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="isAvailable" className="cursor-pointer">
                  Available for booking
                </Label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saveMutation.isPending}>
              {saveMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
