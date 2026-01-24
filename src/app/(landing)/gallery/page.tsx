'use client'

import { useState, useEffect } from 'react'
import { X, Filter, Image as ImageIcon, Sparkles } from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { useQuery } from '@tanstack/react-query'
import { cn } from '@/lib/utils'

interface GalleryImage {
  id: string
  title: string
  description: string | null
  category: string
  imagePath: string
  imageUrl?: string
  order: number
  isVisible: boolean
}

interface GalleryResponse {
  images: GalleryImage[]
}

const categories = [
  { id: 'all', label: 'Tous', icon: Sparkles },
  { id: 'courts', label: 'Terrains', icon: ImageIcon },
  { id: 'equipment', label: 'Équipements', icon: ImageIcon },
  { id: 'action', label: 'Action', icon: ImageIcon },
  { id: 'facility', label: 'Installations', icon: ImageIcon }
]

const categoryLabels: Record<string, string> = {
  courts: 'Terrains',
  equipment: 'Équipements',
  action: 'Action',
  facility: 'Installations'
}

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null)
  const [heroImage, setHeroImage] = useState<string>('https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=2070')

  // Fetch all images for hero background
  const { data: allImages } = useQuery<GalleryResponse>({
    queryKey: ['gallery', 'all'],
    queryFn: async () => {
      const res = await fetch('/api/gallery?limit=1')
      if (!res.ok) throw new Error('Failed to fetch gallery images')
      return res.json()
    }
  })

  const { data, isLoading, error } = useQuery<GalleryResponse>({
    queryKey: ['gallery', selectedCategory],
    queryFn: async () => {
      const params = selectedCategory === 'all' ? '' : `?category=${selectedCategory}`
      const res = await fetch(`/api/gallery${params}`)
      if (!res.ok) throw new Error('Failed to fetch gallery images')
      return res.json()
    }
  })

  const images = data?.images || []

  // Update hero image when we have images
  useEffect(() => {
    if (allImages?.images && allImages.images.length > 0) {
      const img = allImages.images[0]
      setHeroImage(img.imageUrl || img.imagePath)
    }
  }, [allImages])

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Enhanced Hero Section */}
      <section className="relative min-h-[50vh] flex items-center justify-center overflow-hidden">
        {/* Animated background layers */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-primary/10 animate-pulse" />
          <div className="absolute inset-0 bg-[url('/hero-pattern.svg')] opacity-5" />
        </div>

        {/* Background image with parallax effect */}
        <div className="absolute inset-0">
          <Image
            src={heroImage}
            alt="Gallery hero"
            fill
            className="object-cover scale-105"
            style={{ animation: 'slowZoom 20s ease-in-out infinite alternate' }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/60 to-background" />
        </div>

        {/* Decorative elements */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />

        {/* Content */}
        <div className="relative z-10 container text-center px-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">Notre Collection</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
            Galerie <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">MSAllah Garden</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Découvrez l'expérience unique de notre club à travers notre collection d'images
          </p>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="py-16 container px-4">
        {/* Enhanced Category Filter */}
        <div className="flex flex-col items-center gap-6 mb-16">
          <div className="flex items-center gap-3 mb-2">
            <Filter className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-lg font-semibold">Filtrer par catégorie</h2>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category) => {
              const Icon = category.icon
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={cn(
                    'group relative px-6 py-3 rounded-full font-medium transition-all duration-300',
                    'hover:scale-105 active:scale-95',
                    selectedCategory === category.id
                      ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                      : 'bg-background border-2 border-border hover:border-primary hover:text-primary'
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {category.label}
                  </span>
                  {selectedCategory === category.id && (
                    <span className="absolute inset-0 rounded-full bg-primary/50 animate-ping" />
                  )}
                </button>
              )
            })}
          </div>
          <p className="text-sm text-muted-foreground">
            {images.length} {images.length === 1 ? 'image' : 'images'} trouvée{images.length > 1 ? 's' : ''}
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="aspect-[4/3] rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10 mb-4">
              <X className="h-8 w-8 text-destructive" />
            </div>
            <p className="text-destructive text-lg font-medium">
              Une erreur est survenue lors du chargement des images.
            </p>
            <p className="text-muted-foreground mt-2">Veuillez réessayer plus tard.</p>
          </div>
        )}

        {/* Gallery Grid */}
        {!isLoading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {images.map((image, index) => (
              <div
                key={image.id}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl cursor-pointer shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
                onClick={() => setSelectedImage(image)}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Image */}
                <Image
                  src={image.imageUrl || image.imagePath}
                  alt={image.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Category badge */}
                <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-xs font-semibold text-foreground shadow-md">
                  {categoryLabels[image.category] || image.category}
                </div>

                {/* Content overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <h3 className="text-white font-semibold text-lg mb-1 line-clamp-1">
                    {image.title}
                  </h3>
                  {image.description && (
                    <p className="text-white/80 text-sm line-clamp-2">
                      {image.description}
                    </p>
                  )}
                </div>

                {/* Shine effect */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && images.length === 0 && (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-6">
              <ImageIcon className="h-10 w-10 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground text-xl font-medium mb-2">
              Aucune image dans cette catégorie
            </p>
            <p className="text-muted-foreground/60">
              Les images seront bientôt disponibles
            </p>
          </div>
        )}
      </section>

      {/* Enhanced Lightbox Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setSelectedImage(null)}
        >
          {/* Close button */}
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-6 right-6 z-10 flex items-center justify-center w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all duration-200 hover:scale-110"
            aria-label="Close"
          >
            <X className="h-6 w-6" />
          </button>

          {/* Image container */}
          <div
            className="max-w-6xl max-h-[90vh] relative animate-in zoom-in duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <Image
                src={selectedImage.imageUrl || selectedImage.imagePath}
                alt={selectedImage.title}
                width={1200}
                height={800}
                className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
              />
              {/* Info overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-6 rounded-b-2xl bg-gradient-to-t from-black/80 to-transparent">
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                    {categoryLabels[selectedImage.category] || selectedImage.category}
                  </span>
                </div>
                <h3 className="text-white text-2xl font-bold mb-1">
                  {selectedImage.title}
                </h3>
                {selectedImage.description && (
                  <p className="text-white/80">
                    {selectedImage.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slowZoom {
          0% { transform: scale(1); }
          100% { transform: scale(1.1); }
        }
      `}</style>
    </div>
  )
}
