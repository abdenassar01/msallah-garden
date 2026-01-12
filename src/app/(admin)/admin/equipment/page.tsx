import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Package, Plus } from 'lucide-react'

export default function AdminEquipmentPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Equipment Inventory</h1>
          <p className="text-muted-foreground">Manage rental equipment and stock</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Equipment
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            All Equipment
          </CardTitle>
          <CardDescription>View and manage equipment inventory</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No equipment in inventory yet</p>
        </CardContent>
      </Card>
    </div>
  )
}
