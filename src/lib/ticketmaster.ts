import { format, parseISO } from 'date-fns'

export interface TicketmasterEvent {
  id: string
  name: string
  type: string
  url: string
  locale: string
  images: Array<{
    ratio: string
    url: string
    width: number
    height: number
    fallback: boolean
  }>
  sales: {
    public: {
      startDateTime: string
      endDateTime: string
    }
  }
  dates: {
    start: {
      localDate: string
      localTime: string
      dateTime: string
      dateTBD: boolean
      dateTBA: boolean
      timeTBA: boolean
      noSpecificTime: boolean
    }
    end?: {
      localDate: string
      localTime: string
      dateTime: string
      dateTBD: boolean
      dateTBA: boolean
      timeTBA: boolean
      noSpecificTime: boolean
    }
    timezone: string
    status: {
      code: string
    }
    spanMultipleDays: boolean
  }
  classifications: Array<{
    primary: boolean
    segment: {
      id: string
      name: string
    }
    genre: {
      id: string
      name: string
    }
    subGenre: {
      id: string
      name: string
    }
  }>
  priceRanges?: Array<{
    type: string
    currency: string
    min: number
    max: number
  }>
  _embedded?: {
    venues: Array<{
      id: string
      name: string
      type: string
      url: string
      locale: string
      images: Array<{
        ratio: string
        url: string
        width: number
        height: number
        fallback: boolean
      }>
      distance: number
      units: string
      address: {
        line1: string
      }
      city: {
        name: string
      }
      state: {
        name: string
        stateCode: string
      }
      country: {
        name: string
        countryCode: string
      }
      postalCode: string
      location: {
        longitude: string
        latitude: string
      }
      timezone: string
      accessibleSeating: boolean
      parkingDetail: string
      accessibleParking: boolean
      accessibleEntrance: string
      accessibleRestrooms: boolean
      accessibleTelephones: boolean
      accessibleWaterFountain: boolean
      accessibleATM: boolean
      generalInfo: {
        generalRule: string
        childRule: string
      }
      upcomingEvents: {
        _total: number
        ticketmaster: number
      }
      _links: {
        self: {
          href: string
        }
      }
    }>
    attractions?: Array<{
      id: string
      name: string
      type: string
      url: string
      locale: string
      images: Array<{
        ratio: string
        url: string
        width: number
        height: number
        fallback: boolean
      }>
      classifications: Array<{
        primary: boolean
        segment: {
          id: string
          name: string
        }
        genre: {
          id: string
          name: string
        }
        subGenre: {
          id: string
          name: string
        }
      }>
      upcomingEvents: {
        _total: number
        ticketmaster: number
      }
      _links: {
        self: {
          href: string
        }
      }
    }>
  }
}

export interface TicketmasterResponse {
  _embedded: {
    events: TicketmasterEvent[]
  }
  _links: {
    self: {
      href: string
    }
    next?: {
      href: string
    }
    prev?: {
      href: string
    }
  }
  page: {
    size: number
    totalElements: number
    totalPages: number
    number: number
  }
}

export class TicketmasterService {
  private static async fetchFromTicketmaster(params: {
    endpoint?: string
    page?: number
    size?: number
    keyword?: string
    city?: string
    stateCode?: string
    countryCode?: string
    startDateTime?: string
    endDateTime?: string
    classificationName?: string
  }): Promise<TicketmasterResponse> {
    const searchParams = new URLSearchParams()
    
    if (params.endpoint) searchParams.set('endpoint', params.endpoint)
    if (params.page !== undefined) searchParams.set('page', params.page.toString())
    if (params.size !== undefined) searchParams.set('size', params.size.toString())
    if (params.keyword) searchParams.set('keyword', params.keyword)
    if (params.city) searchParams.set('city', params.city)
    if (params.stateCode) searchParams.set('stateCode', params.stateCode)
    if (params.countryCode) searchParams.set('countryCode', params.countryCode)
    if (params.startDateTime) searchParams.set('startDateTime', params.startDateTime)
    if (params.endDateTime) searchParams.set('endDateTime', params.endDateTime)
    if (params.classificationName) searchParams.set('classificationName', params.classificationName)

    const response = await fetch(`/api/ticketmaster?${searchParams.toString()}`)
    
    if (!response.ok) {
      throw new Error(`Ticketmaster API error: ${response.status}`)
    }
    
    return response.json()
  }

