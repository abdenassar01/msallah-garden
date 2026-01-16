'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { FileText, Plus, Pencil, Trash2, Eye, EyeOff, Loader2 } from 'lucide-react'

interface ContentPage {
  id: string
  slug: string
  title: string
  titleFr: string
  content: string
  contentType: string
  isActive: boolean
  updatedAt: string
}

export default function AdminContentPage() {
  const [contentPages, setContentPages] = useState<ContentPage[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingPage, setEditingPage] = useState<ContentPage | null>(null)
  const [formData, setFormData] = useState({
    slug: '',
    title: '',
    titleFr: '',
    content: '',
    contentType: 'html',
    isActive: true,
  })

  useEffect(() => {
    fetchContentPages()
  }, [])

  const fetchContentPages = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/admin/content')
      const data = await response.json()
      setContentPages(data)
    } catch (error) {
      toast.error('Failed to load content pages')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = () => {
    setEditingPage(null)
    setFormData({
      slug: '',
      title: '',
      titleFr: '',
      content: '',
      contentType: 'html',
      isActive: true,
    })
    setIsDialogOpen(true)
  }

  const handleEdit = (page: ContentPage) => {
    setEditingPage(page)
    setFormData({
      slug: page.slug,
      title: page.title,
      titleFr: page.titleFr,
      content: page.content,
      contentType: page.contentType,
      isActive: page.isActive,
    })
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (!formData.slug || !formData.title || !formData.titleFr || !formData.content) {
      toast.error('Please fill in all required fields')
      return
    }

    setIsSaving(true)
    try {
      const url = editingPage
        ? `/api/admin/content/${editingPage.id}`
        : '/api/admin/content'

      const method = editingPage ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to save content page')
      }

      toast.success(editingPage ? 'Content page updated successfully' : 'Content page created successfully')
      setIsDialogOpen(false)
      fetchContentPages()
      } catch (error: unknown) {
        toast.error((error instanceof Error ? error.message : 'Failed to save content page') || 'Failed to save content page')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this content page?')) return

    try {
      const response = await fetch(`/api/admin/content/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete content page')
      }

      toast.success('Content page deleted successfully')
      fetchContentPages()
    } catch (error) {
      toast.error('Failed to delete content page')
    }
  }

  const handleToggleActive = async (page: ContentPage) => {
    try {
      const response = await fetch(`/api/admin/content/${page.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...page, isActive: !page.isActive }),
      })

      if (!response.ok) {
        throw new Error('Failed to update content page')
      }

      toast.success(`Content page ${page.isActive ? 'deactivated' : 'activated'} successfully`)
      fetchContentPages()
    } catch (error) {
      toast.error('Failed to update content page')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestion du Contenu</h1>
          <p className="text-muted-foreground">Gérez le contenu dynamique du site</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Ajouter une Page
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Pages de Contenu
          </CardTitle>
          <CardDescription>Créez et modifiez les pages de contenu du site</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : contentPages.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Aucune page de contenu configurée
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Slug</TableHead>
                  <TableHead>Titre (FR)</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Dernière mise à jour</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contentPages.map((page) => (
                  <TableRow key={page.id}>
                    <TableCell className="font-mono text-sm">{page.slug}</TableCell>
                    <TableCell>{page.titleFr}</TableCell>
                    <TableCell>
                      <span className="rounded-full bg-secondary px-2 py-1 text-xs">
                        {page.contentType}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`rounded-full px-2 py-1 text-xs ${
                          page.isActive
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {page.isActive ? 'Actif' : 'Inactif'}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(page.updatedAt).toLocaleDateString('fr-FR')}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleToggleActive(page)}
                        >
                          {page.isActive ? (
                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <Eye className="h-4 w-4 text-green-600" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(page)}
                        >
                          <Pencil className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(page.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPage ? 'Modifier la Page' : 'Nouvelle Page'}
            </DialogTitle>
            <DialogDescription>
              {editingPage
                ? 'Modifiez les informations de la page'
                : 'Créez une nouvelle page de contenu'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="slug">Slug *</Label>
              <Input
                id="slug"
                placeholder="ex: regulations, stadium-info"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                disabled={!!editingPage}
              />
              <p className="text-xs text-muted-foreground">
                Identifiant unique utilisé dans l&apos;URL (lettres minuscules, nombres et tirets)
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Titre (Anglais) *</Label>
                <Input
                  id="title"
                  placeholder="Content Title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="titleFr">Titre (Français) *</Label>
                <Input
                  id="titleFr"
                  placeholder="Titre du contenu"
                  value={formData.titleFr}
                  onChange={(e) => setFormData({ ...formData, titleFr: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contentType">Type de Contenu</Label>
              <Select
                value={formData.contentType}
                onValueChange={(value) => setFormData({ ...formData, contentType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="html">HTML</SelectItem>
                  <SelectItem value="markdown">Markdown</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Contenu *</Label>
              <Textarea
                id="content"
                placeholder={formData.contentType === 'html' ? '<p>Your HTML content here...</p>' : 'Your markdown content here...'}
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={10}
                className="font-mono text-sm"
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
                Page active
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
