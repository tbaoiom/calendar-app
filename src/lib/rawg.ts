const RAWG_API_KEY = process.env.RAWG_API_KEY || 'a4b3c978c36d4f18a830bdbc5eba652b'
const RAWG_BASE_URL = 'https://api.rawg.io/api'

export interface RAWGGame {
  id: number
  name: string
  slug: string
  description: string
  released: string
  background_image: string | null
  rating: number
  rating_top: number
  ratings_count: number
  metacritic: number | null
  playtime: number
  platforms: Array<{
    platform: {
      id: number
      name: string
      slug: string
    }
  }>
  genres: Array<{
    id: number
    name: string
    slug: string
  }>
  developers: Array<{
    id: number
    name: string
    slug: string
  }>
  publishers: Array<{
    id: number
    name: string
    slug: string
  }>
  tags: Array<{
    id: number
    name: string
    slug: string
  }>
  esrb_rating?: {
    id: number
    name: string
    slug: string
  }
  stores: Array<{
    id: number
    store: {
      id: number
      name: string
      slug: string
    }
  }>
  short_screenshots: Array<{
    id: number
    image: string
  }>
}

export interface RAWGResponse {
  count: number
  next: string | null
  previous: string | null
  results: RAWGGame[]
}

export class RAWGService {
  private static async fetchFromRAWG(endpoint: string, params: Record<string, string> = {}): Promise<RAWGResponse> {
    const url = new URL('/api/rawg', window.location.origin)
    url.searchParams.append('endpoint', endpoint)
    url.searchParams.append('v', '2') // Force cache refresh
    
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value)
    })

    console.log('Making request to RAWG:', url.toString())
    const response = await fetch(url.toString())

    if (!response.ok) {
      throw new Error(`RAWG API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    console.log('RAWG Response:', {
      count: data.count,
      next: data.next,
      results_count: data.results?.length,
      first_3_games: data.results?.slice(0, 3).map((g: RAWGGame) => ({
        name: g.name,
        released: g.released
      }))
    })

    return data
  }

  static async getUpcomingGames(page: number = 1): Promise<RAWGResponse> {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const tomorrowStr = tomorrow.toISOString().split('T')[0]
    
    // Set date range to next 3 months for better upcoming game coverage
    const threeMonthsFromNow = new Date()
    threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3)
    const futureDate = threeMonthsFromNow.toISOString().split('T')[0]

    console.log('RAWG getUpcomingGames - Date range:', `${tomorrowStr},${futureDate}`)

    return this.fetchFromRAWG('/games', {
      dates: `${tomorrowStr},${futureDate}`,
      ordering: 'released',
      page: page.toString(),
      page_size: '20'
    })
  }

  static async searchGames(query: string, page: number = 1): Promise<RAWGResponse> {
    return this.fetchFromRAWG('/games', {
      search: query,
      ordering: 'released',
      page: page.toString(),
      page_size: '20'
    })
  }

  static getCoverUrl(coverPath: string | null): string | null {
    if (!coverPath) return null
    return coverPath
  }

  static formatReleaseDate(releaseDate: string): string {
    if (!releaseDate) return 'TBA'
    
    try {
      const date = new Date(releaseDate)
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    } catch {
      return 'TBA'
    }
  }

  static formatPlatforms(platforms: RAWGGame['platforms']): string {
    if (!platforms || platforms.length === 0) return 'TBA'
    
    const platformNames = platforms
      .map(p => p.platform.name)
      .filter(name => name && name !== 'PC') // Filter out generic PC entries
      .slice(0, 3) // Limit to 3 platforms
    
    if (platformNames.length === 0) return 'TBA'
    
    return platformNames.join(', ')
  }

  static formatGenres(genres: RAWGGame['genres']): string {
    if (!genres || genres.length === 0) return 'Unknown'
    
    return genres.slice(0, 3).map(g => g.name).join(', ')
  }
}
