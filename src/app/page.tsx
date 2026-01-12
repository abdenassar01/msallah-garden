'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Header } from '@/components/layout/header'
import {
  Circle,
  Clock,
  Shield,
  Star,
  Trophy,
  Users,
  MapPin,
  Phone,
  Mail,
  Facebook,
  Instagram,
  Twitter,
  ChevronRight,
  Calendar,
  Award,
  Target,
  Zap,
  Heart,
  Check
} from 'lucide-react'
import { useState } from 'react'

export default function Home() {
  const [mounted, setMounted] = useState(false)

  useState(() => {
    setMounted(true)
  })

  const testimonials = [
    {
      id: 1,
      name: 'Karim Benjelloun',
      role: 'Member since 2023',
      content: 'Excellent installation, courts bien entretenus et personnel très professionnel. Je recommande à 100%!',
      rating: 5
    },
    {
      id: 2,
      name: 'Sara Alami',
      role: 'Member since 2024',
      content: 'Les tarifs membres sont très avantageux. La réservation en ligne est super pratique. Top!',
      rating: 5
    },
    {
      id: 3,
      name: 'Youssef Tazi',
      role: 'Regular Player',
      content: 'Terrains de qualité professionnelle, ambiance conviviale et coachs compétents. Mon club de référence à Tanger.',
      rating: 5
    }
  ]

  const galleryImages = [
    'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=600',
    'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=600',
    'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?q=80&w=600',
    'https://images.unsplash.com/photo-1551958219-acbc608c6377?q=80&w=600',
    'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?q=80&w=600',
    'https://images.unsplash.com/photo-1617079114322-0681b5d22b5f?q=80&w=600'
  ]

  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero Section */}
      <section className="relative h-[95vh] flex items-center justify-center overflow-hidden">
        {/* Background with overlay */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=2070')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/70 to-background/90" />

        {/* Animated floating elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>

        {/* Content */}
        <div className={`relative z-10 container max-w-screen-2xl mx-auto px-4 text-center transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 mb-6">
            <Star className="h-4 w-4 text-primary fill-primary" />
            <span className="text-sm font-medium">4.8/5 Google Reviews (128 avis)</span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-tight">
            Vivez le <span className="text-primary">Tennis</span><br />
            au <span className="text-primary">MSAllah Garden</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-10 leading-relaxed">
            Découvrez un club de tennis premium à Tanger avec des terrains professionnels,
            des équipements de qualité et une communauté passionnée.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="text-lg px-10 py-6 rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
                Réserver un Terrain
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline" className="text-lg px-10 py-6 rounded-full backdrop-blur-sm">
                En Savoir Plus
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-primary">4+</div>
              <div className="text-sm text-muted-foreground">Terrains</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-primary">500+</div>
              <div className="text-sm text-muted-foreground">Membres</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-primary">12h</div>
              <div className="text-sm text-muted-foreground">Ouverture/Jour</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-primary">4.8</div>
              <div className="text-sm text-muted-foreground">Note Moyenne</div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronRight className="h-8 w-8 rotate-90 text-muted-foreground" />
        </div>
      </section>

      {/* Quick Info Bar */}
      <section className="py-6 bg-primary text-primary-foreground">
        <div className="container max-w-screen-2xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="flex items-center justify-center gap-3">
              <MapPin className="h-5 w-5" />
              <span className="font-medium">29 Av. Belgique, Tanger</span>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Phone className="h-5 w-5" />
              <span className="font-medium">06 66 27 75 13</span>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Clock className="h-5 w-5" />
              <span className="font-medium">8h00 - 22h00, 7j/7</span>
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

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.id} className="relative">
                <div className="absolute -top-3 left-6">
                  <div className="bg-primary text-primary-foreground p-2 rounded-full">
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
                  <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                </CardContent>
              </Card>
            ))}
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

      {/* Footer */}
      <footer className="bg-background border-t border-border/40 pt-16 pb-8">
        <div className="container max-w-screen-2xl mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            {/* About */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Circle className="h-6 w-6 text-primary" />
                <span className="font-bold text-lg">MSAllah Garden</span>
              </div>
              <p className="text-muted-foreground text-sm mb-4">
                Club de tennis premium à Tanger avec des installations professionnelles et une communauté passionnée.
              </p>
              <div className="flex gap-3">
                <a href="#" className="h-9 w-9 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                  <Facebook className="h-4 w-4" />
                </a>
                <a href="#" className="h-9 w-9 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                  <Instagram className="h-4 w-4" />
                </a>
                <a href="#" className="h-9 w-9 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                  <Twitter className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="font-semibold mb-4">Navigation</h3>
              <ul className="space-y-2 text-sm">
                <li><Link href="/" className="text-muted-foreground hover:text-primary transition-colors">Accueil</Link></li>
                <li><Link href="/contact" className="text-muted-foreground hover:text-primary transition-colors">Contact</Link></li>
                <li><Link href="/gallery" className="text-muted-foreground hover:text-primary transition-colors">Galerie</Link></li>
                <li><Link href="/reglement" className="text-muted-foreground hover:text-primary transition-colors">Règlement</Link></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="font-semibold mb-4">Contact</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground">29 Av. Belgique, Tanger, Maroc</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-primary flex-shrink-0" />
                  <div className="text-muted-foreground">
                    <div><a href="tel:0666277513" className="hover:text-primary">06 66 27 75 13</a></div>
                    <div><a href="tel:0661073744" className="hover:text-primary">06 61 07 37 44</a></div>
                  </div>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-primary flex-shrink-0" />
                  <a href="mailto:msallahgarden.tennis@gmail.com" className="text-muted-foreground hover:text-primary text-sm">
                    msallahgarden.tennis@gmail.com
                  </a>
                </li>
              </ul>
            </div>

            {/* Hours */}
            <div>
              <h3 className="font-semibold mb-4">Horaires</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex justify-between">
                  <span>Lun - Ven</span>
                  <span className="text-foreground">8h - 22h</span>
                </li>
                <li className="flex justify-between">
                  <span>Samedi</span>
                  <span className="text-foreground">8h - 20h</span>
                </li>
                <li className="flex justify-between">
                  <span>Dimanche</span>
                  <span className="text-foreground">8h - 20h</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-border/40 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              © 2026 MSAllah Garden Tennis Club. Tous droits réservés.
            </p>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <Link href="#" className="hover:text-primary transition-colors">Mentions légales</Link>
              <Link href="#" className="hover:text-primary transition-colors">Politique de confidentialité</Link>
              <Link href="/reglement" className="hover:text-primary transition-colors">Règlement</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

function QuoteIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
    </svg>
  )
}
