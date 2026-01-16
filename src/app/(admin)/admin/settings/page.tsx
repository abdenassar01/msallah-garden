'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { Settings, Save, Loader2, Phone, MapPin, Clock, Mail, Facebook, Instagram } from 'lucide-react'
import { api } from '@/lib/api'

interface SiteConfig {
  contact_phone?: string
  contact_address?: string
  contact_email?: string
  contact_hours?: string
  social_facebook?: string
  social_instagram?: string
  working_hours_weekdays?: string
  working_hours_saturday?: string
  working_hours_sunday?: string
}

// Query keys factory
const configKeys = {
  all: ['admin', 'config'] as const,
  current: () => [...configKeys.all, 'current'] as const,
}

// API functions
async function fetchConfig(): Promise<SiteConfig> {
  return api.get<SiteConfig>('/api/admin/config')
}

async function saveConfigToServer(configs: Array<{ key: string; value: string; type: string }>): Promise<void> {
  await api.post('/api/admin/config', { configs })
}

export default function AdminSettingsPage() {
  const queryClient = useQueryClient()

  // Fetch config with React Query
  const { data: config = {}, isLoading } = useQuery({
    queryKey: configKeys.current(),
    queryFn: fetchConfig,
  })

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async (config: SiteConfig) => {
      await saveConfigToServer([
        { key: 'contact_phone', value: config.contact_phone || '', type: 'text' },
        { key: 'contact_address', value: config.contact_address || '', type: 'text' },
        { key: 'contact_email', value: config.contact_email || '', type: 'text' },
        { key: 'contact_hours', value: config.contact_hours || '', type: 'text' },
        { key: 'social_facebook', value: config.social_facebook || '', type: 'text' },
        { key: 'social_instagram', value: config.social_instagram || '', type: 'text' },
        { key: 'working_hours_weekdays', value: config.working_hours_weekdays || '', type: 'text' },
        { key: 'working_hours_saturday', value: config.working_hours_saturday || '', type: 'text' },
        { key: 'working_hours_sunday', value: config.working_hours_sunday || '', type: 'text' },
      ])
    },
    onSuccess: () => {
      toast.success('Settings saved successfully')
      queryClient.invalidateQueries({ queryKey: configKeys.current() })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to save settings')
    },
  })

  const handleSave = () => {
    saveMutation.mutate(config)
  }

  const updateConfig = (key: keyof SiteConfig, value: string) => {
    queryClient.setQueryData<SiteConfig>(configKeys.current(), (prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Paramètres du Site</h1>
        <p className="text-muted-foreground">Gérez les informations affichées sur le site</p>
      </div>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5 text-primary" />
            Informations de Contact
          </CardTitle>
          <CardDescription>Coordonnées affichées sur le site</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contact_phone">Téléphone</Label>
              <Input
                id="contact_phone"
                placeholder="06 66 27 75 13"
                value={config.contact_phone || ''}
                onChange={(e) => updateConfig('contact_phone', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact_email">Email</Label>
              <Input
                id="contact_email"
                type="email"
                placeholder="contact@msallah-garden.com"
                value={config.contact_email || ''}
                onChange={(e) => updateConfig('contact_email', e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact_address">Adresse</Label>
            <Input
              id="contact_address"
              placeholder="29 Av. Belgique, Tanger"
              value={config.contact_address || ''}
              onChange={(e) => updateConfig('contact_address', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact_hours">Horaires Généraux (texte court)</Label>
            <Input
              id="contact_hours"
              placeholder="8h00 - 22h00, 7j/7"
              value={config.contact_hours || ''}
              onChange={(e) => updateConfig('contact_hours', e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Working Hours */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Horaires d'Ouverture Détaillés
          </CardTitle>
          <CardDescription>Horaires affichés dans la section horaires</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="working_hours_weekdays">Lundi - Vendredi</Label>
            <Input
              id="working_hours_weekdays"
              placeholder="8h00 - 22h00"
              value={config.working_hours_weekdays || ''}
              onChange={(e) => updateConfig('working_hours_weekdays', e.target.value)}
            />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="working_hours_saturday">Samedi</Label>
              <Input
                id="working_hours_saturday"
                placeholder="8h00 - 20h00"
                value={config.working_hours_saturday || ''}
                onChange={(e) => updateConfig('working_hours_saturday', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="working_hours_sunday">Dimanche</Label>
              <Input
                id="working_hours_sunday"
                placeholder="8h00 - 20h00"
                value={config.working_hours_sunday || ''}
                onChange={(e) => updateConfig('working_hours_sunday', e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Social Media */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Facebook className="h-5 w-5 text-primary" />
            Réseaux Sociaux
          </CardTitle>
          <CardDescription>Liens vers les réseaux sociaux</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="social_facebook">Facebook URL</Label>
              <Input
                id="social_facebook"
                placeholder="https://facebook.com/msallah-garden"
                value={config.social_facebook || ''}
                onChange={(e) => updateConfig('social_facebook', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="social_instagram">Instagram URL</Label>
              <Input
                id="social_instagram"
                placeholder="https://instagram.com/msallah-garden"
                value={config.social_instagram || ''}
                onChange={(e) => updateConfig('social_instagram', e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={saveMutation.isPending}
          size="lg"
        >
          {saveMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Enregistrement...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Enregistrer les Modifications
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
