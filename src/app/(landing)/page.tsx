'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Circle,
  Clock,
  Shield,
  Star,
  Trophy,
  Users,
  MapPin,
  Phone,
  ChevronRight,
  Award,
  Target,
  Zap,
  Heart,
  Check,
  Loader2,
  TrendingUp
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'

interface Testimonial {
  id: string
  name: string
  role: string | null
  content: string
  rating: number
}

interface SiteConfig {
  contact_phone?: string
  contact_address?: string
  contact_hours?: string
}

// Query keys factory
const testimonialsKeys = {
  all: ['testimonials'] as const,
  lists: (params?: { limit?: number; random?: boolean }) => [...testimonialsKeys.all, 'list', params] as const,
}

const configKeys = {
  all: ['config'] as const,
  detail: (keys?: string) => [...configKeys.all, keys] as const,
}

// API functions
async function fetchTestimonials(): Promise<{ testimonials: Testimonial[] }> {
  return api.get<{ testimonials: Testimonial[] }>('/api/testimonials?limit=3&random=true')
}

async function fetchSiteConfig(keys?: string): Promise<SiteConfig> {
  return api.get<SiteConfig>(keys ? `/api/config?keys=${keys}` : '/api/config')
}

export default function Home() {
  const [mounted, setMounted] = useState(false)

  // Fetch testimonials with React Query
  const { data: testimonialsData, isLoading: isLoadingTestimonials } = useQuery({
    queryKey: ['testimonials', { limit: 3, random: true }],
    queryFn: fetchTestimonials,
  })

  // Fetch site config with React Query
  const { data: siteConfig = {} } = useQuery({
    queryKey: configKeys.detail('contact_phone,contact_address,contact_hours'),
    queryFn: () => fetchSiteConfig('contact_phone,contact_address,contact_hours'),
  })

  const testimonials = testimonialsData?.testimonials || []

  useEffect(() => {
    setMounted(true)
  }, [])

  // Animated counter effect
  useEffect(() => {
    if (!mounted) return

    const targetStats = { courts: 4, members: 500, hours: 12, rating: 4.8 }
    const duration = 2000
    const steps = 60
    const interval = duration / steps

    let step = 0
    const timer = setInterval(() => {
      step++
      const progress = step / steps
      const easeOut = 1 - Math.pow(1 - progress, 3)

      setStats({
        courts: Math.round(targetStats.courts * easeOut),
        members: Math.round(targetStats.members * easeOut),
        hours: Math.round(targetStats.hours * easeOut * 10) / 10,
        rating: Math.round(targetStats.rating * easeOut * 10) / 10,
      })

      if (step >= steps) {
        clearInterval(timer)
        setStats(targetStats)
      }
    }, interval)

    return () => clearInterval(timer)
  }, [mounted])

  const [stats, setStats] = useState({ courts: 0, members: 0, hours: 0, rating: 0 })

  const galleryImages = [
    'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=600',
    'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=600',
    'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?q=80&w=600',
    'https://images.unsplash.com/photo-1551958219-acbc608c6377?q=80&w=600',
    'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?q=80&w=600',
    'https://images.unsplash.com/photo-1617079114322-0681b5d22b5f?q=80&w=600'
  ]

  return (
    <>
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background with parallax effect */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=2070')] bg-cover bg-center bg-fixed" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/70 to-background" />

        {/* Animated floating tennis balls */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="absolute animate-float"
              style={{
                left: `${i * 20}%`,
                top: `${20 + (i % 3) * 30}%`,
                animationDelay: `${i * 0.5}s`,
                animationDuration: `${3 + i * 0.5}s`,
              }}
            >
              <Circle className={`h-8 w-8 md:h-12 md:w-12 text-primary/20 rotate-${i * 72}`} />
            </div>
          ))}
        </div>

        {/* Animated gradient orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 md:w-96 md:h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 md:w-[500px] md:h-[500px] bg-primary/10 rounded-full blur-3xl animate-pulse delay-1000" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl animate-pulse delay-500" />
        </div>

        {/* Content */}
        <div className={`relative z-10 container max-w-screen-2xl mx-auto px-4 text-center transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-sm border border-primary/30 rounded-full px-4 py-2 mb-6 shadow-lg">
            <Star className="h-4 w-4 text-primary fill-primary" />
            <span className="text-sm font-medium">{stats.rating}/5 Google Reviews (128 avis)</span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-tight drop-shadow-2xl">
            Vivez le <span className="text-primary drop-shadow-lg">Tennis</span><br />
            au <span className="text-primary drop-shadow-lg">MSAllah Garden</span>
          </h1>
          <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto mb-10 leading-relaxed drop-shadow-md">
            Découvrez un club de tennis premium à Tanger avec des terrains professionnels,
            des équipements de qualité et une communauté passionnée.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="text-lg px-10 py-6 rounded-full shadow-2xl shadow-primary/40 hover:shadow-primary/60 hover:scale-105 transition-all">
                Réserver un Terrain
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline" className="text-lg px-10 py-6 rounded-full backdrop-blur-md bg-white/10 border-white/20 text-white hover:bg-white/20 hover:scale-105 transition-all">
                En Savoir Plus
              </Button>
            </Link>
          </div>

          {/* Enhanced Animated Stats */}
          <div className="mt-16 md:mt-20">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-5xl mx-auto">
              {[
                { value: stats.courts, label: 'Terrains', suffix: '+', icon: Circle, color: 'from-blue-500 to-cyan-500' },
                { value: stats.members, label: 'Membres', suffix: '+', icon: Users, color: 'from-green-500 to-emerald-500' },
                { value: stats.hours, label: 'Ouverture/Jour', suffix: 'h', icon: Clock, color: 'from-orange-500 to-amber-500' },
                { value: stats.rating, label: 'Note Moyenne', suffix: '/5', icon: Star, color: 'from-purple-500 to-pink-500' },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="group relative"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} rounded-2xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity`} />
                  <div className="relative bg-card/50 backdrop-blur-md rounded-2xl border border-white/10 p-4 md:p-6 transition-all duration-300 group-hover:scale-105 group-hover:bg-card/70">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <stat.icon className={`h-5 w-5 md:h-6 md:w-6 bg-gradient-to-br ${stat.color} bg-clip-text text-transparent`} />
                    </div>
                    <div className="text-3xl md:text-5xl font-bold bg-gradient-to-br from-primary to-primary/70 bg-clip-text text-transparent">
                      {stat.value}{stat.suffix}
                    </div>
                    <div className="text-sm md:text-base text-muted-foreground font-medium mt-1">{stat.label}</div>
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full animate-ping" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Enhanced scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
          <span className="text-xs text-muted-foreground">Défiler</span>
          <ChevronRight className="h-8 w-8 rotate-90 text-primary" />
        </div>
      </section>

      {/* Quick Info Bar */}
      <section className="py-6 bg-primary text-primary-foreground">
        <div className="container max-w-screen-2xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="flex items-center justify-center gap-3">
              <MapPin className="h-5 w-5" />
              <span className="font-medium">{siteConfig.contact_address || '29 Av. Belgique, Tanger'}</span>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Phone className="h-5 w-5" />
              <span className="font-medium">{siteConfig.contact_phone || '06 66 27 75 13'}</span>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Clock className="h-5 w-5" />
              <span className="font-medium">{siteConfig.contact_hours || '8h00 - 22h00, 7j/7'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-background">
        <div className="container max-w-screen-2xl mx-auto px-4">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-2 mb-4">
              <Trophy className="h-4 w-4" />
              <span className="text-sm font-medium">Nos Services</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Pourquoi choisir <span className="text-primary">MSAllah Garden</span>?
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Des installations de classe internationale et des services adaptés à tous les niveaux
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="group hover:border-primary/50 transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Circle className="h-7 w-7 text-primary" />
                </div>
                <CardTitle>Terrains Professionnels</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Terrains hard, clay et grass entretenus selon les standards professionnels.
                  Surface parfaite pour un jeu optimal.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="group hover:border-primary/50 transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Clock className="h-7 w-7 text-primary" />
                </div>
                <CardTitle>Réservation Flexible</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Réservez facilement par heure via notre tableau de bord en ligne.
                  Jusqu'à 7 jours à l'avance.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="group hover:border-primary/50 transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Shield className="h-7 w-7 text-primary" />
                </div>
                <CardTitle>Location d'Équipement</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Raquettes premium, balles et accessoires disponibles à la location.
                  Pas besoin d'apporter votre matériel.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="group hover:border-primary/50 transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Award className="h-7 w-7 text-primary" />
                </div>
                <CardTitle>Avantages Membres</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Tarifs exclusifs sur les réservations et locations. Économisez
                  jusqu'à 40% sur chaque booking.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="group hover:border-primary/50 transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Users className="h-7 w-7 text-primary" />
                </div>
                <CardTitle>Événements Communautaires</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Tournois, séances de coaching et événements sociaux.
                  Rejoignez notre communauté de passionnés.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="group hover:border-primary/50 transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Target className="h-7 w-7 text-primary" />
                </div>
                <CardTitle>Coaching Expert</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Entraînement personnalisé pour tous les niveaux.
                  Progressez rapidement avec nos coachs certifiés.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Hours & Operations Section */}
      <section className="py-24 bg-muted/30">
        <div className="container max-w-screen-2xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-2 mb-4">
                <Clock className="h-4 w-4" />
                <span className="text-sm font-medium">Horaires</span>
              </div>
              <h2 className="text-4xl font-bold mb-6">
                Horaires d'Ouverture
              </h2>
              <p className="text-muted-foreground text-lg mb-8">
                Nous sommes ouverts 7 jours sur 7 pour répondre à votre passion du tennis
              </p>

              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-card rounded-lg border border-border">
                  <span className="font-medium">Lundi - Vendredi</span>
                  <span className="text-primary font-semibold">8h00 - 22h00</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-card rounded-lg border border-border">
                  <span className="font-medium">Samedi</span>
                  <span className="text-primary font-semibold">8h00 - 20h00</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-card rounded-lg border border-border">
                  <span className="font-medium">Dimanche</span>
                  <span className="text-primary font-semibold">8h00 - 20h00</span>
                </div>
              </div>

              <div className="mt-8 p-4 bg-primary/10 rounded-lg border border-primary/20">
                <p className="text-sm">
                  <strong className="text-primary">Note:</strong> Les horaires peuvent varier pendant les jours fériés et événements spéciaux. Contactez-nous pour plus d'informations.
                </p>
              </div>
            </div>

            <div className="relative">
              <div className="aspect-square rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=800"
                  alt="MSAllah Garden Tennis Club"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 bg-primary text-primary-foreground p-6 rounded-xl shadow-xl">
                <div className="text-3xl font-bold">14h</div>
                <div className="text-sm">d'ouverture/jour</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-background">
        <div className="container max-w-screen-2xl mx-auto px-4">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-2 mb-4">
              <Zap className="h-4 w-4" />
              <span className="text-sm font-medium">Tarifs</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Des tarifs simples et <span className="text-primary">transparents</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Choisissez la formule qui correspond à vos besoins
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <Card className="relative overflow-hidden">
              <CardHeader className="pb-8">
                <CardTitle className="text-2xl">Non-Membre</CardTitle>
                <CardDescription>Payez à la séance</CardDescription>
                <div className="mt-6">
                  <span className="text-5xl font-bold">100 DH</span>
                  <span className="text-muted-foreground"> /heure</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-4">
                  {['Accès réservation terrains', 'Location équipements disponible', 'Tarification standard', 'Réservation jusqu\'à 24h avant'].map((item, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Check className="h-3 w-3 text-primary" />
                      </div>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/register">
                  <Button variant="outline" size="lg" className="w-full rounded-full">
                    Commencer
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden border-2 border-primary shadow-xl shadow-primary/10">
              <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-sm font-semibold px-4 py-1 rounded-bl-xl">
                ÉCONOMISEZ 40%
              </div>
              <CardHeader className="pb-8">
                <CardTitle className="text-2xl">Membre</CardTitle>
                <CardDescription>Le meilleur rapport qualité-prix</CardDescription>
                <div className="mt-6">
                  <span className="text-5xl font-bold text-primary">60 DH</span>
                  <span className="text-muted-foreground"> /heure</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-4">
                  {['Réservation prioritaire', 'Tarifs préférentiels terrains', 'Réduction équipements', 'Événements exclusifs', 'Réservation jusqu\'à 7j avant'].map((item, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                        <Check className="h-3 w-3 text-primary-foreground" />
                      </div>
                      <span className="font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/register">
                  <Button size="lg" className="w-full rounded-full shadow-lg shadow-primary/20">
                    Devenir Membre
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          <p className="text-center text-muted-foreground mt-8 text-sm">
            * Les tarifs des équipements de location sont également réduits pour les membres
          </p>
        </div>
      </section>

      {/* Gallery Preview Section */}
      <section className="py-24 bg-muted/30">
        <div className="container max-w-screen-2xl mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-2 mb-4">
              <Star className="h-4 w-4" />
              <span className="text-sm font-medium">Galerie</span>
            </div>
            <h2 className="text-4xl font-bold mb-4">
              Découvrez notre <span className="text-primary">club en images</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {galleryImages.map((img, i) => (
              <div
                key={i}
                className={`aspect-square rounded-xl overflow-hidden group ${
                  i === 0 ? 'col-span-2 row-span-2' : ''
                }`}
              >
                <img
                  src={img}
                  alt={`Gallery ${i + 1}`}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link href="/gallery">
              <Button variant="outline" size="lg" className="rounded-full">
                Voir toute la galerie
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 bg-background">
        <div className="container max-w-screen-2xl mx-auto px-4">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-2 mb-4">
              <Heart className="h-4 w-4" />
              <span className="text-sm font-medium">Témoignages</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Ce que disent <span className="text-primary">nos membres</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Découvrez les avis de notre communauté de joueurs passionnés
            </p>
          </div>

          {isLoadingTestimonials ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : testimonials.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Aucun témoignage pour le moment</p>
              <Link href="/dashboard/feedback">
                <Button className="mt-4" variant="outline">
                  Partager votre expérience
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-8">
              {testimonials.map((testimonial) => (
                <Card key={testimonial.id} className="relative group hover:border-primary/50 transition-all">
                  <div className="absolute -top-3 left-6">
                    <div className="bg-primary text-primary-foreground p-2 rounded-full shadow-lg">
                      <QuoteIcon />
                    </div>
                  </div>
                  <CardHeader className="pt-8">
                    <div className="flex gap-1 mb-2">
                      {Array.from({ length: testimonial.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                      ))}
                    </div>
                    <p className="text-muted-foreground italic">"{testimonial.content}"</p>
                  </CardHeader>
                  <CardContent>
                    <div className="font-semibold">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role || 'Membre'}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link href="/dashboard/feedback">
              <Button variant="outline" size="lg" className="rounded-full">
                Partager votre témoignage
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Contact CTA Section */}
      <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=2070')] bg-cover bg-center opacity-10" />
        <div className="container max-w-screen-2xl mx-auto px-4 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Prêt à jouer?
            </h2>
            <p className="text-xl opacity-90 mb-10">
              Rejoignez MSAllah Garden dès aujourd'hui et découvrez une expérience tennis unique à Tanger
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button size="lg" variant="secondary" className="text-lg px-10 py-6 rounded-full">
                  Créer un compte
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="text-lg px-10 py-6 rounded-full border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10">
                  Nous contacter
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function QuoteIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
    </svg>
  )
}
