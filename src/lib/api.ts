// API service layer for making HTTP requests
// Can use either axios or fetch as the underlying implementation

import { toast } from 'sonner'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

interface ApiResponse<T = any> {
  data: T
  error?: string
  message?: string
}

interface RequestConfig {
  method?: HttpMethod
  body?: any
  headers?: Record<string, string>
  params?: Record<string, string | number | boolean>
}

// Using fetch as the implementation (can be switched to axios later)
class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = '') {
    this.baseUrl = baseUrl
  }

  private async request<T = any>(
    endpoint: string,
    config: RequestConfig = {}
  ): Promise<T> {
    const {
      method = 'GET',
      body,
      headers = {},
      params,
    } = config

    // Build URL with query parameters
    let url = `${this.baseUrl}${endpoint}`
    if (params && Object.keys(params).length > 0) {
      const searchParams = new URLSearchParams()
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value))
        }
      })
      url += `?${searchParams.toString()}`
    }

    // Build fetch options
    const options: RequestInit = {
      method,
    }

    // Handle FormData separately (don't set Content-Type, let browser set it with boundary)
    if (body instanceof FormData) {
      options.body = body
    } else {
      options.headers = {
        'Content-Type': 'application/json',
        ...headers,
      }
      if (body && method !== 'GET') {
        options.body = JSON.stringify(body)
      }
    }

    try {
      const response = await fetch(url, options)

      // Handle non-JSON responses (like 204 No Content)
      if (response.status === 204) {
        return undefined as T
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.message || `HTTP ${response.status}`)
      }

      return data
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message)
        throw error
      }
      throw new Error('An unexpected error occurred')
    }
  }

  async get<T = any>(endpoint: string, params?: Record<string, string | number>): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET', params })
  }

  async post<T = any>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, { method: 'POST', body })
  }

  async put<T = any>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, { method: 'PUT', body })
  }

  async patch<T = any>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, { method: 'PATCH', body })
  }

  async delete<T = any>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }
}

// Create and export API client instance
export const api = new ApiClient()

// API endpoint definitions for better type safety and organization
export const apiEndpoints = {
  // Courts
  courts: {
    list: () => '/api/courts',
    availability: (params: { date: string; startTime?: string; endTime?: string }) =>
      `/api/courts/availability?${new URLSearchParams(params as any).toString()}`,
    admin: {
      list: () => '/api/admin/courts',
      byId: (id: string) => `/api/admin/courts/${id}`,
      availability: (courtId?: string) =>
        courtId ? `/api/admin/courts/availability?courtId=${courtId}` : '/api/admin/courts/availability',
    },
  },

  // Equipment
  equipment: {
    list: () => '/api/equipment',
    admin: {
      list: () => '/api/admin/equipment',
      byId: (id: string) => `/api/admin/equipment/${id}`,
      pricing: (id: string) => `/api/admin/equipment/${id}/pricing`,
    },
  },

  // Reservations
  reservations: {
    list: (params?: { status?: string; limit?: number; offset?: number }) => {
      const searchParams = new URLSearchParams()
      if (params?.status) searchParams.append('status', params.status)
      if (params?.limit) searchParams.append('limit', String(params.limit))
      if (params?.offset) searchParams.append('offset', String(params.offset))
      const queryString = searchParams.toString()
      return `/api/reservations${queryString ? `?${queryString}` : ''}`
    },
    my: (params?: { status?: string; limit?: number; offset?: number }) => {
      const searchParams = new URLSearchParams()
      if (params?.status) searchParams.append('status', params.status)
      if (params?.limit) searchParams.append('limit', String(params.limit))
      if (params?.offset) searchParams.append('offset', String(params.offset))
      const queryString = searchParams.toString()
      return `/api/reservations${queryString ? `?${queryString}` : ''}`
    },
    admin: {
      list: (params?: { status?: string; limit?: number; offset?: number }) => {
        const searchParams = new URLSearchParams()
        if (params?.status) searchParams.append('status', params.status)
        if (params?.limit) searchParams.append('limit', String(params.limit))
        if (params?.offset) searchParams.append('offset', String(params.offset))
        const queryString = searchParams.toString()
        return `/api/admin/reservations${queryString ? `?${queryString}` : ''}`
      },
      byId: (id: string) => `/api/admin/reservations/${id}`,
    },
  },

  // Subscriptions
  subscriptions: {
    plans: () => '/api/subscriptions/plans',
    my: () => '/api/subscriptions/my',
    admin: {
      list: () => '/api/admin/subscriptions',
      plans: () => '/api/admin/subscriptions/plans',
    },
  },

  // Users
  users: {
    list: () => '/api/admin/users',
    balance: () => '/api/user/balance',
    transactions: (params?: { limit?: number }) => {
      const searchParams = new URLSearchParams()
      if (params?.limit) searchParams.append('limit', String(params.limit))
      const queryString = searchParams.toString()
      return `/api/user/balance/transactions${queryString ? `?${queryString}` : ''}`
    },
    admin: {
      balanceRequests: (params?: { status?: string; limit?: number }) => {
        const searchParams = new URLSearchParams()
        if (params?.status) searchParams.append('status', params.status)
        if (params?.limit) searchParams.append('limit', String(params.limit))
        const queryString = searchParams.toString()
        return `/api/admin/balance-requests${queryString ? `?${queryString}` : ''}`
      },
    },
  },

  // Content
  content: {
    admin: {
      list: () => '/api/admin/content',
      bySlug: (slug: string) => `/api/admin/content/${slug}`,
    },
  },

  // Sports
  sports: {
    list: () => '/api/admin/sports',
  },

  // Gallery
  gallery: {
    admin: {
      list: (category?: string) =>
        category ? `/api/admin/gallery?category=${category}` : '/api/admin/gallery',
    },
  },

  // Testimonials
  testimonials: {
    admin: {
      list: (status?: string, limit?: number) => {
        const searchParams = new URLSearchParams()
        if (status) searchParams.append('status', status)
        if (limit) searchParams.append('limit', String(limit))
        const queryString = searchParams.toString()
        return `/api/admin/testimonials${queryString ? `?${queryString}` : ''}`
      },
    },
  },

  // Feedbacks
  feedbacks: {
    admin: {
      list: (params?: { status?: string; priority?: string; limit?: number }) => {
        const searchParams = new URLSearchParams()
        if (params?.status) searchParams.append('status', params.status)
        if (params?.priority) searchParams.append('priority', params.priority)
        if (params?.limit) searchParams.append('limit', String(params.limit))
        const queryString = searchParams.toString()
        return `/api/admin/feedback${queryString ? `?${queryString}` : ''}`
      },
    },
  },

  // Contact Info
  contactInfo: {
    admin: {
      get: () => '/api/admin/contact-info',
    },
  },

  // Pricing
  pricing: {
    admin: {
      courts: () => '/api/admin/pricing/courts',
      courtById: (id: string) => `/api/admin/pricing/courts/${id}`,
      equipment: () => '/api/admin/pricing/equipment',
    },
  },

  // Coaches
  coaches: {
    list: () => '/api/coaches',
  },

  // Config/Settings
  config: {
    get: () => '/api/admin/config',
  },
}

export default api
