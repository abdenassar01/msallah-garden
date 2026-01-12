import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar } from 'lucide-react'

export default function AdminReservationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reservation Management</h1>
        <p className="text-muted-foreground">View and manage all court reservations</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            All Reservations
          </CardTitle>
          <CardDescription>View, modify, or cancel reservations</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No reservations yet</p>
        </CardContent>
      </Card>
    </div>
  )
}
