'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Package, Plus, Minus } from 'lucide-react'
import { useState } from 'react'

const equipmentList = [
  { id: '1', name: 'Tennis Balls (3-pack)', price: 20, category: 'BALLS' },
  { id: '2', name: 'Pro Tennis Racket', price: 50, category: 'RACKET' },
  { id: '3', name: 'Beginner Tennis Racket', price: 30, category: 'RACKET' },
  { id: '4', name: 'Tennis Bag', price: 15, category: 'ACCESSORIES' },
]

export default function EquipmentPage() {
  const [quantities, setQuantities] = useState<Record<string, number>>({})

  const updateQuantity = (id: string, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta),
    }))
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Equipment Rental</h1>
        <p className="text-muted-foreground">Rent tennis equipment for your game</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {equipmentList.map((item) => (
          <Card key={item.id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                {item.name}
              </CardTitle>
              <CardDescription>{item.category}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <span className="text-2xl font-bold">{item.price} DH</span>
                <span className="text-muted-foreground text-sm"> /rental</span>
              </div>
              <div className="flex items-center gap-2 mb-4">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => updateQuantity(item.id, -1)}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center">{quantities[item.id] || 0}</span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => updateQuantity(item.id, 1)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <Button onClick={() => handleRent(item.id)} className="w-full">
                Add to Rental
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
