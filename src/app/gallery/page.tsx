'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Sample gallery images - replace with actual tennis club photos
const galleryImages = [
  {
    id: 1,
    url: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=2070',
    alt: 'Tennis court at sunset',
    category: 'courts'
  },
  {
    id: 2,
    url: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=2070',
    alt: 'Tennis racket and ball',
    category: 'equipment'
  },
  {
    id: 3,
    url: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?q=80&w=2070',
    alt: 'Tennis player in action',
    category: 'action'
  },
  {
    id: 4,
    url: 'https://images.unsplash.com/photo-1551958219-acbc608c6377?q=80&w=2064',
    alt: 'Tennis club facility',
    category: 'courts'
  },
  {
    id: 5,
    url: 'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?q=80&w=2069',
    alt: 'Tennis net and court',
    category: 'courts'
  },
  {
    id: 6,
    url: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=2070',
    alt: 'Tennis court night view',
    category: 'courts'
  },
  {
    id: 7,
    url: 'https://images.unsplash.com/photo-1617079114322-0681b5d22b5f?q=80&w=2069',
    alt: 'Tennis equipment',
    category: 'equipment'
  },
  {
    id: 8,
    url: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=2070',
    alt: 'Club entrance',
    category: 'facility'
  },
  {
    id: 9,
    url: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=2070',
    alt: 'Tennis match',
    category: 'action'
  }
]

const categories = [
  { id: 'all', label: 'Tous' },
  { id: 'courts', label: 'Terrains' },
  { id: 'equipment', label: 'Équipements' },
  { id: 'action', label: 'Action' },
  { id: 'facility', label: 'Installations' }
]

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedImage, setSelectedImage] = useState<typeof galleryImages[0] | null>(null)

  const filteredImages = selectedCategory === 'all'
    ? galleryImages
    : galleryImages.filter(img => img.category === selectedCategory)

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[40vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1554068865-24cecd4e34b8?q=80&w=2070')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-background/80" />
        <div className="relative z-10 container text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Galerie <span className="text-primary">MSAllah Garden</span>
          </h1>
          <p className="text-xl text-muted-foreground">
            Découvrez notre club en images
          </p>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="py-16 container">
        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map(category => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? 'default' : 'outline'}
              onClick={() => setSelectedCategory(category.id)}
              className={selectedCategory === category.id ? 'bg-primary' : ''}
            >
              {category.label}
            </Button>
          ))}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredImages.map((image) => (
            <div
              key={image.id}
              className="group relative aspect-[4/3] overflow-hidden rounded-lg cursor-pointer border border-border"
              onClick={() => setSelectedImage(image)}
            >
              <img
                src={image.url}
                alt={image.alt}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                <p className="text-white font-medium">{image.alt}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredImages.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">
              Aucune image dans cette catégorie pour le moment.
            </p>
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-4 right-4 text-white hover:text-primary transition-colors"
            aria-label="Close"
          >
            <X className="h-8 w-8" />
          </button>
          <div className="max-w-5xl max-h-[90vh] relative" onClick={(e) => e.stopPropagation()}>
            <img
              src={selectedImage.url}
              alt={selectedImage.alt}
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
            />
            <p className="text-white text-center mt-4 font-medium">{selectedImage.alt}</p>
          </div>
        </div>
      )}
    </div>
  )
}
