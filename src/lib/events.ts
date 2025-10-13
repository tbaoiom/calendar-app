export interface Event {
  id: string
  title: string
  description?: string
  startDate: Date
  endDate?: Date
  allDay: boolean
  location?: string
  color: string
  type: 'CUSTOM' | 'HOLIDAY' | 'MOVIE' | 'GAME' | 'CONCERT' | 'SPORTS' | 'CONFERENCE' | 'OTHER'
  isRecurring?: boolean
  recurrenceRule?: string
  createdAt: Date
  updatedAt: Date
}

export interface CreateEventData {
  title: string
  description?: string
  startDate: Date
  endDate?: Date
  allDay: boolean
  location?: string
  color: string
  type: 'CUSTOM' | 'HOLIDAY' | 'MOVIE' | 'GAME' | 'CONCERT' | 'SPORTS' | 'CONFERENCE' | 'OTHER'
  isRecurring?: boolean
  recurrenceRule?: string
}

export interface UpdateEventData extends Partial<CreateEventData> {
  id: string
}

// Local storage key for events
const EVENTS_STORAGE_KEY = 'calendar_events'

// Helper functions for localStorage
const saveEventsToStorage = (events: Event[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events))
  }
}

const loadEventsFromStorage = (): Event[] => {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(EVENTS_STORAGE_KEY)
    if (!stored) return []
    
    const parsedEvents = JSON.parse(stored)
    // Convert date strings back to Date objects
    return parsedEvents.map((event: { startDate: string; endDate?: string; createdAt: string; updatedAt?: string; [key: string]: unknown }) => ({
      ...event,
      startDate: new Date(event.startDate),
      endDate: event.endDate ? new Date(event.endDate) : undefined,
      createdAt: new Date(event.createdAt),
      updatedAt: event.updatedAt ? new Date(event.updatedAt) : new Date()
    }))
  } catch (error) {
    console.error('Error loading events from storage:', error)
    return []
  }
}

// Initialize events array with default events if none exist
const getInitialEvents = (): Event[] => {
  const storedEvents = loadEventsFromStorage()
  
  // If no stored events, return default events
  if (storedEvents.length === 0) {
    const defaultEvents: Event[] = [
      {
        id: '1',
        title: 'Team Meeting',
        description: 'Weekly team standup meeting',
        startDate: new Date(2024, 8, 26, 10, 0),
        endDate: new Date(2024, 8, 26, 11, 0),
        allDay: false,
        location: 'Conference Room A',
        color: 'blue',
        type: 'CUSTOM',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: '2',
        title: 'Project Deadline',
        description: 'Final submission for Q3 project',
        startDate: new Date(2024, 8, 30),
        allDay: true,
        color: 'red',
        type: 'CUSTOM',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: '3',
        title: 'Movie Night - Dune 2',
        description: 'Watching the new Dune movie with friends',
        startDate: new Date(2024, 8, 28, 19, 30),
        endDate: new Date(2024, 8, 28, 22, 0),
        allDay: false,
        location: 'AMC Theater',
        color: 'purple',
        type: 'MOVIE',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]
    
    // Save default events to storage
    saveEventsToStorage(defaultEvents)
    return defaultEvents
  }
  
  return storedEvents
}

// Events array - will be initialized when first accessed
let events: Event[] | null = null

// Initialize events if not already done
const initializeEvents = () => {
  if (events === null) {
    events = getInitialEvents()
  }
  return events
}

export const eventService = {
  // Get all events
  async getEvents(): Promise<Event[]> {
    const eventsList = initializeEvents()
    return [...eventsList]
  },

  // Get events for a specific date range
  async getEventsForDateRange(startDate: Date, endDate: Date): Promise<Event[]> {
    const eventsList = initializeEvents()
    return eventsList.filter(event => 
      event.startDate >= startDate && event.startDate <= endDate
    )
  },

  // Get events for a specific date
  async getEventsForDate(date: Date): Promise<Event[]> {
    const eventsList = initializeEvents()
    const startOfDay = new Date(date)
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay = new Date(date)
    endOfDay.setHours(23, 59, 59, 999)
    
    return eventsList.filter(event => 
      event.startDate >= startOfDay && event.startDate <= endOfDay
    )
  },

  // Create a new event
  async createEvent(eventData: CreateEventData): Promise<Event> {
    const eventsList = initializeEvents()
    const newEvent: Event = {
      id: Date.now().toString(),
      ...eventData,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    eventsList.push(newEvent)
    saveEventsToStorage(eventsList)
    return newEvent
  },

  // Update an existing event
  async updateEvent(eventData: UpdateEventData): Promise<Event> {
    const eventsList = initializeEvents()
    const eventIndex = eventsList.findIndex(e => e.id === eventData.id)
    if (eventIndex === -1) {
      throw new Error('Event not found')
    }

    const updatedEvent = {
      ...eventsList[eventIndex],
      ...eventData,
      updatedAt: new Date()
    }
    
    eventsList[eventIndex] = updatedEvent
    saveEventsToStorage(eventsList)
    return updatedEvent
  },

  // Delete an event
  async deleteEvent(eventId: string): Promise<void> {
    const eventsList = initializeEvents()
    const eventIndex = eventsList.findIndex(e => e.id === eventId)
    if (eventIndex === -1) {
      throw new Error('Event not found')
    }
    
    eventsList.splice(eventIndex, 1)
    saveEventsToStorage(eventsList)
  },

  // Get event by ID
  async getEventById(eventId: string): Promise<Event | null> {
    const eventsList = initializeEvents()
    return eventsList.find(e => e.id === eventId) || null
  }
}

export const eventColors = [
  { name: 'Blue', value: 'blue' },
  { name: 'Red', value: 'red' },
  { name: 'Green', value: 'green' },
  { name: 'Yellow', value: 'yellow' },
  { name: 'Purple', value: 'purple' },
  { name: 'Pink', value: 'pink' },
  { name: 'Orange', value: 'orange' },
  { name: 'Gray', value: 'gray' }
]

export const eventTypes = [
  { name: 'Custom', value: 'CUSTOM' },
  { name: 'Holiday', value: 'HOLIDAY' },
  { name: 'Movie', value: 'MOVIE' },
  { name: 'Game', value: 'GAME' },
  { name: 'Concert', value: 'CONCERT' },
  { name: 'Sports', value: 'SPORTS' },
  { name: 'Conference', value: 'CONFERENCE' },
  { name: 'Other', value: 'OTHER' }
]
