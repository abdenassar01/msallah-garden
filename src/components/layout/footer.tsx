import Link from 'next/link'
import { Circle, MapPin, Phone, Mail, Facebook, Instagram, Twitter } from 'lucide-react'

export function Footer() {
  return (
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
  )
}
