'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

interface RuleSection {
  id: string
  title: string
  titleFr: string
  content: string
  type: 'REGULAR' | 'STRICT'
  listType: 'ORDERED' | 'UNORDERED'
  iconName: string | null
  iconUrl: string | null
  displayOrder: number
  isActive: boolean
}

interface ContactInfo {
  id: string
  address: string | null
  phonePrimary: string | null
  phoneSecondary: string | null
  emailPrimary: string | null
  emailSecondary: string | null
  website: string | null
  socialLinks: Record<string, string> | null
  workingHours: string | null
}

// Rules API hooks
export function useRules() {
  return useQuery<RuleSection[]>({
    queryKey: ['rules'],
    queryFn: async () => {
      const response = await fetch('/api/rules')
      if (!response.ok) throw new Error('Failed to fetch rules')
      return response.json()
    },
  })
}

export function useAdminRules() {
  return useQuery<RuleSection[]>({
    queryKey: ['admin', 'rules'],
    queryFn: async () => {
      const response = await fetch('/api/admin/rules')
      if (!response.ok) throw new Error('Failed to fetch rules')
      return response.json()
    },
  })
}

export function useCreateRule() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: Partial<RuleSection>) => {
      const response = await fetch('/api/admin/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create rule')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'rules'] })
      queryClient.invalidateQueries({ queryKey: ['rules'] })
      toast.success('Rule created successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useUpdateRule() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<RuleSection> }) => {
      const response = await fetch(`/api/admin/rules/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update rule')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'rules'] })
      queryClient.invalidateQueries({ queryKey: ['rules'] })
      toast.success('Rule updated successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useDeleteRule() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/rules/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete rule')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'rules'] })
      queryClient.invalidateQueries({ queryKey: ['rules'] })
      toast.success('Rule deleted successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

// Contact Info API hooks
export function useContactInfo() {
  return useQuery<ContactInfo>({
    queryKey: ['contact-info'],
    queryFn: async () => {
      const response = await fetch('/api/contact-info')
      if (!response.ok) throw new Error('Failed to fetch contact info')
      return response.json()
    },
  })
}

export function useAdminContactInfo() {
  return useQuery<ContactInfo>({
    queryKey: ['admin', 'contact-info'],
    queryFn: async () => {
      const response = await fetch('/api/admin/contact-info')
      if (!response.ok) throw new Error('Failed to fetch contact info')
      return response.json()
    },
  })
}

export function useUpdateContactInfo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: Partial<ContactInfo>) => {
      const response = await fetch('/api/admin/contact-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to save contact info')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-info'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'contact-info'] })
      toast.success('Contact info saved successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

// Equipment API hooks
export function useAdminEquipment() {
  return useQuery({
    queryKey: ['admin', 'equipment'],
    queryFn: async () => {
      const response = await fetch('/api/admin/equipment')
      if (!response.ok) throw new Error('Failed to fetch equipment')
      return response.json()
    },
  })
}

export function useCreateEquipment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: FormData) => {
      const response = await fetch('/api/admin/equipment', {
        method: 'POST',
        body: data,
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create equipment')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'equipment'] })
      toast.success('Equipment created successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useUpdateEquipment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FormData }) => {
      const response = await fetch(`/api/admin/equipment/${id}`, {
        method: 'PUT',
        body: data,
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update equipment')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'equipment'] })
      toast.success('Equipment updated successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useDeleteEquipment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/equipment/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete equipment')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'equipment'] })
      toast.success('Equipment deleted successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

// Courts API hooks
export function useAdminCourts() {
  return useQuery({
    queryKey: ['admin', 'courts'],
    queryFn: async () => {
      const response = await fetch('/api/admin/courts')
      if (!response.ok) throw new Error('Failed to fetch courts')
      return response.json()
    },
  })
}

export function useCreateCourt() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/admin/courts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create court')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'courts'] })
      toast.success('Court created successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useUpdateCourt() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await fetch(`/api/admin/courts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update court')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'courts'] })
      toast.success('Court updated successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useDeleteCourt() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/courts/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete court')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'courts'] })
      toast.success('Court deleted successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

// Sports API hooks
export function useAdminSports() {
  return useQuery({
    queryKey: ['admin', 'sports'],
    queryFn: async () => {
      const response = await fetch('/api/admin/sports')
      if (!response.ok) throw new Error('Failed to fetch sports')
      return response.json()
    },
  })
}

export function useCreateSport() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/admin/sports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create sport')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'sports'] })
      toast.success('Sport created successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useUpdateSport() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await fetch(`/api/admin/sports/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update sport')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'sports'] })
      toast.success('Sport updated successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useDeleteSport() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/sports/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete sport')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'sports'] })
      toast.success('Sport deleted successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
