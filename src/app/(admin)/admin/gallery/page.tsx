'use client'

import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import Image from 'next/image'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { Upload, Image as ImageIcon, Trash2, Eye, EyeOff, Loader2, Plus } from 'lucide-react'
import { api } from '@/lib/api'

interface GalleryImage {
  id: string
  title: string
  description: string | null
  category: string
  imagePath: string
  imageUrl?: string
  order: number
  isVisible: boolean
  createdAt: string
}

interface GalleryImagesResponse {
  images: GalleryImage[]
}

// Query keys factory
const galleryKeys = {
  all: ['admin', 'gallery'] as const,
  lists: (category: string) => [...galleryKeys.all, 'list', category] as const,
}

// API functions
async function fetchGalleryImages(category: string): Promise<GalleryImage[]> {
  const url = category ? `/api/admin/gallery?category=${category}` : '/api/admin/gallery'
  const response = await api.get<GalleryImagesResponse>(url)
  return response.images || []
}

async function uploadGalleryImage(data: FormData) {
  return api.post('/api/admin/gallery/upload', data)
}

async function updateGalleryImage(id: string, data: Partial<GalleryImage>) {
  return api.put(`/api/admin/gallery/${id}`, data)
}

async function deleteGalleryImage(id: string) {
  return api.delete(`/api/admin/gallery/${id}`)
}

export default function AdminGalleryPage() {
  const queryClient = useQueryClient()
  const [filterCategory, setFilterCategory] = useState<string>('')

  // Form state
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<'courts' | 'equipment' | 'action' | 'facility'>('courts')
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Fetch gallery images with React Query
  const { data: images = [], isLoading } = useQuery({
    queryKey: galleryKeys.lists(filterCategory),
    queryFn: () => fetchGalleryImages(filterCategory),
  })

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: uploadGalleryImage,
    onSuccess: () => {
      toast.success('Image uploaded successfully')
      // Reset form
      setFile(null)
      setPreview(null)
      setTitle('')
      setDescription('')
      setCategory('courts')
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      queryClient.invalidateQueries({ queryKey: galleryKeys.all })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to upload image')
    },
  })

  // Toggle visibility mutation
  const toggleMutation = useMutation({
    mutationFn: (data: { id: string; visible: boolean }) => {
      return updateGalleryImage(data.id, { isVisible: data.visible })
    },
    onSuccess: (_, variables) => {
      toast.success(`Image ${variables.visible ? 'shown' : 'hidden'}`)
      queryClient.invalidateQueries({ queryKey: galleryKeys.all })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update image')
    },
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: deleteGalleryImage,
    onSuccess: () => {
      toast.success('Image deleted successfully')
      queryClient.invalidateQueries({ queryKey: galleryKeys.all })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete image')
    },
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    if (!selectedFile.type.startsWith('image/')) {
      toast.error('Please select an image file')
      return
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB')
      return
    }

    setFile(selectedFile)

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreview(reader.result as string)
    }
    reader.readAsDataURL(selectedFile)
  }

  const handleUpload = () => {
    if (!file || !title || !category) {
      toast.error('Please fill all required fields')
      return
    }

    const formData = new FormData()
    formData.append('file', file)
    formData.append('title', title)
    formData.append('description', description)
    formData.append('category', category)

    uploadMutation.mutate(formData)
  }

  const handleToggleVisibility = (id: string, visible: boolean) => {
    toggleMutation.mutate({ id, visible })
  }

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to delete this image?')) {
      return
    }
    deleteMutation.mutate(id)
  }

  const isMutating = uploadMutation.isPending || toggleMutation.isPending || deleteMutation.isPending

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gestion de la Galerie</h1>
        <p className="text-muted-foreground">Gérez les images de la galerie</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upload Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-primary" />
              Ajouter une Image
            </CardTitle>
            <CardDescription>Uploadez une nouvelle image dans la galerie</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="file">Image *</Label>
              <Input
                ref={fileInputRef}
                id="file"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
              />
            </div>

            {preview && (
              <div className="rounded-lg border overflow-hidden">
                <img src={preview} alt="Preview" className="w-full max-h-64 object-cover" />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="title">Titre *</Label>
              <Input
                id="title"
                placeholder="Ex: Terrain Central"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Description de l'image..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Catégorie *</Label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                <option value="courts">Terrains</option>
                <option value="equipment">Équipements</option>
                <option value="action">Action</option>
                <option value="facility">Installations</option>
              </select>
            </div>

            <Button
              onClick={handleUpload}
              disabled={uploadMutation.isPending || !file || !title}
              className="w-full"
            >
              {uploadMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Upload en cours...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Uploader l'Image
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Filter */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-primary" />
              Filtres
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Catégorie</Label>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={filterCategory === '' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterCategory('')}
                >
                  Toutes
                </Button>
                <Button
                  variant={filterCategory === 'courts' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterCategory('courts')}
                >
                  Terrains
                </Button>
                <Button
                  variant={filterCategory === 'equipment' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterCategory('equipment')}
                >
                  Équipements
                </Button>
                <Button
                  variant={filterCategory === 'action' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterCategory('action')}
                >
                  Action
                </Button>
                <Button
                  variant={filterCategory === 'facility' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterCategory('facility')}
                >
                  Installations
                </Button>
              </div>
            </div>

            <div className="rounded-lg bg-secondary/50 p-4">
              <p className="text-sm font-medium">{images.length} image(s)</p>
              <p className="text-xs text-muted-foreground">
                {filterCategory ? `Catégorie: ${filterCategory}` : 'Toutes catégories'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Images Table */}
      <Card>
        <CardHeader>
          <CardTitle>Images de la Galerie</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : images.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Aucune image trouvée
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {images.map((image) => (
                <div
                  key={image.id}
                  className="group relative rounded-lg border overflow-hidden aspect-video"
                >
                  <Image
                    src={image.imageUrl || image.imagePath}
                    alt={image.title}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button
                      size="icon-sm"
                      variant="secondary"
                      onClick={() => handleToggleVisibility(image.id, !image.isVisible)}
                      disabled={isMutating}
                      title={image.isVisible ? 'Masquer' : 'Afficher'}
                    >
                      {image.isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="destructive"
                      onClick={() => handleDelete(image.id)}
                      disabled={isMutating}
                      title="Supprimer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="p-3">
                    <p className="font-medium truncate">{image.title}</p>
                    <p className="text-xs text-muted-foreground">{image.category}</p>
                    {!image.isVisible && (
                      <span className="text-xs text-red-500">Masqué</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
