'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Package, Plus, Minus, Loader2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

interface Equipment {
  id: string
  name: string
  description: string | null
  category: string
  memberPrice: number
  nonMemberPrice: number
  availableQuantity: number
  totalQuantity: number
  imageUrl: string | null
}

export default function EquipmentPage() {
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const { data: session } = useSession()
  const isMember = session?.user?.subscriptionStatus === 'ACTIVE'

  useEffect(() => {
    fetchEquipment()
  }, [])

  const fetchEquipment = async () => {
    try {
      const response = await fetch('/api/equipment')
      if (!response.ok) throw new Error('Failed to fetch equipment')
      const data = await response.json()
      setEquipment(data.equipment || [])
    } catch (error) {
      console.error('Error fetching equipment:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const updateQuantity = (id: string, delta: number, maxQuantity: number) => {
    setQuantities((prev) => {
      const current = prev[id] || 0
      const newQuantity = Math.max(0, Math.min(maxQuantity, current + delta))
      return { ...prev, [id]: newQuantity }
    })
  }

  const handleRent = async (itemId: string) => {
    const quantity = quantities[itemId] || 0
    if (quantity === 0) {
      alert('Please select a quantity')
      return
    }
    // TODO: Implement rental API call
    alert(`Renting ${quantity} item(s)`)
  }

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'BALLS':
        return 'Balles'
      case 'RACKET':
        return 'Raquettes'
      case 'ACCESSORIES':
        return 'Accessoires'
      default:
        return category
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'BALLS':
        return 'bg-green-100 text-green-700'
      case 'RACKET':
        return 'bg-blue-100 text-blue-700'
      case 'ACCESSORIES':
        return 'bg-orange-100 text-orange-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (equipment.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Location d'équipement</h1>
          <p className="text-muted-foreground">Louez du matériel de tennis pour votre match</p>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Aucun équipement disponible pour le moment</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Location d'équipement</h1>
        <p className="text-muted-foreground">Louez du matériel de tennis pour votre match</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {equipment.map((item) => {
          const price = isMember ? item.memberPrice : item.nonMemberPrice
          const currentQuantity = quantities[item.id] || 0
          const canAddMore = currentQuantity < item.availableQuantity

          return (
            <Card key={item.id}>
              <CardHeader>
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-contain p-1"
                        onError={(e) => {
                          e.currentTarget.src = ''
                          e.currentTarget.parentElement!.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-6 w-6 text-primary"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`
                        }}
                      />
                    ) : (
                      <Package className="h-6 w-6 text-primary" />
                    )}
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg">{item.name}</CardTitle>
                    <CardDescription className="text-xs">{getCategoryLabel(item.category)}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {item.description && (
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {item.description}
                  </p>
                )}
                <div className="flex items-center gap-2 mb-3">
                  <span className={`rounded-full px-2 py-1 text-xs ${getCategoryColor(item.category)}`}>
                    {getCategoryLabel(item.category)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {item.availableQuantity} / {item.totalQuantity} disponibles
                  </span>
                </div>
                <div className="mb-4">
                  <span className="text-2xl font-bold">{price} DH</span>
                  <span className="text-muted-foreground text-sm"> /location</span>
                  {isMember && (
                    <span className="ml-2 text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                      Prix membre
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mb-4">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => updateQuantity(item.id, -1, item.availableQuantity)}
                    disabled={currentQuantity === 0}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-12 text-center">{currentQuantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => updateQuantity(item.id, 1, item.availableQuantity)}
                    disabled={!canAddMore}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Button
                  onClick={() => handleRent(item.id)}
                  className="w-full"
                  disabled={currentQuantity === 0}
                >
                  {currentQuantity === 0 ? 'Sélectionnez une quantité' : 'Ajouter à la location'}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
