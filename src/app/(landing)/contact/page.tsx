'use client'

import { Map, MapMarker, MarkerContent, MarkerPopup, MapControls } from '@/components/ui/map'
import { MapPin, Phone, Mail, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Coordinates for 29 Av. Belgique, Tanger, Morocco
const CLUB_LONGITUDE = -5.813
const CLUB_LATITUDE = 35.759

export default function ContactPage() {
  const handleGetDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${CLUB_LATITUDE},${CLUB_LONGITUDE}`
    window.open(url, '_blank')
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[40vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=2070')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-background/80" />
        <div className="relative z-10 container text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Contact <span className="text-primary">MSAllah Garden</span>
          </h1>
          <p className="text-xl text-muted-foreground">
            Nous sommes ravis de vous accueillir
          </p>
        </div>
      </section>

      {/* Contact Info Section */}
      <section className="py-16 container">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {/* Address */}
          <div className="flex flex-col items-center text-center p-6 rounded-lg border border-border bg-card">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <MapPin className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Adresse</h3>
            <p className="text-muted-foreground">29 Av. Belgique<br />Tanger, Maroc</p>
          </div>

          {/* Phone */}
          <div className="flex flex-col items-center text-center p-6 rounded-lg border border-border bg-card">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Phone className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Téléphone</h3>
            <p className="text-muted-foreground">
              <a href="tel:0666277513" className="hover:text-primary transition-colors">06 66 27 75 13</a><br />
              <a href="tel:0661073744" className="hover:text-primary transition-colors">06 61 07 37 44</a>
            </p>
          </div>

          {/* Email */}
          <div className="flex flex-col items-center text-center p-6 rounded-lg border border-border bg-card">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Mail className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Email</h3>
            <p className="text-muted-foreground">
              <a href="mailto:msallahgarden.tennis@gmail.com" className="hover:text-primary transition-colors text-sm">
                msallahgarden.tennis@gmail.com
              </a>
            </p>
          </div>

          {/* Hours */}
          <div className="flex flex-col items-center text-center p-6 rounded-lg border border-border bg-card">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Clock className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Horaires</h3>
            <p className="text-muted-foreground text-sm">
              Lundi - Vendredi<br />8h00 - 22h00
            </p>
          </div>
        </div>

        {/* Map Section */}
        <div className="rounded-lg overflow-hidden border border-border">
          <div className="h-[500px] w-full">
            <Map
              center={[CLUB_LONGITUDE, CLUB_LATITUDE]}
              zoom={15}
            >
              <MapMarker longitude={CLUB_LONGITUDE} latitude={CLUB_LATITUDE}>
                <MarkerContent>
                  <div className="relative h-10 w-10 flex items-center justify-center">
                    <div className="absolute inset-0 bg-primary rounded-full animate-ping opacity-75" />
                    <div className="relative h-8 w-8 rounded-full bg-primary border-2 border-white shadow-lg flex items-center justify-center">
                      <MapPin className="h-4 w-4 text-white" />
                    </div>
                  </div>
                </MarkerContent>
                <MarkerPopup>
                  <div className="text-center">
                    <h4 className="font-semibold text-primary">MSAllah Garden Tennis Club</h4>
                    <p className="text-sm text-muted-foreground mt-1">29 Av. Belgique, Tanger</p>
                    <Button size="sm" className="mt-3 w-full" onClick={handleGetDirections}>
                      Itinéraire
                    </Button>
                  </div>
                </MarkerPopup>
              </MapMarker>
              <MapControls showZoom showLocate />
            </Map>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-12 grid md:grid-cols-2 gap-8">
          <div className="p-6 rounded-lg border border-border bg-card">
            <h3 className="font-semibold text-lg mb-4">Réserver un terrain</h3>
            <p className="text-muted-foreground mb-4">
              Réservez facilement votre créneau horaire en ligne via votre tableau de bord.
              Les réservations peuvent être effectuées jusqu'à 7 jours à l'avance.
            </p>
            <Button asChild>
              <a href="/dashboard">Réserver maintenant</a>
            </Button>
          </div>

          <div className="p-6 rounded-lg border border-border bg-card">
            <h3 className="font-semibold text-lg mb-4">Devenir membre</h3>
            <p className="text-muted-foreground mb-4">
              Profitez de tarifs préférentiels et d'avantages exclusifs en devenant membre du club.
              Contactez-nous pour plus d'informations.
            </p>
            <Button asChild variant="outline">
              <a href="mailto:msallahgarden.tennis@gmail.com">Nous contacter</a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
