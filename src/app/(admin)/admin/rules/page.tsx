'use client'

import { useState } from 'react'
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
import { AlertCircle, Plus, Pencil, Trash2, Eye, EyeOff, Loader2, GripVertical } from 'lucide-react'
import { useAdminRules, useCreateRule, useUpdateRule, useDeleteRule } from '@/lib/hooks/use-rules'

interface RuleSection {
  id: string
  title: string
  titleFr: string
  content: string
  type: 'REGULAR' | 'STRICT'
  listType: 'ORDERED' | 'UNORDERED'
  iconName: string | null
  iconUrl: string | null
  displayOrder: number
  isActive: boolean
}

const AVAILABLE_ICONS = [
  { name: 'Shield', label: 'Shield (General)' },
  { name: 'Clock', label: 'Clock (Time/Reservations)' },
  { name: 'AlertCircle', label: 'Alert Circle (Warning)' },
  { name: 'XCircle', label: 'X Circle (Prohibited)' },
  { name: 'Users', label: 'Users (People)' },
  { name: 'CheckCircle', label: 'Check Circle (Allowed)' },
  { name: 'Info', label: 'Info (Information)' },
  { name: 'Zap', label: 'Zap (Important)' },
]

export default function AdminRulesPage() {
  const { data: rules = [], isLoading } = useAdminRules()
  const createRule = useCreateRule()
  const updateRule = useUpdateRule()
  const deleteRule = useDeleteRule()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingRule, setEditingRule] = useState<RuleSection | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    titleFr: '',
    content: '',
    type: 'REGULAR' as 'REGULAR' | 'STRICT',
    listType: 'ORDERED' as 'ORDERED' | 'UNORDERED',
    iconName: '',
    displayOrder: 0,
    isActive: true,
  })

  const handleCreate = () => {
    setEditingRule(null)
    setFormData({
      title: '',
      titleFr: '',
      content: '',
      type: 'REGULAR',
      listType: 'ORDERED',
      iconName: '',
      displayOrder: rules.length > 0 ? Math.max(...rules.map(r => r.displayOrder)) + 1 : 0,
      isActive: true,
    })
    setIsDialogOpen(true)
  }

  const handleEdit = (rule: RuleSection) => {
    setEditingRule(rule)
    setFormData({
      title: rule.title,
      titleFr: rule.titleFr,
      content: rule.content,
      type: rule.type,
      listType: rule.listType,
      iconName: rule.iconName || '',
      displayOrder: rule.displayOrder,
      isActive: rule.isActive,
    })
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (!formData.title || !formData.titleFr || !formData.content) {
      return
    }

    if (editingRule) {
      updateRule.mutate({ id: editingRule.id, data: formData })
    } else {
      createRule.mutate(formData)
    }

    setIsDialogOpen(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this rule section?')) {
      return
    }
    deleteRule.mutate(id)
  }

  const handleToggleActive = async (rule: RuleSection) => {
    updateRule.mutate({ id: rule.id, data: { ...rule, isActive: !rule.isActive } })
  }

  const moveUp = (index: number) => {
    if (index === 0) return
    const newRules = [...rules]
    const temp = newRules[index].displayOrder
    newRules[index].displayOrder = newRules[index - 1].displayOrder
    newRules[index - 1].displayOrder = temp
    // Sort locally for display, backend update would be needed for persistence
    setRules(newRules.sort((a, b) => a.displayOrder - b.displayOrder))
  }

  const moveDown = (index: number) => {
    if (index === rules.length - 1) return
    const newRules = [...rules]
    const temp = newRules[index].displayOrder
    newRules[index].displayOrder = newRules[index + 1].displayOrder
    newRules[index + 1].displayOrder = temp
    setRules(newRules.sort((a, b) => a.displayOrder - b.displayOrder))
  }

  const setRules = (sortedRules: RuleSection[]) => {
    // This is a local state update for drag-and-drop reordering
    // In a full implementation, this would trigger a bulk update to the API
    rules.splice(0, rules.length, ...sortedRules)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Règlements</h1>
          <p className="text-muted-foreground">Manage club rules and regulations</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Add Rule Section
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-primary" />
            Rule Sections
          </CardTitle>
          <CardDescription>
            Create and manage rule sections. Drag to reorder or use the arrow buttons.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : rules.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No rule sections found. Add your first rule section to get started.
            </p>
          ) : (
            <div className="space-y-2">
              {rules.map((rule, index) => (
                <div
                  key={rule.id}
                  className={`flex items-center gap-3 p-4 rounded-lg border transition-all ${
                    !rule.isActive ? 'opacity-60 bg-secondary/30' : ''
                  } ${rule.type === 'STRICT' ? 'border-destructive/50' : ''}`}
                >
                  <GripVertical className="h-5 w-5 text-muted-foreground cursor-move" />

                  <div className="flex items-center gap-2">
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => moveUp(index)}
                      disabled={index === 0}
                    >
                      ↑
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => moveDown(index)}
                      disabled={index === rules.length - 1}
                    >
                      ↓
                    </Button>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{rule.titleFr}</span>
                      <span className="text-xs text-muted-foreground">({rule.title})</span>
                      {rule.type === 'STRICT' && (
                        <span className="px-2 py-0.5 text-xs bg-destructive text-destructive-foreground rounded-full">
                          Strict
                        </span>
                      )}
                      {rule.listType === 'ORDERED' ? (
                        <span className="px-2 py-0.5 text-xs bg-secondary rounded-full">1, 2, 3...</span>
                      ) : (
                        <span className="px-2 py-0.5 text-xs bg-secondary rounded-full">• bullets</span>
                      )}
                      {!rule.isActive && (
                        <span className="px-2 py-0.5 text-xs bg-gray-200 text-gray-700 rounded-full">Hidden</span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                      {rule.content.substring(0, 100)}...
                    </p>
                  </div>

                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleToggleActive(rule)}
                    >
                      {rule.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(rule)}
                    >
                      <Pencil className="h-4 w-4 text-blue-600" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(rule.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingRule ? 'Edit Rule Section' : 'New Rule Section'}
            </DialogTitle>
            <DialogDescription>
              {editingRule
                ? 'Edit the rule section information'
                : 'Add a new rule section to the regulations page'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title (English) *</Label>
                <Input
                  id="title"
                  placeholder="Reservations"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="titleFr">Title (French) *</Label>
                <Input
                  id="titleFr"
                  placeholder="Réservations"
                  value={formData.titleFr}
                  onChange={(e) => setFormData({ ...formData, titleFr: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <select
                  id="type"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as 'REGULAR' | 'STRICT' })}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="REGULAR">Regular (Blue)</option>
                  <option value="STRICT">Strict (Red)</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="listType">List Type</Label>
                <select
                  id="listType"
                  value={formData.listType}
                  onChange={(e) => setFormData({ ...formData, listType: e.target.value as 'ORDERED' | 'UNORDERED' })}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="ORDERED">Ordered (1, 2, 3...)</option>
                  <option value="UNORDERED">Unordered (• bullets)</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="displayOrder">Display Order</Label>
                <Input
                  id="displayOrder"
                  type="number"
                  value={formData.displayOrder}
                  onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="iconName">Icon</Label>
              <select
                id="iconName"
                value={formData.iconName}
                onChange={(e) => setFormData({ ...formData, iconName: e.target.value })}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                <option value="">None</option>
                {AVAILABLE_ICONS.map(icon => (
                  <option key={icon.name} value={icon.name}>
                    {icon.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Content (Markdown) *</Label>
              <Textarea
                id="content"
                placeholder={`- First rule item&#10;- Second rule item&#10;- Third rule item`}
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={10}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Use markdown format. For ordered lists, use "- Item". The list type will be applied automatically.
              </p>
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
                Section visible on page
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={createRule.isPending || updateRule.isPending}>
              {(createRule.isPending || updateRule.isPending) ? (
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
