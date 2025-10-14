import { db } from './db'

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
  userId?: string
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
  userId?: string
  isRecurring?: boolean
  recurrenceRule?: string
}

export interface UpdateEventData extends Partial<CreateEventData> {
  id: string
}

// events array - will be initialized when first accessed
let events: Event[] | null = null

// initialize events if not already done
const initializeEvents = () => {
  if (events === null) {
    events = []
  }
  return events
}

export const eventService = {
  // get all events for a user
  async getEvents(userId?: string): Promise<Event[]> {
    try {
      const dbEvents = await db.event.findMany({
        where: userId ? { userId } : undefined,
        orderBy: { startDate: 'asc' }
      })
      
      // convert to Event interface format
      return dbEvents.map(event => ({
        id: event.id,
        title: event.title,
        description: event.description || undefined,
        startDate: event.startDate,
        endDate: event.endDate || undefined,
        allDay: event.allDay,
        location: event.location || undefined,
        color: event.color,
        type: event.type as Event['type'],
        userId: event.userId || undefined,
        isRecurring: event.isRecurring,
        recurrenceRule: event.recurrenceRule || undefined,
        createdAt: event.createdAt,
        updatedAt: event.updatedAt
      }))
    } catch (error) {
      console.error('error fetching events from database:', error)
      return []
    }
  },

  // get events for a specific date range
  async getEventsForDateRange(startDate: Date, endDate: Date, userId?: string): Promise<Event[]> {
    try {
      const allEvents = await this.getEvents(userId)
      return allEvents.filter(event => 
        event.startDate >= startDate && event.startDate <= endDate
      )
    } catch (error) {
      console.error('error fetching events for date range:', error)
      return []
    }
  },

  // get events for a specific date
  async getEventsForDate(date: Date, userId?: string): Promise<Event[]> {
    const startOfDay = new Date(date)
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay = new Date(date)
    endOfDay.setHours(23, 59, 59, 999)
    
    return this.getEventsForDateRange(startOfDay, endOfDay, userId)
  },

  // create a new event
  async createEvent(eventData: CreateEventData): Promise<Event> {
    try {
      const newEvent = await db.event.create({
        data: {
          title: eventData.title,
          description: eventData.description || null,
          startDate: eventData.startDate,
          endDate: eventData.endDate || null,
          allDay: eventData.allDay,
          location: eventData.location || null,
          color: eventData.color,
          type: eventData.type,
          userId: eventData.userId || null,
          isRecurring: eventData.isRecurring || false,
          recurrenceRule: eventData.recurrenceRule || null
        }
      })

      return {
        id: newEvent.id,
        title: newEvent.title,
        description: newEvent.description || undefined,
        startDate: newEvent.startDate,
        endDate: newEvent.endDate || undefined,
        allDay: newEvent.allDay,
        location: newEvent.location || undefined,
        color: newEvent.color,
        type: newEvent.type as Event['type'],
        userId: newEvent.userId || undefined,
        isRecurring: newEvent.isRecurring,
        recurrenceRule: newEvent.recurrenceRule || undefined,
        createdAt: newEvent.createdAt,
        updatedAt: newEvent.updatedAt
      }
    } catch (error) {
      console.error('error creating event:', error)
      throw error
    }
  },

  // update an existing event
  async updateEvent(eventData: UpdateEventData): Promise<Event> {
    try {
      const { id, ...updateData } = eventData
      
      const updatedEvent = await db.event.update({
        where: { id },
        data: {
          ...updateData,
          description: updateData.description === undefined ? undefined : (updateData.description || null),
          endDate: updateData.endDate === undefined ? undefined : (updateData.endDate || null),
          location: updateData.location === undefined ? undefined : (updateData.location || null),
          recurrenceRule: updateData.recurrenceRule === undefined ? undefined : (updateData.recurrenceRule || null)
        }
      })

      return {
        id: updatedEvent.id,
        title: updatedEvent.title,
        description: updatedEvent.description || undefined,
        startDate: updatedEvent.startDate,
        endDate: updatedEvent.endDate || undefined,
        allDay: updatedEvent.allDay,
        location: updatedEvent.location || undefined,
        color: updatedEvent.color,
        type: updatedEvent.type as Event['type'],
        userId: updatedEvent.userId || undefined,
        isRecurring: updatedEvent.isRecurring,
        recurrenceRule: updatedEvent.recurrenceRule || undefined,
        createdAt: updatedEvent.createdAt,
        updatedAt: updatedEvent.updatedAt
      }
    } catch (error) {
      console.error('error updating event:', error)
      throw error
    }
  },

  // delete an event
  async deleteEvent(eventId: string): Promise<void> {
    try {
      await db.event.delete({
        where: { id: eventId }
      })
    } catch (error) {
      console.error('error deleting event:', error)
      throw error
    }
  }
}