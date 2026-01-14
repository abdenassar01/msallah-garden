'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { Upload, Image as ImageIcon, Trash2, Eye, EyeOff, Loader2, Plus } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface GalleryImage {
  id: string
  title: string
  description: string | null
  category: string
  imagePath: string
  order: number
  isVisible: boolean
  createdAt: string
}

export default function AdminGalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [filterCategory, setFilterCategory] = useState<string>('')

  // Form state
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<'courts' | 'equipment' | 'action' | 'facility'>('courts')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetchImages()
  }, [filterCategory])

  const fetchImages = async () => {
    setIsLoading(true)
    try {
      const url = filterCategory
        ? `/api/admin/gallery?category=${filterCategory}`
        : '/api/admin/gallery'
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error('Failed to fetch gallery images')
      }

      const data = await response.json()
      setImages(data.images || [])
    } catch (error) {
      console.error('Error fetching images:', error)
      toast.error('Failed to load gallery images')
    } finally {
      setIsLoading(false)
    }
  }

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

  const handleUpload = async () => {
    if (!file || !title || !category) {
      toast.error('Please fill all required fields')
      return
    }

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('title', title)
      formData.append('description', description)
      formData.append('category', category)

      const response = await fetch('/api/admin/gallery/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Failed to upload image')
      }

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

      fetchImages()
    } catch (error) {
      console.error('Error uploading image:', error)
      toast.error('Failed to upload image')
    } finally {
      setIsUploading(false)
    }
  }

  const handleToggleVisibility = async (id: string, visible: boolean) => {
    try {
      const response = await fetch(`/api/admin/gallery/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isVisible: visible }),
      })

      if (!response.ok) {
        throw new Error('Failed to update image')
      }

      toast.success(`Image ${visible ? 'shown' : 'hidden'}`)
      fetchImages()
    } catch (error) {
      console.error('Error updating image:', error)
      toast.error('Failed to update image')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this image?')) {
      return
    }

    try {
      const response = await fetch(`/api/admin/gallery/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete image')
      }

      toast.success('Image deleted successfully')
      fetchImages()
    } catch (error) {
      console.error('Error deleting image:', error)
      toast.error('Failed to delete image')
    }
  }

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
              disabled={isUploading || !file || !title}
              className="w-full"
            >
              {isUploading ? (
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
                  className="group relative rounded-lg border overflow-hidden"
                >
                  <img
                    src={image.imagePath}
                    alt={image.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button
                      size="icon-sm"
                      variant="secondary"
                      onClick={() => handleToggleVisibility(image.id, !image.isVisible)}
                      title={image.isVisible ? 'Masquer' : 'Afficher'}
                    >
                      {image.isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="destructive"
                      onClick={() => handleDelete(image.id)}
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
