'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import Calendar from '@/components/Calendar'
import EventForm from '@/components/EventForm'
import EventDetails from '@/components/EventDetails'
import { Plus, Calendar as CalendarIcon, Star } from 'lucide-react'
import { eventService, type Event } from '@/lib/events'
import Link from 'next/link'

export default function Home() {
  const { data: session, status } = useSession()
  const [events, setEvents] = useState<Event[]>([])
  const [showEventModal, setShowEventModal] = useState(false)
  const [showEventDetails, setShowEventDetails] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)

  useEffect(() => {
    loadEvents()
  }, [session])

  const loadEvents = async () => {
    try {
      // only load events if user is logged in
      const userId = session?.user?.email
      const eventsData = await eventService.getEvents(userId)
      setEvents(eventsData)
    } catch (error) {
      console.error('error loading events:', error)
    }
  }

  const handleDateClick = (date: Date) => {
    setSelectedDate(date)
    setEditingEvent(null)
    setShowEventModal(true)
  }

  const handleEventClick = (event: Event) => {
    setSelectedEvent(event)
    setShowEventDetails(true)
  }

  const handleEventSave = (event: Event) => {
    setEvents(prev => {
      const existingIndex = prev.findIndex(e => e.id === event.id)
      if (existingIndex >= 0) {
        const updated = [...prev]
        updated[existingIndex] = event
        return updated
      } else {
        return [...prev, event]
      }
    })
  }

  const handleEventDelete = async (eventId: string) => {
    try {
      await eventService.deleteEvent(eventId)
      setEvents(prev => prev.filter(e => e.id !== eventId))
    } catch (error) {
      console.error('Error deleting event:', error)
    }
  }

  const handleEditEvent = (event: Event) => {
    setEditingEvent(event)
    setShowEventModal(true)
  }

  // Show loading state
  if (status === 'loading') {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // Show landing page for unauthenticated users
  if (!session) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Your Personal Calendar Hub
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Track events, discover movies, games, and sports, customize your calendar, 
            and never miss important dates again.
          </p>
          
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <CalendarIcon className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Smart Calendar</h3>
              <p className="text-gray-600">
                Create events, track holidays, and customize your calendar with themes and backgrounds.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <Star className="w-12 h-12 text-purple-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Event Discovery</h3>
              <p className="text-gray-600">
                Discover upcoming movies, games, events, and sports to add to your calendar.
              </p>
            </div>
          </div>
          
          <div className="space-x-4">
            <Link
              href="/auth/signup"
              className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Get Started
            </Link>
            <Link
              href="/auth/signin"
              className="inline-block bg-gray-100 text-gray-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Show calendar for authenticated users
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back, {session.user?.name || 'User'}!
            </h1>
            <p className="text-gray-600">
              Track your events, discover new ones, and customize your experience.
            </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <CalendarIcon className="w-8 h-8 text-blue-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">This Month</p>
              <p className="text-2xl font-bold text-gray-900">{events.length}</p>
              <p className="text-sm text-gray-500">Events scheduled</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <Star className="w-8 h-8 text-yellow-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Upcoming</p>
              <p className="text-2xl font-bold text-gray-900">3</p>
              <p className="text-sm text-gray-500">This week</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <Plus className="w-8 h-8 text-green-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Quick Add</p>
              <button 
                onClick={() => setShowEventModal(true)}
                className="text-2xl font-bold text-gray-900 hover:text-green-600 transition-colors"
              >
                +
              </button>
              <p className="text-sm text-gray-500">New event</p>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar */}
      <Calendar 
        events={events}
        showHolidays={true}
        onDateClick={handleDateClick}
        onEventClick={handleEventClick}
      />

      {/* Event Form Modal */}
      <EventForm
        isOpen={showEventModal}
        onClose={() => setShowEventModal(false)}
        selectedDate={selectedDate}
        event={editingEvent}
        onSave={handleEventSave}
        onDelete={handleEventDelete}
      />

      {/* Event Details Modal */}
      <EventDetails
        isOpen={showEventDetails}
        onClose={() => setShowEventDetails(false)}
        event={selectedEvent}
        onEdit={handleEditEvent}
        onDelete={handleEventDelete}
      />
    </div>
  )
}
