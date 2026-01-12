import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Header } from '@/components/layout/header'
import { Circle, Clock, Shield, Star, Trophy, Users } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background with overlay */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=2070')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-background/80" />

        {/* Content */}
        <div className="relative z-10 container max-w-screen-2xl mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            Experience <span className="text-primary">Tennis</span> at MSAllah Garden
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Premium tennis courts with professional equipment rentals, flexible booking, and member-exclusive pricing
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="text-lg px-8">
                Reserve a Court
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline" className="text-lg px-8">
                Learn More
              </Button>
            </Link>
          </div>

          {/* Review Badge */}
          <div className="mt-12 inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2">
            <Star className="h-5 w-5 text-primary fill-primary" />
            <span className="font-medium">4.8 Google Reviews (128 Reviews)</span>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-background">
        <div className="container max-w-screen-2xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Why Choose MSAllah Garden?</h2>
            <p className="text-muted-foreground text-lg">Premium facilities and services for tennis enthusiasts</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <Circle className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Professional Courts</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  High-quality hard, clay, and grass courts maintained to professional standards for the best playing experience.
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Clock className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Flexible Booking</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Reserve courts by the hour through our easy-to-use dashboard. Book instantly and play at your convenience.
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Shield className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Equipment Rental</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Premium rackets, balls, and accessories available for rent. No need to carry your own gear.
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Trophy className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Member Benefits</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Exclusive member pricing on court reservations and equipment rentals. Save on every booking.
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Users className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Community Events</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Join tournaments, coaching sessions, and social events. Connect with fellow tennis enthusiasts.
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Star className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Expert Coaching</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Professional coaching available for all skill levels. Improve your game with personalized training.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-muted/30">
        <div className="container max-w-screen-2xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-muted-foreground text-lg">Choose the plan that works for you</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Non-Member</CardTitle>
                <CardDescription>Pay as you play</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold mb-4">
                  100 DH <span className="text-lg font-normal text-muted-foreground">/hour</span>
                </div>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    Court reservation access
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    Equipment rental available
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    Standard pricing
                  </li>
                </ul>
                <Link href="/register">
                  <Button variant="outline" className="w-full">
                    Get Started
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="border-primary">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Member</CardTitle>
                  <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded-full">Save 40%</span>
                </div>
                <CardDescription>Best value for regular players</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold mb-4">
                  60 DH <span className="text-lg font-normal text-muted-foreground">/hour</span>
                </div>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    Priority booking access
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    Discounted court pricing
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    Discounted equipment rental
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    Exclusive member events
                  </li>
                </ul>
                <Link href="/register">
                  <Button className="w-full">
                    Become a Member
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border/40">
        <div className="container max-w-screen-2xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <Circle className="h-5 w-5 text-primary" />
              <span className="font-semibold">MSAllah Garden Tennis Club</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 MSAllah Garden. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
