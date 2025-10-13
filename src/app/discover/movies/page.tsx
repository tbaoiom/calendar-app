'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Calendar, Star, Plus, Loader2 } from 'lucide-react'
import { TMDBService, type TMDBMovie } from '@/lib/tmdb'
import { eventService, type CreateEventData } from '@/lib/events'
import Image from 'next/image'

export default function MoviesPage() {
  const [movies, setMovies] = useState<TMDBMovie[]>([])
  const [loading, setLoading] = useState(true)
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedMovie, setSelectedMovie] = useState<TMDBMovie | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [eventFormData, setEventFormData] = useState({
    eventDate: '',
    eventTime: '',
    location: ''
  })
  const [isAddingEvent, setIsAddingEvent] = useState(false)
  const [addedMovies, setAddedMovies] = useState<Set<number>>(new Set())
  const [showNotification, setShowNotification] = useState(false)
  const [notificationMessage, setNotificationMessage] = useState('')

  // load added movies from localstorage on mount
  useEffect(() => {
    const savedAddedMovies = localStorage.getItem('addedMovies')
    if (savedAddedMovies) {
      try {
        const movieIds = JSON.parse(savedAddedMovies)
        setAddedMovies(new Set(movieIds))
      } catch (error) {
        console.error('error loading added movies:', error)
      }
    }
    loadMovies()
  }, [])

  const loadMovies = async (page: number = 1) => {
    try {
      setLoading(true)
      
      // Load all pages of upcoming movies to get comprehensive data
      const allMovies = []
      let currentPage = 1
      let hasMorePages = true
      
      console.log('Loading all upcoming movies...')
      
      while (hasMorePages && currentPage <= 10) {
        try {
          const response = await TMDBService.getUpcomingMovies(currentPage)
          console.log(`Page ${currentPage}: ${response.results.length} movies`)
          allMovies.push(...response.results)
          
          if (currentPage >= response.total_pages) {
            hasMorePages = false
          } else {
            currentPage++
          }
        } catch (error) {
          console.error(`Error loading page ${currentPage}:`, error)
          hasMorePages = false
        }
      }
      
      console.log(`Total movies loaded: ${allMovies.length}`)
      
      // Remove duplicates based on movie ID
      const uniqueMovies = allMovies.reduce((acc, movie) => {
        if (!acc.find(m => m.id === movie.id)) {
          acc.push(movie)
        }
        return acc
      }, [] as TMDBMovie[])
      
      console.log(`Unique movies after deduplication: ${uniqueMovies.length}`)
      
      // Filter for upcoming movies, US releases, and anime
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      const upcomingMovies = uniqueMovies.filter(movie => {
        const releaseDate = new Date(movie.release_date)
        const isUpcoming = releaseDate >= today
        const hasPoster = movie.poster_path && movie.poster_path.trim() !== ''
        
        // Include US releases and anime
        const isUSRelease = movie.origin_country && movie.origin_country.includes('US')
        const isAnime = movie.original_language === 'ja' || 
                       (movie.original_title && movie.original_title.match(/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/)) ||
                       (movie.title && movie.title.toLowerCase().includes('anime'))
        
        // If no origin_country is specified, assume it's a US release
        const isLikelyUSRelease = !movie.origin_country || movie.origin_country.length === 0
        
        return isUpcoming && hasPoster && (isUSRelease || isAnime || isLikelyUSRelease)
      })
      
      // Sort by release date (earliest first)
      const sortedMovies = upcomingMovies.sort((a, b) => {
        const dateA = new Date(a.release_date)
        const dateB = new Date(b.release_date)
        if (isNaN(dateA.getTime()) && isNaN(dateB.getTime())) return 0
        if (isNaN(dateA.getTime())) return 1
        if (isNaN(dateB.getTime())) return -1
        return dateA.getTime() - dateB.getTime()
      })
      
      console.log(`Filtered upcoming movies: ${sortedMovies.length}`)
      console.log('First 10 movies:', sortedMovies.slice(0, 10).map(m => `${m.title} (${m.release_date})`))
      
      setMovies(sortedMovies)
      setTotalPages(1) // Since we're loading all pages at once
      setCurrentPage(1)
    } catch (error) {
      console.error('Error loading movies:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      loadMovies()
      return
    }

    try {
      setSearchLoading(true)
      const response = await TMDBService.searchMovies(query)
      
      // Remove duplicates based on movie ID
      const uniqueMovies = response.results.reduce((acc, movie) => {
        if (!acc.find(m => m.id === movie.id)) {
          acc.push(movie)
        }
        return acc
      }, [] as TMDBMovie[])
      
      // Apply same filtering as loadMovies
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      const upcomingMovies = uniqueMovies.filter(movie => {
        const releaseDate = new Date(movie.release_date)
        const isUpcoming = releaseDate >= today
        const hasPoster = movie.poster_path && movie.poster_path.trim() !== ''
        
        // Include US releases and anime
        const isUSRelease = movie.origin_country && movie.origin_country.includes('US')
        const isAnime = movie.original_language === 'ja' || 
                       (movie.original_title && movie.original_title.match(/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/)) ||
                       (movie.title && movie.title.toLowerCase().includes('anime'))
        
        const isLikelyUSRelease = !movie.origin_country || movie.origin_country.length === 0
        
        return isUpcoming && hasPoster && (isUSRelease || isAnime || isLikelyUSRelease)
      })
      
      // Sort by release date
      const sortedMovies = upcomingMovies.sort((a, b) => {
        const dateA = new Date(a.release_date)
        const dateB = new Date(b.release_date)
        if (isNaN(dateA.getTime()) && isNaN(dateB.getTime())) return 0
        if (isNaN(dateA.getTime())) return 1
        if (isNaN(dateB.getTime())) return -1
        return dateA.getTime() - dateB.getTime()
      })
      
      setMovies(sortedMovies)
      setTotalPages(1)
      setCurrentPage(1)
    } catch (error) {
      console.error('Error searching movies:', error)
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
        loadMovies()
      }
    }, 500)

    return () => clearTimeout(timeoutId)
  }, [searchTerm, handleSearch])

  const handleAddToCalendar = (movie: TMDBMovie) => {
    setSelectedMovie(movie)
    setEventFormData({
      eventDate: movie.release_date,
      eventTime: '19:00', // Default to 7 PM
      location: ''
    })
    setShowAddModal(true)
  }

  const handleSaveEvent = async () => {
    if (!selectedMovie) return

    setIsAddingEvent(true)
    try {
      const eventData: CreateEventData = {
        title: selectedMovie.title,
        description: `Movie: ${selectedMovie.title}`,
        startDate: new Date(`${eventFormData.eventDate}T${eventFormData.eventTime}`),
        allDay: false,
        location: eventFormData.location || undefined,
        color: 'blue',
        type: 'MOVIE'
      }

      await eventService.createEvent(eventData)
      
      // add movie to added set and save to localstorage
      const updatedAddedMovies = new Set(addedMovies).add(selectedMovie.id)
      setAddedMovies(updatedAddedMovies)
      localStorage.setItem('addedMovies', JSON.stringify(Array.from(updatedAddedMovies)))
      
      // show success notification
      setNotificationMessage(`"${selectedMovie.title}" added to calendar!`)
      setShowNotification(true)
      
      // hide notification after 3 seconds
      setTimeout(() => {
        setShowNotification(false)
      }, 3000)
      
      setShowAddModal(false)
    } catch (error) {
      console.error('Error creating event:', error)
      // Show error notification
      setNotificationMessage('Failed to add movie to calendar')
      setShowNotification(true)
      setTimeout(() => {
        setShowNotification(false)
      }, 3000)
    } finally {
      setIsAddingEvent(false)
    }
  }

  const filteredMovies = movies.filter(movie =>
    movie.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    movie.overview.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Discover Movies
        </h1>
        <p className="text-gray-600">
          Find upcoming and popular movies to add to your calendar.
        </p>
      </div>

      {/* Search */}
      <div className="mb-8">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search movies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {searchLoading && (
            <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 animate-spin" />
          )}
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Loading movies...</span>
        </div>
      ) : (
        <>
          {/* Movies Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMovies.map((movie) => (
              <div key={movie.id} className="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow relative">
                <div className="aspect-[2/3] relative">
                  {TMDBService.getPosterUrl(movie.poster_path) ? (
                    <Image
                      src={TMDBService.getPosterUrl(movie.poster_path)!}
                      alt={movie.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
                      <div className="text-gray-400 text-center">
                        <div className="w-16 h-16 mx-auto mb-2 bg-gray-300 rounded"></div>
                        <p className="text-sm">No Poster</p>
                      </div>
                    </div>
                  )}
                  
                  {/* Add button or Added indicator */}
                  {addedMovies.has(movie.id) ? (
                    <div className="absolute bottom-2 right-2 w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center shadow-lg">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleAddToCalendar(movie)}
                      className="absolute bottom-2 right-2 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors shadow-lg"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  )}
                </div>
                
                <div className="p-4">
                  <h3 className="font-bold text-lg mb-2 line-clamp-2 text-black">{movie.title}</h3>
                  
                  <div className="flex items-center text-sm text-black mb-2">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {TMDBService.formatReleaseDate(movie.release_date)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center space-x-2 mt-8">
              <button
                onClick={() => loadMovies(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              
              <span className="px-4 py-2 text-gray-600">
                Page {currentPage} of {totalPages}
              </span>
              
              <button
                onClick={() => loadMovies(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Add to Calendar Modal */}
      {showAddModal && selectedMovie && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
            <h3 className="text-lg font-bold text-black mb-4">
              Add &quot;{selectedMovie.title}&quot; to Calendar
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
                  placeholder="Theater name or address"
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
  )
}
