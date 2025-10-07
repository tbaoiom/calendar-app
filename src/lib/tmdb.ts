export interface TMDBMovie {
  id: number
  title: string
  overview: string
  release_date: string
  poster_path: string | null
  backdrop_path: string | null
  vote_average: number
  vote_count: number
  adult: boolean
  original_language: string
  original_title: string
  popularity: number
  genre_ids: number[]
  video: boolean
  origin_country?: string[]
}

export interface TMDBResponse {
  page: number
  results: TMDBMovie[]
  total_pages: number
  total_results: number
}

export interface TMDBGenre {
  id: number
  name: string
}

export interface TMDBGenresResponse {
  genres: TMDBGenre[]
}

const TMDB_API_KEY = process.env.TMDB_API_KEY || 'your-tmdb-api-key'
const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

export class TMDBService {
  private static async fetchFromTMDB(endpoint: string, params: Record<string, string> = {}) {
    const url = new URL('/api/tmdb', window.location.origin)
    url.searchParams.append('endpoint', endpoint)
    
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value)
    })

    const response = await fetch(url.toString())
    
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status} ${response.statusText}`)
    }
    
    return response.json()
  }

  static async getUpcomingMovies(page: number = 1): Promise<TMDBResponse> {
    return this.fetchFromTMDB('/movie/upcoming', {
      page: page.toString(),
      language: 'en-US',
      region: 'US'
    })
  }

  static async searchMovies(query: string, page: number = 1): Promise<TMDBResponse> {
    return this.fetchFromTMDB('/search/movie', {
      query,
      page: page.toString(),
      language: 'en-US',
      include_adult: 'false'
    })
  }

  static async getPopularMovies(page: number = 1): Promise<TMDBResponse> {
    return this.fetchFromTMDB('/movie/popular', {
      page: page.toString(),
      language: 'en-US',
      region: 'US'
    })
  }

  static async getNowPlayingMovies(page: number = 1): Promise<TMDBResponse> {
    return this.fetchFromTMDB('/movie/now_playing', {
      page: page.toString(),
      language: 'en-US',
      region: 'US'
    })
  }

  static async getGenres(): Promise<TMDBGenresResponse> {
    return this.fetchFromTMDB('/genre/movie/list', {
      language: 'en-US'
    })
  }

  static getPosterUrl(posterPath: string | null, size: 'w92' | 'w154' | 'w185' | 'w342' | 'w500' | 'w780' | 'original' = 'w342'): string | null {
    if (!posterPath) {
      return null
    }
    return `https://image.tmdb.org/t/p/${size}${posterPath}`
  }

  static getBackdropUrl(backdropPath: string | null, size: 'w300' | 'w780' | 'w1280' | 'original' = 'w780'): string {
    if (!backdropPath) {
      return '/placeholder-movie-backdrop.jpg'
    }
    return `https://image.tmdb.org/t/p/${size}${backdropPath}`
  }

  static formatReleaseDate(releaseDate: string): string {
    if (!releaseDate) return 'TBA'
    
    const date = new Date(releaseDate)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }
}
