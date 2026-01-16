'use client'

import { Shield, Clock, AlertCircle, XCircle, Users, Loader2, MapPin, Phone, Mail } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useRules, useContactInfo as usePublicContactInfo } from '@/lib/hooks/use-rules'

const iconMap: Record<string, any> = {
  Shield,
  Clock,
  AlertCircle,
  XCircle,
  Users,
}

export default function ReglementPage() {
  const { data: rules = [], isLoading } = useRules()
  const { data: contactInfo } = usePublicContactInfo()

  const parseMarkdownList = (content: string) => {
    const lines = content.split('\n').filter(line => line.trim())
    return lines.map((line, index) => ({
      text: line.replace(/^[-*]\s*/, '').trim(),
      index: index + 1,
    }))
  }

  const getIconComponent = (iconName: string) => {
    const IconComponent = iconMap[iconName || ''] || Shield
    return <IconComponent className="h-6 w-6" />
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[40vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=2070')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-background/80" />
        <div className="relative z-10 container text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Règlement <span className="text-primary">Intérieur</span>
          </h1>
          <p className="text-xl text-muted-foreground">
            Pour le bien-être de tous nos membres
          </p>
        </div>
      </section>

      {/* Regulations Content */}
      <section className="py-16 container">
        <div className="max-w-4xl mx-auto space-y-8">
          {rules.map((rule) => {
            const items = parseMarkdownList(rule.content)
            const isStrict = rule.type === 'STRICT'
            const iconColor = isStrict ? 'text-destructive' : 'text-primary'
            const borderColor = isStrict ? 'border-destructive/20' : ''
            const bgColor = isStrict ? 'bg-destructive/5' : ''

            return (
              <Card key={rule.id} className={`${borderColor} ${bgColor}`}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${isStrict ? 'text-destructive' : ''}`}>
                    <span className={iconColor}>
                      {rule.iconName ? getIconComponent(rule.iconName) : <Shield className="h-6 w-6" />}
                    </span>
                    {rule.titleFr}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {items.map((item) => (
                    <div key={item.index} className="flex gap-3">
                      {rule.listType === 'ORDERED' ? (
                        <span className={`font-semibold ${isStrict ? 'text-destructive' : 'text-primary'}`}>
                          {item.index}.
                        </span>
                      ) : (
                        <span className={`font-semibold ${isStrict ? 'text-destructive' : 'text-primary'}`}>
                          •
                        </span>
                      )}
                      <p>{item.text}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )
          })}

          {/* Contact */}
          {contactInfo && (contactInfo.address || contactInfo.phonePrimary || contactInfo.emailPrimary) && (
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="text-primary">Questions ?</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                <p>
                  Pour toute question concernant le règlement intérieur, n'hésitez pas à nous contacter :
                </p>
                <div className="mt-4 space-y-2">
                  {contactInfo.address && (
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      {contactInfo.address}
                    </p>
                  )}
                  {(contactInfo.phonePrimary || contactInfo.phoneSecondary) && (
                    <p className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      {contactInfo.phonePrimary}
                      {contactInfo.phoneSecondary && ` / ${contactInfo.phoneSecondary}`}
                    </p>
                  )}
                  {(contactInfo.emailPrimary || contactInfo.emailSecondary) && (
                    <p className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      {contactInfo.emailPrimary}
                      {contactInfo.emailSecondary && ` / ${contactInfo.emailSecondary}`}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </section>
    </div>
  )
}
