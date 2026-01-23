'use client'

import { useState, useRef, useEffect } from 'react'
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
import { Package, Plus, Pencil, Trash2, Eye, EyeOff, Loader2, X, Image as ImageIcon } from 'lucide-react'
import { useForm } from '@tanstack/react-form'
import { useAdminEquipment, useCreateEquipment, useUpdateEquipment, useDeleteEquipment } from '@/lib/hooks/use-rules'

interface Equipment {
  id: string
  name: string
  description: string | null
  category: 'BALLS' | 'RACKET' | 'ACCESSORIES'
  totalQuantity: number
  availableQuantity: number
  memberPrice: number
  nonMemberPrice: number
  imageUrl: string | null
  createdAt: string
  _count: { rentals: number }
}

export default function AdminEquipmentPage() {
  const { data: equipment = [], isLoading } = useAdminEquipment()
  const createEquipment = useCreateEquipment()
  const updateEquipment = useUpdateEquipment()
  const deleteEquipment = useDeleteEquipment()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Equipment | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageUploadedUrl, setImageUploadedUrl] = useState<string>('')
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const form = useForm({
    defaultValues: {
      name: '',
      description: '',
      category: 'BALLS' as 'BALLS' | 'RACKET' | 'ACCESSORIES',
      totalQuantity: 0,
      memberPrice: 0,
      nonMemberPrice: 0,
    },
    onSubmit: async ({ value }) => {
      if (!value.name || !value.category) {
        return
      }

      const formData = new FormData()
      formData.append('name', value.name)
      formData.append('description', value.description)
      formData.append('category', value.category)
      formData.append('totalQuantity', value.totalQuantity.toString())
      formData.append('memberPrice', value.memberPrice.toString())
      formData.append('nonMemberPrice', value.nonMemberPrice.toString())

      // Add uploaded image URL if available
      const finalImageUrl = imageUploadedUrl || (editingItem?.imageUrl || '')
      if (finalImageUrl) {
        formData.append('imageUrl', finalImageUrl)
      }

      if (editingItem) {
        formData.append('availableQuantity', editingItem.availableQuantity.toString())
        updateEquipment.mutate({ id: editingItem.id, data: formData })
      } else {
        createEquipment.mutate(formData)
      }

      setIsDialogOpen(false)
    },
  })

  const handleCreate = () => {
    setEditingItem(null)
    form.reset()
    setImageFile(null)
    setImagePreview(null)
    setImageUploadedUrl('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    setIsDialogOpen(true)
  }

  const handleEdit = (item: Equipment) => {
    setEditingItem(item)
    form.setFieldValue('name', item.name)
    form.setFieldValue('description', item.description || '')
    form.setFieldValue('category', item.category)
    form.setFieldValue('totalQuantity', item.totalQuantity)
    form.setFieldValue('memberPrice', Number(item.memberPrice))
    form.setFieldValue('nonMemberPrice', Number(item.nonMemberPrice))
    setImagePreview(item.imageUrl || null)
    setImageUploadedUrl('')
    setImageFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    setIsDialogOpen(true)
  }

  const handleImageUpload = async (file: File) => {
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
      uploadFormData.append('folder', 'equipment-images')

      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: uploadFormData,
      })

      if (!response.ok) {
        throw new Error('Échec du téléchargement de l\'image')
      }

      const data = await response.json()
      setImageUploadedUrl(data.url)
      setImagePreview(data.url)
      setImageFile(file)
    } catch (error) {
      console.error('Erreur lors du téléchargement de l\'image:', error)
    } finally {
      setIsUploading(false)
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleImageUpload(file)
    }
  }

  const handleRemoveImage = () => {
    setImageUploadedUrl('')
    setImagePreview(null)
    setImageFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer ${name} ?`)) {
      return
    }
    deleteEquipment.mutate(id)
  }

  const handleToggleAvailability = async (item: Equipment) => {
    const newAvailableQuantity = item.availableQuantity > 0 ? 0 : item.totalQuantity

    const formData = new FormData()
    formData.append('name', item.name)
    formData.append('description', item.description || '')
    formData.append('category', item.category)
    formData.append('totalQuantity', item.totalQuantity.toString())
    formData.append('availableQuantity', newAvailableQuantity.toString())
    formData.append('memberPrice', item.memberPrice.toString())
    formData.append('nonMemberPrice', item.nonMemberPrice.toString())
    if (item.imageUrl) {
      formData.append('imageUrl', item.imageUrl)
    }

    updateEquipment.mutate({ id: item.id, data: formData })
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'BALLS':
        return 'bg-green-100 text-green-700'
      case 'RACKET':
        return 'bg-blue-100 text-blue-700'
      case 'ACCESSORIES':
        return 'bg-purple-100 text-purple-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'BALLS':
        return 'Balles'
      case 'RACKET':
        return 'Raquettes'
      case 'ACCESSORIES':
        return 'Accessoires'
      default:
        return category
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Équipements</h1>
          <p className="text-muted-foreground">Gérer les équipements de location et le stock</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Ajouter un Équipement
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <div className="col-span-full flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : equipment.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Aucun équipement dans l'inventaire</p>
            <p className="text-sm text-muted-foreground mt-2">
              Ajoutez votre premier équipement pour commencer
            </p>
          </div>
        ) : (
          equipment.map((item: Equipment) => (
            <Card
              key={item.id}
              className={`relative transition-all ${
                item.availableQuantity === 0 ? 'opacity-60' : ''
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-contain p-1"
                          onError={(e) => {
                            e.currentTarget.src = ''
                          }}
                        />
                      ) : (
                        <Package className="h-6 w-6" />
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{item.name}</CardTitle>
                      <CardDescription className="text-xs">{getCategoryLabel(item.category)}</CardDescription>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleToggleAvailability(item)}
                      title={item.availableQuantity > 0 ? 'Désactiver' : 'Activer'}
                    >
                      {item.availableQuantity > 0 ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-green-600" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(item)}
                    >
                      <Pencil className="h-4 w-4 text-blue-600" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(item.id, item.name)}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {item.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {item.description}
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${getCategoryColor(item.category)}`}
                  >
                    {getCategoryLabel(item.category)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {item.availableQuantity}/{item.totalQuantity} disponible(s)
                  </span>
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${
                      item.availableQuantity > 0
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {item.availableQuantity > 0 ? 'En Stock' : 'Rupture de Stock'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-green-600 font-medium">{Number(item.memberPrice).toFixed(2)} DH (membre)</span>
                  <span className="text-blue-600 font-medium">{Number(item.nonMemberPrice).toFixed(2)} DH</span>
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
              {editingItem ? 'Modifier l\'Équipement' : 'Nouvel Équipement'}
            </DialogTitle>
            <DialogDescription>
              {editingItem
                ? 'Modifier les informations de l\'équipement'
                : 'Ajouter un nouvel équipement à votre inventaire'}
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              form.handleSubmit()
            }}
          >
            <div className="space-y-4 py-4">
              <form.Field
                name="name"
                children={(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Nom de l'Équipement *</Label>
                    <Input
                      id={field.name}
                      placeholder="Balles de Tennis (pack de 3)"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                  </div>
                )}
              />

              <form.Field
                name="description"
                children={(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Description</Label>
                    <Textarea
                      id={field.name}
                      placeholder="Description de l'équipement..."
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      rows={3}
                    />
                  </div>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <form.Field
                  name="category"
                  children={(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Catégorie *</Label>
                      <select
                        id={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value as 'BALLS' | 'RACKET' | 'ACCESSORIES')}
                        className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                      >
                        <option value="BALLS">Balles</option>
                        <option value="RACKET">Raquettes</option>
                        <option value="ACCESSORIES">Accessoires</option>
                      </select>
                    </div>
                  )}
                />

                <form.Field
                  name="totalQuantity"
                  children={(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Quantité Totale *</Label>
                      <Input
                        id={field.name}
                        type="number"
                        min="0"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(parseInt(e.target.value) || 0)}
                      />
                    </div>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <form.Field
                  name="memberPrice"
                  children={(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Prix Membre (DH) *</Label>
                      <Input
                        id={field.name}
                        type="number"
                        min="0"
                        step="0.01"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(parseFloat(e.target.value) || 0)}
                      />
                    </div>
                  )}
                />

                <form.Field
                  name="nonMemberPrice"
                  children={(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Prix Non-Membre (DH) *</Label>
                      <Input
                        id={field.name}
                        type="number"
                        min="0"
                        step="0.01"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(parseFloat(e.target.value) || 0)}
                      />
                    </div>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label>Image de l'Équipement</Label>
                <div className="flex items-center gap-4">
                  {imagePreview ? (
                    <div className="relative h-20 w-20 rounded-lg border overflow-hidden">
                      <img
                        src={imagePreview}
                        alt="Aperçu de l'équipement"
                        className="h-full w-full object-contain bg-secondary"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-1 right-1 h-6 w-6"
                        onClick={handleRemoveImage}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <div className="h-20 w-20 rounded-lg border border-dashed flex items-center justify-center">
                      <ImageIcon className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1">
                    <Input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      disabled={isUploading}
                      className="cursor-pointer"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      PNG, JPG, GIF jusqu'à 5MB
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={createEquipment.isPending || updateEquipment.isPending || isUploading}>
                {(createEquipment.isPending || updateEquipment.isPending) ? (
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