  static async getUpcomingEvents(params: {
    location?: string
    keyword?: string
    page?: number
    size?: number
    startDate?: string
    endDate?: string
  } = {}): Promise<TicketmasterEvent[]> {
    try {
      const now = new Date()
      // Format dates as YYYY-MM-DDTHH:mm:ssZ for Ticketmaster API
      const startDateTime = params.startDate || now.toISOString().split('T')[0] + 'T00:00:00Z'
      const endDateTime = params.endDate || new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] + 'T23:59:59Z'

      // Parse location to extract city and state
      let city = ''
      let stateCode = ''
      
      if (params.location) {
        const locationParts = params.location.split(',').map(part => part.trim())
        if (locationParts.length >= 2) {
          city = locationParts[0]
          stateCode = locationParts[1]
        } else if (locationParts.length === 1) {
          // Try to determine if it's a city or state
          const location = locationParts[0]
          if (location.length === 2) {
            stateCode = location
          } else {
            city = location
          }
        }
      }

      console.log('Fetching Ticketmaster events with params:', {
        city,
        stateCode,
        startDateTime,
        endDateTime
      })

      const response = await this.fetchFromTicketmaster({
        endpoint: '/events.json',
        page: params.page || 0,
        size: params.size || 20,
        keyword: params.keyword,
        city,
        stateCode,
        countryCode: 'US',
        classificationName: 'Music'
      })

      console.log('Ticketmaster response received:', response)
      return response._embedded?.events || []
    } catch (error) {
      console.error('Error fetching Ticketmaster events:', error)
      // Return empty array instead of throwing to prevent app crashes
      return []
    }
  }

  static async searchEvents(query: string, location?: string): Promise<TicketmasterEvent[]> {
    try {
      const now = new Date()
      const endDateTime = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] + 'T23:59:59Z'

      // Parse location to extract city and state
      let city = ''
      let stateCode = ''
      
      if (location) {
        const locationParts = location.split(',').map(part => part.trim())
        if (locationParts.length >= 2) {
          city = locationParts[0]
          stateCode = locationParts[1]
        } else if (locationParts.length === 1) {
          const locationPart = locationParts[0]
          if (locationPart.length === 2) {
            stateCode = locationPart
          } else {
            city = locationPart
          }
        }
      }

      const response = await this.fetchFromTicketmaster({
        endpoint: '/events.json',
        page: 0,
        size: 20,
        keyword: query,
        city,
        stateCode,
        countryCode: 'US',
        classificationName: 'Music'
      })

      return response._embedded?.events || []
    } catch (error) {
      console.error('Error searching Ticketmaster events:', error)
      return []
    }
  }

  static formatEventDate(dateTime: string): string {
    try {
      const date = parseISO(dateTime)
      return format(date, 'PPP p') // e.g., Oct 27, 2025, 7:00 PM
    } catch (error) {
      console.error('Error formatting date:', dateTime, error)
      return dateTime
    }
  }

  static formatDateForInput(dateTime: string): string {
    try {
      // Format to 'YYYY-MM-DDTHH:MM' for datetime-local input
      return format(parseISO(dateTime), "yyyy-MM-dd'T'HH:mm")
    } catch (error) {
      console.error('Error formatting date for input:', dateTime, error)
      return ''
    }
  }

  static formatEventTime(event: TicketmasterEvent): string {
    const startDate = event.dates.start
    if (startDate.timeTBA || startDate.noSpecificTime) {
      return 'Time TBA'
    }
    
    if (startDate.localTime) {
      return startDate.localTime
    }
    
    return 'Time TBA'
  }

  static formatEventLocation(event: TicketmasterEvent): string {
    const venue = event._embedded?.venues?.[0]
    if (!venue) return 'Location TBA'
    
    const parts = []
    if (venue.city?.name) parts.push(venue.city.name)
    if (venue.state?.stateCode) parts.push(venue.state.stateCode)
    
    return parts.join(', ') || 'Location TBA'
  }

  static formatEventPrice(event: TicketmasterEvent): string {
    const priceRange = event.priceRanges?.[0]
    if (!priceRange) return 'Price TBA'
    
    const min = priceRange.min
    const max = priceRange.max
    
    if (min === max) {
      return `$${min.toFixed(0)}`
    }
    
    return `$${min.toFixed(0)} - $${max.toFixed(0)}`
  }

  static getEventImage(event: TicketmasterEvent): string | null {
    const images = event.images || []
    const venue = event._embedded?.venues?.[0]
    const venueImages = venue?.images || []
    
    // Try to get a good quality image
    const allImages = [...images, ...venueImages]
    const sortedImages = allImages
      .filter(img => img.width >= 200 && img.height >= 200)
      .sort((a, b) => b.width - a.width)
    
    return sortedImages[0]?.url || null
  }
}
