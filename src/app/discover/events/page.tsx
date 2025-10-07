'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Calendar, MapPin, Plus, Check } from 'lucide-react'
import { TicketmasterService, type TicketmasterEvent } from '@/lib/ticketmaster'
import { eventService } from '@/lib/events'
import Image from 'next/image'

export default function EventsPage() {
  const [events, setEvents] = useState<TicketmasterEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [selectedEvent, setSelectedEvent] = useState<TicketmasterEvent | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [eventFormData, setEventFormData] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    location: '',
    color: '#3B82F6'
  })
  const [addedEvents, setAddedEvents] = useState<Set<string>>(new Set())
  const [userLocation, setUserLocation] = useState('')

  // Load user location from localStorage on mount
  useEffect(() => {
    const savedLocation = localStorage.getItem('userLocation')
    if (savedLocation) {
      setUserLocation(savedLocation)
    }
  }, [])

  // Auto-search when userLocation changes
  useEffect(() => {
    if (userLocation.trim()) {
      loadEvents()
    }
  }, [userLocation])

  const loadEvents = async () => {
    try {
      setLoading(true)
      
      // Only show events if user has set a valid location
      let visibleEvents: TicketmasterEvent[] = []
      
      if (userLocation.trim()) {
        try {
          console.log('Fetching real events from Ticketmaster for location:', userLocation)
          const realEvents = await TicketmasterService.getUpcomingEvents({
            location: userLocation,
            page: currentPage - 1,
            size: 20
          })
          
          console.log('Ticketmaster API response:', realEvents.length, 'events')
          
          if (realEvents.length > 0) {
            // Sort events by date (earliest first)
            visibleEvents = realEvents.sort((a, b) => {
              const dateA = new Date(a.dates.start.dateTime)
              const dateB = new Date(b.dates.start.dateTime)
              return dateA.getTime() - dateB.getTime()
            })
            setTotalPages(Math.ceil(realEvents.length / 20) || 1)
          } else {
            console.log('No events found from Ticketmaster API')
          }
        } catch (apiError) {
          console.log('Ticketmaster API failed:', apiError)
          // Don't show error to user, just log it and show empty state
        }
      }

      console.log('User location:', userLocation, 'visible:', visibleEvents.length)
      setEvents(visibleEvents)
      setCurrentPage(1)
    } catch (error) {
      console.error('Error loading events:', error)
      setEvents([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      loadEvents()
      return
    }

    try {
      setLoading(true)
      const searchResults = await TicketmasterService.searchEvents(query, userLocation)
      // Sort search results by date (earliest first)
      const sortedResults = searchResults.sort((a, b) => {
        const dateA = new Date(a.dates.start.dateTime)
        const dateB = new Date(b.dates.start.dateTime)
        return dateA.getTime() - dateB.getTime()
      })
      setEvents(sortedResults)
      setTotalPages(1)
      setCurrentPage(1)
    } catch (error) {
      console.error('Error searching events:', error)
      setEvents([])
    } finally {
      setLoading(false)
    }
  }, [userLocation])

  const handleSaveLocation = () => {
    if (userLocation.trim()) {
      localStorage.setItem('userLocation', userLocation.trim())
      // Events will auto-load due to useEffect watching userLocation
    }
  }

  const handleLocationChange = (newLocation: string) => {
    setUserLocation(newLocation)
    // Auto-save to localStorage when user types
    if (newLocation.trim()) {
      localStorage.setItem('userLocation', newLocation.trim())
    }
  }

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // Mock reverse geocoding - in a real app, you'd use a geocoding service
          const mockLocation = 'Denver, CO' // Default to Denver for demo
          handleLocationChange(mockLocation)
          // Events will auto-load due to useEffect watching userLocation
        },
        (error) => {
          console.error('Geolocation error:', error)
          alert('Unable to get your location. Please enter it manually.')
        }
      )
    } else {
      alert('Geolocation is not supported by this browser.')
    }
  }

  const handleAddToCalendar = (event: TicketmasterEvent) => {
    setSelectedEvent(event)
    setEventFormData({
      title: event.name,
      description: event._embedded?.attractions?.[0]?.name || '',
      startDate: TicketmasterService.formatDateForInput(event.dates.start.dateTime),
      endDate: TicketmasterService.formatDateForInput(event.dates.end?.dateTime || event.dates.start.dateTime),
      location: TicketmasterService.formatEventLocation(event),
      color: '#8B5CF6'
    })
    setShowAddModal(true)
  }

  const handleSaveEvent = async () => {
    try {
      const newEvent = {
        id: Date.now().toString(),
        title: eventFormData.title,
        description: eventFormData.description,
        startDate: new Date(eventFormData.startDate),
        endDate: new Date(eventFormData.endDate),
        location: eventFormData.location,
        color: eventFormData.color,
        type: 'CONCERT' as const,
        allDay: false
      }

      await eventService.createEvent(newEvent)
      setAddedEvents(prev => new Set([...prev, selectedEvent?.id || '']))
      setShowAddModal(false)
      setSelectedEvent(null)
    } catch (error) {
      console.error('Error saving event:', error)
    }
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    loadEvents()
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Discover Concerts & Music Events</h1>
        <p className="text-gray-600">Find upcoming concerts and music events in your area</p>
      </div>

      {/* Location and Search */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Enter your city, state"
                value={userLocation}
                onChange={(e) => handleLocationChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex gap-2 mt-2">
              <button
                onClick={handleUseCurrentLocation}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                Use Current Location
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Location is automatically saved and events will update as you type
            </p>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Events</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search concerts, artists..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  handleSearch(e.target.value)
                }}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Events Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading events...</p>
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-12">
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          {!userLocation ? (
            <>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Set Your Location First</h3>
              <p className="text-gray-600">Please enter your location above to see concerts and music events in your area.</p>
            </>
          ) : (
            <>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No events found in your area</h3>
              <p className="text-gray-600">Try adjusting your location or search terms to find more events.</p>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <div key={event.id} className="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow relative">
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="px-3 py-1 bg-purple-100 text-purple-800 text-sm font-medium rounded-full">
                    {event.type}
                  </span>
                  <span className="text-lg font-bold text-green-600">
                    {TicketmasterService.formatEventPrice(event)}
                  </span>
                </div>
                
                <h3 className="font-bold text-xl mb-3 line-clamp-2 text-black">{event.name}</h3>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-700">
                    <Calendar className="w-4 h-4 mr-2 text-purple-600" />
                    <span className="font-medium">{TicketmasterService.formatEventDate(event.dates.start.dateTime)}</span>
                  </div>
                  
                  <div className="flex items-center text-sm text-gray-700">
                    <MapPin className="w-4 h-4 mr-2 text-purple-600" />
                    <span className="truncate">{TicketmasterService.formatEventLocation(event)}</span>
                  </div>
                </div>

                {/* Add button or Added indicator */}
                <div className="flex justify-end">
                  {addedEvents.has(event.id) ? (
                    <div className="flex items-center px-4 py-2 bg-green-100 text-green-800 rounded-lg">
                      <Check className="w-4 h-4 mr-2" />
                      <span className="text-sm font-medium">Added to Calendar</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleAddToCalendar(event)}
                      className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      <span className="text-sm font-medium">Add to Calendar</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-8">
          <div className="flex space-x-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Add Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">Add Event to Calendar</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={eventFormData.title}
                  onChange={(e) => setEventFormData({...eventFormData, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={eventFormData.description}
                  onChange={(e) => setEventFormData({...eventFormData, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={eventFormData.startDate}
                    onChange={(e) => setEventFormData({...eventFormData, startDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input
                    type="date"
                    value={eventFormData.endDate}
                    onChange={(e) => setEventFormData({...eventFormData, endDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                  type="text"
                  value={eventFormData.location}
                  onChange={(e) => setEventFormData({...eventFormData, location: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEvent}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add to Calendar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}