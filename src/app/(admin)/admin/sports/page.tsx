'use client'

import { useState, useRef } from 'react'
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
import { Trophy, Plus, Pencil, Trash2, Eye, EyeOff, Loader2, Upload, X } from 'lucide-react'
import { useForm } from '@tanstack/react-form'
import { useAdminSports, useCreateSport, useUpdateSport, useDeleteSport } from '@/lib/hooks/use-rules'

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
  const { data: sportTypes = [], isLoading } = useAdminSports()
  const createSport = useCreateSport()
  const updateSport = useUpdateSport()
  const deleteSport = useDeleteSport()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingSport, setEditingSport] = useState<SportType | null>(null)
  const [iconFile, setIconFile] = useState<File | null>(null)
  const [iconPreview, setIconPreview] = useState<string | null>(null)
  const [iconUploadedUrl, setIconUploadedUrl] = useState<string>('')
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const form = useForm({
    defaultValues: {
      name: '',
      nameFr: '',
      description: '',
      isActive: true,
      displayOrder: 0,
    },
    onSubmit: async ({ value }) => {
      if (!value.name || !value.nameFr) {
        return
      }

      const finalIconUrl = iconUploadedUrl || (editingSport?.icon || '')

      const payload = {
        ...value,
        icon: finalIconUrl || null,
      }

      if (editingSport) {
        updateSport.mutate({ id: editingSport.id, data: payload })
      } else {
        createSport.mutate(payload)
      }

      setIsDialogOpen(false)
    },
  })

  const handleCreate = () => {
    setEditingSport(null)
    form.reset()
    form.setFieldValue('displayOrder', sportTypes.length > 0 ? Math.max(...sportTypes.map((s: SportType) => s.displayOrder)) + 1 : 0)
    setIconFile(null)
    setIconPreview(null)
    setIconUploadedUrl('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    setIsDialogOpen(true)
  }

  const handleEdit = (sport: SportType) => {
    setEditingSport(sport)
    form.setFieldValue('name', sport.name)
    form.setFieldValue('nameFr', sport.nameFr)
    form.setFieldValue('description', sport.description || '')
    form.setFieldValue('isActive', sport.isActive)
    form.setFieldValue('displayOrder', sport.displayOrder)
    setIconPreview(sport.icon || null)
    setIconUploadedUrl('')
    setIconFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    setIsDialogOpen(true)
  }

  const handleIconUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      return
    }

    setIsUploading(true)
    try {
      const uploadFormData = new FormData()
      uploadFormData.append('file', file)
      uploadFormData.append('folder', 'sports-icons')

      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: uploadFormData,
      })

      if (!response.ok) {
        throw new Error('Echec du telechargement de l\'image')
      }

      const data = await response.json()
      setIconUploadedUrl(data.url)
      setIconPreview(data.url)
      setIconFile(file)
    } catch (error) {
      console.error('Erreur lors du telechargement de l\'icone:', error)
    } finally {
      setIsUploading(false)
    }
  }

  const handleIconChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleIconUpload(file)
    }
  }

  const handleRemoveIcon = () => {
    setIconUploadedUrl('')
    setIconPreview(null)
    setIconFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDelete = (id: string, name: string) => {
    if (!confirm('Etes-vous sur de vouloir supprimer ' + name + ' ?')) {
      return
    }
    deleteSport.mutate(id)
  }

  const handleToggleActive = (sport: SportType) => {
    updateSport.mutate({
      id: sport.id,
      data: { ...sport, isActive: !sport.isActive },
    })
  }

  const getSportIcon = (icon: string | null) => {
    if (icon && icon.startsWith('/')) {
      return (
        <img
          src={icon}
          alt="Icône du sport"
          className="h-8 w-8 object-contain"
          onError={(e) => {
            e.currentTarget.src = '/placeholder-icon.png'
          }}
        />
      )
    }
    return <Trophy className="h-8 w-8" />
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
          sportTypes.map((sport: SportType) => (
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
                      onClick={() => handleDelete(sport.id, sport.nameFr)}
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

          <form
            onSubmit={(e) => {
              e.preventDefault()
              form.handleSubmit()
            }}
          >
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <form.Field
                  name="name"
                  children={(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Nom (Anglais) *</Label>
                      <Input
                        id={field.name}
                        placeholder="Tennis"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                      />
                    </div>
                  )}
                />

                <form.Field
                  name="nameFr"
                  children={(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Nom (Français) *</Label>
                      <Input
                        id={field.name}
                        placeholder="Tennis"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                      />
                    </div>
                  )}
                />
              </div>

              <form.Field
                name="description"
                children={(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Description</Label>
                    <Textarea
                      id={field.name}
                      placeholder="Description du sport..."
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      rows={3}
                    />
                  </div>
                )}
              />

              <div className="space-y-2">
                <Label>Icône du Sport</Label>
                <div className="flex items-center gap-4">
                  {iconPreview ? (
                    <div className="relative h-20 w-20 rounded-lg border overflow-hidden">
                      <img
                        src={iconPreview}
                        alt="Aperçu de l'icône"
                        className="h-full w-full object-contain bg-secondary"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-1 right-1 h-6 w-6"
                        onClick={handleRemoveIcon}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <div className="h-20 w-20 rounded-lg border border-dashed flex items-center justify-center">
                      <Trophy className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1">
                    <Input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleIconChange}
                      disabled={isUploading}
                      className="cursor-pointer"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      PNG, JPG, GIF jusqu&apos;à 5MB
                    </p>
                  </div>
                </div>
              </div>

              <form.Field
                name="displayOrder"
                children={(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Ordre d&apos;affichage</Label>
                    <Input
                      id={field.name}
                      type="number"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(parseInt(e.target.value) || 0)}
                    />
                  </div>
                )}
              />

              <form.Field
                name="isActive"
                children={(field) => (
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={field.name}
                      checked={field.state.value}
                      onChange={(e) => field.handleChange(e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300"
                    />
                    <Label htmlFor={field.name} className="cursor-pointer">
                      Sport actif
                    </Label>
                  </div>
                )}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={createSport.isPending || updateSport.isPending || isUploading}>
                {(createSport.isPending || updateSport.isPending) ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enregistrement...
                  </>
                ) : (
                  'Enregistrer'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
