'use client'

import { useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Phone, Mail, MapPin, Globe, Clock, Loader2, Save } from 'lucide-react'
import { useForm } from '@tanstack/react-form'
import { useAdminContactInfo, useUpdateContactInfo } from '@/lib/hooks/use-rules'

interface ContactInfo {
  id: string
  address: string | null
  phonePrimary: string | null
  phoneSecondary: string | null
  emailPrimary: string | null
  emailSecondary: string | null
  website: string | null
  socialLinks: Record<string, string> | null
  workingHours: string | null
}

export default function AdminContactInfoPage() {
  const { data: contactInfo, isLoading } = useAdminContactInfo()
  const updateContactInfo = useUpdateContactInfo()

  const form = useForm({
    defaultValues: {
      address: '',
      phonePrimary: '',
      phoneSecondary: '',
      emailPrimary: '',
      emailSecondary: '',
      website: '',
      facebook: '',
      instagram: '',
      twitter: '',
      workingHours: '',
    },
    onSubmit: async ({ value }) => {
      const socialLinks: Record<string, string> = {}
      if (value.facebook) socialLinks.facebook = value.facebook
      if (value.instagram) socialLinks.instagram = value.instagram
      if (value.twitter) socialLinks.twitter = value.twitter

      const payload = {
        address: value.address || null,
        phonePrimary: value.phonePrimary || null,
        phoneSecondary: value.phoneSecondary || null,
        emailPrimary: value.emailPrimary || null,
        emailSecondary: value.emailSecondary || null,
        website: value.website || null,
        socialLinks: Object.keys(socialLinks).length > 0 ? socialLinks : null,
        workingHours: value.workingHours || null,
      }

      updateContactInfo.mutate(payload)
    },
  })

  // Update form when contact info loads
  useEffect(() => {
    if (contactInfo) {
      form.setFieldValue('address', contactInfo.address || '')
      form.setFieldValue('phonePrimary', contactInfo.phonePrimary || '')
      form.setFieldValue('phoneSecondary', contactInfo.phoneSecondary || '')
      form.setFieldValue('emailPrimary', contactInfo.emailPrimary || '')
      form.setFieldValue('emailSecondary', contactInfo.emailSecondary || '')
      form.setFieldValue('website', contactInfo.website || '')
      form.setFieldValue('facebook', contactInfo.socialLinks?.facebook || '')
      form.setFieldValue('instagram', contactInfo.socialLinks?.instagram || '')
      form.setFieldValue('twitter', contactInfo.socialLinks?.twitter || '')
      form.setFieldValue('workingHours', contactInfo.workingHours || '')
    }
  }, [contactInfo, form])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Contacts</h1>
          <p className="text-muted-foreground">Gérer les informations de contact du club</p>
        </div>
        <Button
          onClick={() => form.handleSubmit()}
          disabled={updateContactInfo.isPending}
        >
          {updateContactInfo.isPending ? (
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

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
          className="grid gap-6 md:grid-cols-2"
        >
          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5 text-primary" />
                Informations de Contact
              </CardTitle>
              <CardDescription>Coordonnées principales pour le club</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form.Field
                name="phonePrimary"
                children={(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Téléphone Principal *</Label>
                    <Input
                      id={field.name}
                      placeholder="06 66 27 75 13"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                  </div>
                )}
              />

              <form.Field
                name="phoneSecondary"
                children={(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Téléphone Secondaire</Label>
                    <Input
                      id={field.name}
                      placeholder="06 61 07 37 44"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                  </div>
                )}
              />

              <form.Field
                name="emailPrimary"
                children={(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Email Principal *</Label>
                    <Input
                      id={field.name}
                      type="email"
                      placeholder="contact@exemple.com"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                  </div>
                )}
              />

              <form.Field
                name="emailSecondary"
                children={(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Email Secondaire</Label>
                    <Input
                      id={field.name}
                      type="email"
                      placeholder="info@exemple.com"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                  </div>
                )}
              />

              <form.Field
                name="website"
                children={(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Site Web</Label>
                    <Input
                      id={field.name}
                      type="url"
                      placeholder="https://msallahgarden.com"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                  </div>
                )}
              />
            </CardContent>
          </Card>

          {/* Address & Hours */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Adresse et Horaires
              </CardTitle>
              <CardDescription>Emplacement et heures d'ouverture</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form.Field
                name="address"
                children={(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Adresse *</Label>
                    <Textarea
                      id={field.name}
                      placeholder="29 Av. Belgique, Tanger"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      rows={3}
                    />
                  </div>
                )}
              />

              <form.Field
                name="workingHours"
                children={(field) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Heures d'Ouverture</Label>
                    <Textarea
                      id={field.name}
                      placeholder="Lun-Ven : 8h00 - 20h00&#10;Sam-Dim : 9h00 - 18h00"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      rows={4}
                    />
                    <p className="text-xs text-muted-foreground">
                      Entrez les horaires dans n'importe quel format. Chaque ligne sera affichée séparément.
                    </p>
                  </div>
                )}
              />
            </CardContent>
          </Card>

          {/* Social Media */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                Réseaux Sociaux
              </CardTitle>
              <CardDescription>Restez connecté avec votre communauté sur les réseaux sociaux</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <form.Field
                  name="facebook"
                  children={(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Facebook</Label>
                      <Input
                        id={field.name}
                        placeholder="https://facebook.com/msallahgarden"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                      />
                    </div>
                  )}
                />

                <form.Field
                  name="instagram"
                  children={(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Instagram</Label>
                      <Input
                        id={field.name}
                        placeholder="https://instagram.com/msallahgarden"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                      />
                    </div>
                  )}
                />

                <form.Field
                  name="twitter"
                  children={(field) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Twitter / X</Label>
                      <Input
                        id={field.name}
                        placeholder="https://twitter.com/msallahgarden"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                      />
                    </div>
                  )}
                />
              </div>
            </CardContent>
          </Card>
        </form>
      )}
    </div>
  )
}
