'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Calendar, Star, Plus, Loader2 } from 'lucide-react'
import { RAWGService, type RAWGGame } from '@/lib/rawg'
import { eventService, type CreateEventData } from '@/lib/events'
import Image from 'next/image'

export default function GamesPage() {
  const [games, setGames] = useState<RAWGGame[]>([])
  const [loading, setLoading] = useState(true)
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGame, setSelectedGame] = useState<RAWGGame | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [eventFormData, setEventFormData] = useState({
    eventDate: '',
    eventTime: '',
    location: ''
  })
  const [isAddingEvent, setIsAddingEvent] = useState(false)
  const [addedGames, setAddedGames] = useState<Set<number>>(new Set())
  const [showNotification, setShowNotification] = useState(false)
  const [notificationMessage, setNotificationMessage] = useState('')

  // load added games from localstorage on mount
  useEffect(() => {
    const savedAddedGames = localStorage.getItem('addedGames')
    if (savedAddedGames) {
      try {
        const gameIds = JSON.parse(savedAddedGames)
        setAddedGames(new Set(gameIds))
      } catch (error) {
        console.error('error loading added games:', error)
      }
    }
    loadGames()
  }, [])

  const loadGames = async (page: number = 1) => {
    try {
      setLoading(true)
      
      // Load all pages of upcoming games to get comprehensive data
      const allGames = []
      let currentPage = 1
      let hasMorePages = true
      
      console.log('Loading all upcoming games...')
      
      while (hasMorePages && currentPage <= 10) {
        try {
          const response = await RAWGService.getUpcomingGames(currentPage)
          console.log(`Page ${currentPage}: ${response.results.length} games`)
          allGames.push(...response.results)
          
          if (currentPage >= Math.ceil(response.count / 20)) {
            hasMorePages = false
          } else {
            currentPage++
          }
        } catch (error) {
          console.error(`Error loading page ${currentPage}:`, error)
          hasMorePages = false
        }
      }
      
      console.log(`Total games loaded: ${allGames.length}`)
      
      // Remove duplicates based on game ID
      const uniqueGames = allGames.reduce((acc, game) => {
        if (!acc.find(g => g.id === game.id)) {
          acc.push(game)
        }
        return acc
      }, [] as RAWGGame[])
      
      console.log(`Unique games after deduplication: ${uniqueGames.length}`)
      
      // Filter for upcoming games with release dates and covers
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      const upcomingGames = uniqueGames.filter(game => {
        if (!game.released || !game.background_image) return false
        
        const releaseDate = new Date(game.released)
        // Only include games released tomorrow or later
        const isUpcoming = releaseDate > today
        
        return isUpcoming
      })
      
      // Sort by release date (earliest first)
      const sortedGames = upcomingGames.sort((a, b) => {
        const dateA = new Date(a.released)
        const dateB = new Date(b.released)
        if (isNaN(dateA.getTime()) && isNaN(dateB.getTime())) return 0
        if (isNaN(dateA.getTime())) return 1
        if (isNaN(dateB.getTime())) return -1
        return dateA.getTime() - dateB.getTime()
      })
      
      console.log(`Filtered upcoming games: ${sortedGames.length}`)
      console.log('First 10 games:', sortedGames.slice(0, 10).map(g => `${g.name} (${g.released})`))
      
      setGames(sortedGames)
      setTotalPages(1) // Since we're loading all pages at once
      setCurrentPage(1)
    } catch (error) {
      console.error('Error loading games:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      loadGames()
      return
    }

    try {
      setSearchLoading(true)
      const response = await RAWGService.searchGames(query)
      
      // Remove duplicates based on game ID
      const uniqueGames = response.results.reduce((acc, game) => {
        if (!acc.find(g => g.id === game.id)) {
          acc.push(game)
        }
        return acc
      }, [] as RAWGGame[])
      
      // Apply same filtering as loadGames
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      const upcomingGames = uniqueGames.filter(game => {
        if (!game.released || !game.background_image) return false
        
        const releaseDate = new Date(game.released)
        // Only include games released tomorrow or later
        const isUpcoming = releaseDate > today
        
        return isUpcoming
      })
      
      // Sort by release date
      const sortedGames = upcomingGames.sort((a, b) => {
        const dateA = new Date(a.released)
        const dateB = new Date(b.released)
        if (isNaN(dateA.getTime()) && isNaN(dateB.getTime())) return 0
        if (isNaN(dateA.getTime())) return 1
        if (isNaN(dateB.getTime())) return -1
        return dateA.getTime() - dateB.getTime()
      })
      
      setGames(sortedGames)
      setTotalPages(1)
      setCurrentPage(1)
    } catch (error) {
      console.error('Error searching games:', error)
    } finally {
      setSearchLoading(false)
    }
  }, [])

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm.trim()) {
        handleSearch(searchTerm)
      } else {
        loadGames()
      }
    }, 500)

    return () => clearTimeout(timeoutId)
  }, [searchTerm, handleSearch])

  const handleAddToCalendar = (game: RAWGGame) => {
    setSelectedGame(game)
    setEventFormData({
      eventDate: game.released || '',
      eventTime: '00:00', // Default to midnight
      location: ''
    })
    setShowAddModal(true)
  }

  const handleSaveEvent = async () => {
    if (!selectedGame) return

    setIsAddingEvent(true)
    try {
      const eventData: CreateEventData = {
        title: selectedGame.name,
        description: `Game: ${selectedGame.name}`,
        startDate: new Date(`${eventFormData.eventDate}T${eventFormData.eventTime}`),
        allDay: false,
        location: eventFormData.location || undefined,
        color: 'purple',
        type: 'GAME'
      }

      await eventService.createEvent(eventData)
      
      // add game to added set and save to localstorage
      const updatedAddedGames = new Set(addedGames).add(selectedGame.id)
      setAddedGames(updatedAddedGames)
      localStorage.setItem('addedGames', JSON.stringify(Array.from(updatedAddedGames)))
      
      // show success notification
      setNotificationMessage(`"${selectedGame.name}" added to calendar!`)
      setShowNotification(true)
      
      // hide notification after 3 seconds
      setTimeout(() => {
        setShowNotification(false)
      }, 3000)
      
      setShowAddModal(false)
    } catch (error) {
      console.error('Error creating event:', error)
      // Show error notification
      setNotificationMessage('Failed to add game to calendar')
      setShowNotification(true)
      setTimeout(() => {
        setShowNotification(false)
      }, 3000)
    } finally {
      setIsAddingEvent(false)
    }
  }

  const filteredGames = games.filter(game =>
    game.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    game.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Upcoming Games</h1>
          <p className="text-gray-600">Discover and track upcoming video game releases</p>
      </div>

      {/* Search */}
      <div className="mb-8">
        <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
          <input
            type="text"
            placeholder="Search games..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
          />
        </div>
      </div>

        {/* Loading State */}
        {(loading || searchLoading) ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            <span className="ml-2 text-gray-600">Loading games...</span>
          </div>
        ) : (
          <>
      {/* Games Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredGames.map((game) => (
                <div key={game.id} className="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow relative">
                  <div className="aspect-[2/3] relative">
                    {RAWGService.getCoverUrl(game.background_image) ? (
                      <Image
                        src={RAWGService.getCoverUrl(game.background_image)!}
                        alt={game.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
              <div className="text-gray-400 text-center">
                          <div className="w-16 h-16 mx-auto mb-2 bg-gray-300 rounded"></div>
                          <p className="text-sm">No Cover</p>
              </div>
                      </div>
                    )}
                    
                    {/* Add button or Added indicator */}
                    {addedGames.has(game.id) ? (
                      <div className="absolute bottom-2 right-2 w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center shadow-lg">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleAddToCalendar(game)}
                        className="absolute bottom-2 right-2 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors shadow-lg"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    )}
            </div>
            
            <div className="p-4">
                    <h3 className="font-bold text-lg mb-2 line-clamp-2 text-black">{game.name}</h3>
                    
                    <div className="flex items-center text-sm text-black mb-2">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                        {RAWGService.formatReleaseDate(game.released)}
                </div>
              </div>
              
                    {game.genres && game.genres.length > 0 && (
                      <div className="text-sm text-gray-600 mb-2">
                        <span className="font-medium">Genres:</span> {RAWGService.formatGenres(game.genres)}
              </div>
                    )}

                    {game.platforms && game.platforms.length > 0 && (
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">Platforms:</span> {RAWGService.formatPlatforms(game.platforms)}
              </div>
                    )}
            </div>
          </div>
        ))}
      </div>

            {/* No Results */}
            {filteredGames.length === 0 && !loading && (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No games found</p>
                <p className="text-gray-400 text-sm mt-1">Try adjusting your search terms</p>
              </div>
            )}
          </>
        )}

      {/* Add to Calendar Modal */}
      {showAddModal && selectedGame && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
              <h3 className="text-lg font-bold text-black mb-4">
              Add &quot;{selectedGame.name}&quot; to Calendar
            </h3>
            
            <div className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-gray-800 mb-1">
                    Event Date
                </label>
                <input
                  type="date"
                    value={eventFormData.eventDate}
                    onChange={(e) => setEventFormData(prev => ({ ...prev, eventDate: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                />
              </div>
              
              <div>
                  <label className="block text-sm font-medium text-gray-800 mb-1">
                    Event Time
                </label>
                  <input
                    type="time"
                    value={eventFormData.eventTime}
                    onChange={(e) => setEventFormData(prev => ({ ...prev, eventTime: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                  />
              </div>
              
              <div>
                  <label className="block text-sm font-medium text-gray-800 mb-1">
                    Location (Optional)
                </label>
                  <input
                    type="text"
                    value={eventFormData.location}
                    onChange={(e) => setEventFormData(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="Store name or platform"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                  />
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                  onClick={handleSaveEvent}
                  disabled={isAddingEvent}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {isAddingEvent ? 'Adding...' : 'Add Event'}
              </button>
            </div>
          </div>
        </div>
      )}

        {/* Success/Error Notification */}
        {showNotification && (
          <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-2 duration-300">
            <div className="bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="font-medium">{notificationMessage}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}