'use client'

import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Clock, Save, Loader2 } from 'lucide-react'
import { api } from '@/lib/api'

interface DaySchedule {
  isOpen: boolean
  openTime: string
  closeTime: string
}

interface OpenHours {
  monday: DaySchedule
  tuesday: DaySchedule
  wednesday: DaySchedule
  thursday: DaySchedule
  friday: DaySchedule
  saturday: DaySchedule
  sunday: DaySchedule
}

interface ConfigItem {
  key: string
  value: string
  type: string
}

const DAYS = [
  { key: 'monday', label: 'Lundi', labelEn: 'Monday' },
  { key: 'tuesday', label: 'Mardi', labelEn: 'Tuesday' },
  { key: 'wednesday', label: 'Mercredi', labelEn: 'Wednesday' },
  { key: 'thursday', label: 'Jeudi', labelEn: 'Thursday' },
  { key: 'friday', label: 'Vendredi', labelEn: 'Friday' },
  { key: 'saturday', label: 'Samedi', labelEn: 'Saturday' },
  { key: 'sunday', label: 'Dimanche', labelEn: 'Sunday' },
]

// Query keys factory
const configKeys = {
  all: ['admin', 'config'] as const,
  lists: () => [...configKeys.all, 'list'] as const,
}

// API functions
async function fetchConfigs(): Promise<ConfigItem[]> {
  return api.get<ConfigItem[]>('/api/admin/config')
}

async function updateOpenHours(openHours: OpenHours): Promise<void> {
  return api.post('/api/admin/config', {
    configs: [
      {
        key: 'open_hours',
        value: JSON.stringify(openHours),
        type: 'json',
      },
    ],
  })
}

export default function AdminOpenHoursPage() {
  const queryClient = useQueryClient()
  const [openHours, setOpenHours] = useState<OpenHours>({
    monday: { isOpen: true, openTime: '08:00', closeTime: '20:00' },
    tuesday: { isOpen: true, openTime: '08:00', closeTime: '20:00' },
    wednesday: { isOpen: true, openTime: '08:00', closeTime: '20:00' },
    thursday: { isOpen: true, openTime: '08:00', closeTime: '20:00' },
    friday: { isOpen: true, openTime: '08:00', closeTime: '20:00' },
    saturday: { isOpen: true, openTime: '08:00', closeTime: '20:00' },
    sunday: { isOpen: true, openTime: '08:00', closeTime: '20:00' },
  })

  // Fetch configs with React Query
  const { data: configs = [], isLoading } = useQuery({
    queryKey: configKeys.lists(),
    queryFn: fetchConfigs,
  })

  // Update local state when configs are loaded
  useEffect(() => {
    if (configs.length > 0) {
      const hoursConfig = configs.find((c: ConfigItem) => c.key === 'open_hours')
      if (hoursConfig) {
        try {
          const parsedHours = JSON.parse(hoursConfig.value)
          // Only update if different to avoid infinite loop
          if (JSON.stringify(parsedHours) !== JSON.stringify(openHours)) {
            setOpenHours(parsedHours)
          }
        } catch (error) {
          console.error('Failed to parse open hours config:', error)
        }
      }
    }
  }, [configs])

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: updateOpenHours,
    onSuccess: () => {
      toast.success('Heures d\'ouverture enregistrées avec succès')
      queryClient.invalidateQueries({ queryKey: configKeys.lists() })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de l\'enregistrement')
    },
  })

  const handleSave = () => {
    saveMutation.mutate(openHours)
  }

  const handleDayChange = (day: keyof OpenHours, field: keyof DaySchedule, value: boolean | string) => {
    setOpenHours(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value,
      },
    }))
  }

  const copyToAll = (dayKey: keyof OpenHours) => {
    const sourceDay = openHours[dayKey]
    setOpenHours({
      ...openHours,
      monday: { ...sourceDay },
      tuesday: { ...sourceDay },
      wednesday: { ...sourceDay },
      thursday: { ...sourceDay },
      friday: { ...sourceDay },
      saturday: { ...sourceDay },
      sunday: { ...sourceDay },
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Heures d'Ouverture</h1>
          <p className="text-muted-foreground">Configurez les heures d'ouverture du club</p>
        </div>
        <Button onClick={handleSave} disabled={saveMutation.isPending}>
          {saveMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Enregistrement...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Enregistrer
            </>
          )}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Horaires d'Ouverture
            </CardTitle>
            <CardDescription>
              Définissez les jours et heures d'ouverture pour chaque jour de la semaine
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {DAYS.map((day) => (
                <div key={day.key} className="flex flex-col md:flex-row md:items-center gap-4 p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="font-semibold text-lg">{day.label}</span>
                      <span className="text-sm text-muted-foreground">({day.labelEn})</span>
                    </div>

                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={openHours[day.key as keyof OpenHours].isOpen}
                          onChange={(e) => handleDayChange(day.key as keyof OpenHours, 'isOpen', e.target.checked)}
                          className="h-4 w-4 rounded border-gray-300"
                        />
                        Ouvert
                      </label>
                    </div>
                  </div>

                  {openHours[day.key as keyof OpenHours].isOpen && (
                    <div className="flex-1 flex items-center gap-4">
                      <div className="space-y-1">
                        <Label htmlFor={`${day.key}-open`}>Ouverture</Label>
                        <Input
                          id={`${day.key}-open`}
                          type="time"
                          value={openHours[day.key as keyof OpenHours].openTime}
                          onChange={(e) => handleDayChange(day.key as keyof OpenHours, 'openTime', e.target.value)}
                        />
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={`${day.key}-close`}>Fermeture</Label>
                        <Input
                          id={`${day.key}-close`}
                          type="time"
                          value={openHours[day.key as keyof OpenHours].closeTime}
                          onChange={(e) => handleDayChange(day.key as keyof OpenHours, 'closeTime', e.target.value)}
                        />
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToAll(day.key as keyof OpenHours)}
                        className="mt-6 md:mt-0"
                      >
                        Copier à tous
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Preview Section */}
      <Card>
        <CardHeader>
          <CardTitle>Aperçu</CardTitle>
          <CardDescription>
            Voici comment les heures apparaîtront pour les utilisateurs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-4">
            {DAYS.map((day) => {
              const schedule = openHours[day.key as keyof OpenHours]
              return (
                <div
                  key={day.key}
                  className={`p-3 rounded-lg border ${
                    schedule.isOpen ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="font-medium">{day.label}</div>
                  <div className={`text-sm ${schedule.isOpen ? 'text-green-700' : 'text-gray-500'}`}>
                    {schedule.isOpen ? `${schedule.openTime} - ${schedule.closeTime}` : 'Fermé'}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
