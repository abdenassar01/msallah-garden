'use client'

import { useState, useEffect } from 'react'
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
import { Trophy, Plus, Pencil, Trash2, Eye, EyeOff, Loader2, LucideSplitSquareHorizontal } from 'lucide-react'

interface SportType {
  id: string
  name: string
  nameFr: string
  description: string | null
  icon: string | null
  isActive: boolean
  displayOrder: number
  _count: { courts: number }
}

export default function AdminSportsPage() {
  const [sportTypes, setSportTypes] = useState<SportType[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingSport, setEditingSport] = useState<SportType | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    nameFr: '',
    description: '',
    icon: '',
    isActive: true,
    displayOrder: 0,
  })

  useEffect(() => {
    fetchSportTypes()
  }, [])

  const fetchSportTypes = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/admin/sports')
      const data = await response.json()
      setSportTypes(data)
    } catch (error) {
      toast.error('Failed to load sport types')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = () => {
    setEditingSport(null)
    setFormData({
      name: '',
      nameFr: '',
      description: '',
      icon: '',
      isActive: true,
      displayOrder: sportTypes.length > 0 ? Math.max(...sportTypes.map(s => s.displayOrder)) + 1 : 0,
    })
    setIsDialogOpen(true)
  }

  const handleEdit = (sport: SportType) => {
    setEditingSport(sport)
    setFormData({
      name: sport.name,
      nameFr: sport.nameFr,
      description: sport.description || '',
      icon: sport.icon || '',
      isActive: sport.isActive,
      displayOrder: sport.displayOrder,
    })
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (!formData.name || !formData.nameFr) {
      toast.error('Please fill in all required fields')
      return
    }

    setIsSaving(true)
    try {
      const url = editingSport
        ? `/api/admin/sports/${editingSport.id}`
        : '/api/admin/sports'

      const method = editingSport ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to save sport type')
      }

      toast.success(editingSport ? 'Sport type updated successfully' : 'Sport type created successfully')
      setIsDialogOpen(false)
      fetchSportTypes()
    } catch (error) {
      toast.error(error?.message || 'Failed to save sport type')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/sports/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete sport type')
      }

      toast.success('Sport type deleted successfully')
      fetchSportTypes()
    } catch (error) {
      toast.error(error.message || 'Failed to delete sport type')
    }
  }

  const handleToggleActive = async (sport: SportType) => {
    try {
      const response = await fetch(`/api/admin/sports/${sport.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...sport, isActive: !sport.isActive }),
      })

      if (!response.ok) {
        throw new Error('Failed to update sport type')
      }

      toast.success(`Sport type ${sport.isActive ? 'deactivated' : 'activated'} successfully`)
      fetchSportTypes()
    } catch (error) {
      toast.error('Failed to update sport type')
    }
  }

  const getSportIcon = (icon: string | null) => {
    return <LucideSplitSquareHorizontal className="h-8 w-8" />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Sports</h1>
          <p className="text-muted-foreground">Configurez les types de sports disponibles</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Ajouter un Sport
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <div className="col-span-full flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : sportTypes.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <Trophy className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Aucun type de sport configuré</p>
            <p className="text-sm text-muted-foreground mt-2">
              Ajoutez votre premier type de sport pour commencer
            </p>
          </div>
        ) : (
          sportTypes.map((sport) => (
            <Card
              key={sport.id}
              className={`relative transition-all ${
                !sport.isActive ? 'opacity-60' : ''
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      {getSportIcon(sport.icon)}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{sport.nameFr}</CardTitle>
                      <CardDescription className="text-xs">{sport.name}</CardDescription>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleToggleActive(sport)}
                    >
                      {sport.isActive ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-green-600" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(sport)}
                    >
                      <Pencil className="h-4 w-4 text-blue-600" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete ${sport.nameFr}?`)) {
                          handleDelete(sport.id)
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {sport.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {sport.description}
                  </p>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {sport._count.courts} terrain(s)
                  </span>
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${
                      sport.isActive
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {sport.isActive ? 'Actif' : 'Inactif'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>Ordre d&apos;affichage:</span>
                  <span className="font-medium">{sport.displayOrder}</span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingSport ? 'Modifier le Sport' : 'Nouveau Sport'}
            </DialogTitle>
            <DialogDescription>
              {editingSport
                ? 'Modifiez les informations du type de sport'
                : 'Ajoutez un nouveau type de sport'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom (Anglais) *</Label>
                <Input
                  id="name"
                  placeholder="Tennis"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nameFr">Nom (Français) *</Label>
                <Input
                  id="nameFr"
                  placeholder="Tennis"
                  value={formData.nameFr}
                  onChange={(e) => setFormData({ ...formData, nameFr: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Description du sport..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="icon">Icône</Label>
              <Input
                id="icon"
                placeholder="lucide icon name or URL"
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Nom de l&apos;icône Lucide ou URL de l&apos;image
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="displayOrder">Ordre d&apos;affichage</Label>
              <Input
                id="displayOrder"
                type="number"
                value={formData.displayOrder}
                onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })}
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="isActive" className="cursor-pointer">
                Sport actif
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                'Enregistrer'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
