import { AlertCircle, Clock, Users, Shield, XCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function ReglementPage() {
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

          {/* Introduction */}
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-6 w-6 text-primary" />
                Bienvenue au MSAllah Garden Tennis Club
              </CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              <p>
                Ce règlement a pour but d'assurer le bon fonctionnement du club et le plaisir de tous.
                Nous vous remercions de le respecter pour profiter pleinement de nos installations.
              </p>
            </CardContent>
          </Card>

          {/* Reservations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-6 w-6 text-primary" />
                Réservations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-3">
                <span className="text-primary font-semibold">1.</span>
                <p>Les réservations peuvent être effectuées jusqu'à 7 jours à l'avance via le tableau de bord ou à l'accueil.</p>
              </div>
              <div className="flex gap-3">
                <span className="text-primary font-semibold">2.</span>
                <p>Chaque réservation est d'une durée de 1 heure. Le dépassement horaire sera facturé en supplément.</p>
              </div>
              <div className="flex gap-3">
                <span className="text-primary font-semibold">3.</span>
                <p>Les annulations doivent être effectuées au moins 24 heures à l'avance. Passé ce délai, la réservation sera due.</p>
              </div>
              <div className="flex gap-3">
                <span className="text-primary font-semibold">4.</span>
                <p>En cas de retard de plus de 15 minutes, le terrain pourra être réattribué à un autre membre.</p>
              </div>
              <div className="flex gap-3">
                <span className="text-primary font-semibold">5.</span>
                <p>Les membres bénéficient de tarifs préférentiels sur les réservations et locations d'équipements.</p>
              </div>
            </CardContent>
          </Card>

          {/* Conduct on Court */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-6 w-6 text-primary" />
                Comportement sur les Terrains
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-3">
                <span className="text-primary font-semibold">1.</span>
                <p>La tenue sportive est obligatoire sur les terrains. T-shirts, shorts/survêtements et chaussures de tennis adaptées.</p>
              </div>
              <div className="flex gap-3">
                <span className="text-primary font-semibold">2.</span>
                <p>Les chaussures à semelles claires sont obligatoires pour préserver nos terrains.</p>
              </div>
              <div className="flex gap-3">
                <span className="text-primary font-semibold">3.</span>
                <p>Le fair-play et le respect vis-à-vis des autres joueurs et du personnel sont exigés.</p>
              </div>
              <div className="flex gap-3">
                <span className="text-primary font-semibold">4.</span>
                <p>Il est interdit de manger ou de boire (sauf de l'eau) sur les terrains de jeu.</p>
              </div>
              <div className="flex gap-3">
                <span className="text-primary font-semibold">5.</span>
                <p>Veuillez quitter le terrain dans l'état où vous l'avez trouvé (ramasser les balles, filets en ordre).</p>
              </div>
            </CardContent>
          </Card>

          {/* Equipment */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-6 w-6 text-primary" />
                Équipements et Installations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-3">
                <span className="text-primary font-semibold">1.</span>
                <p>La location de raquettes et de balles est disponible à l'accueil contre paiement.</p>
              </div>
              <div className="flex gap-3">
                <span className="text-primary font-semibold">2.</span>
                <p>Toute dégradation d'équipement ou d'installation sera à la charge du responsable.</p>
              </div>
              <div className="flex gap-3">
                <span className="text-primary font-semibold">3.</span>
                <p>Les vestiaires et les sanitaires doivent être laissés propres après utilisation.</p>
              </div>
              <div className="flex gap-3">
                <span className="text-primary font-semibold">4.</span>
                <p>Le club décline toute responsabilité en cas de perte ou de vol d'objets personnels.</p>
              </div>
            </CardContent>
          </Card>

          {/* Prohibitions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <XCircle className="h-6 w-6 text-destructive" />
                Interdictions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-3">
                <span className="text-destructive font-semibold">•</span>
                <p>Accès aux terrains sans réservation préalable</p>
              </div>
              <div className="flex gap-3">
                <span className="text-destructive font-semibold">•</span>
                <p>Utilisation des terrains pour d'autres activités que le tennis</p>
              </div>
              <div className="flex gap-3">
                <span className="text-destructive font-semibold">•</span>
                <p>Animals domestiques sur les terrains et dans les zones communes</p>
              </div>
              <div className="flex gap-3">
                <span className="text-destructive font-semibold">•</span>
                <p>Fumer dans l'enceinte du club</p>
              </div>
              <div className="flex gap-3">
                <span className="text-destructive font-semibold">•</span>
                <p>Comportement agressif ou langage offensant envers le personnel ou les autres membres</p>
              </div>
              <div className="flex gap-3">
                <span className="text-destructive font-semibold">•</span>
                <p>Accès aux zones techniques et de stockage réservées au personnel</p>
              </div>
            </CardContent>
          </Card>

          {/* Sanctions */}
          <Card className="border-destructive/20 bg-destructive/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertCircle className="h-6 w-6" />
                Sanctions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-muted-foreground">
                Le non-respect du règlement intérieur peut entraîner les sanctions suivantes :
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li>Rappel à l'ordre verbal ou écrit</li>
                <li>Suspension temporaire des droits de réservation</li>
                <li>Suspension ou exclusion définitive du club (sans remboursement)</li>
              </ul>
            </CardContent>
          </Card>

          {/* Contact */}
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-primary">Questions ?</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              <p>
                Pour toute question concernant le règlement intérieur, n'hésitez pas à nous contacter :
              </p>
              <div className="mt-4 space-y-2">
                <p>📍 29 Av. Belgique, Tanger</p>
                <p>📞 06 66 27 75 13 / 06 61 07 37 44</p>
                <p>📧 msallahgarden.tennis@gmail.com</p>
              </div>
            </CardContent>
          </Card>

        </div>
      </section>
    </div>
  )
}
