'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Calendar, Clock, Circle } from 'lucide-react'

export default function ReservationsPage() {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleReserve = async () => {
    if (!date || !time) {
      toast.error('Please select a date and time')
      return
    }

    setIsLoading(true)
    try {
      // TODO: Implement reservation API call
      toast.success('Reservation created successfully!')
    } catch (error) {
      toast.error('Failed to create reservation')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reserve a Court</h1>
        <p className="text-muted-foreground">Book your court in advance</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Select Date & Time
            </CardTitle>
            <CardDescription>Choose when you want to play</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">Time</Label>
              <Input
                id="time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                min="08:00"
                max="20:00"
              />
            </div>
            <Button onClick={handleReserve} disabled={isLoading} className="w-full">
              {isLoading ? 'Checking availability...' : 'Find Available Courts'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Circle className="h-5 w-5 text-primary" />
              Available Courts
            </CardTitle>
            <CardDescription>Select a court from the list</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Select a date and time to see available courts
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Your Upcoming Reservations
          </CardTitle>
          <CardDescription>Manage your bookings</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No upcoming reservations</p>
        </CardContent>
      </Card>
    </div>
  )
}
