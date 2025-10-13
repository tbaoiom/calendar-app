import { NextRequest, NextResponse } from 'next/server'

const RAWG_API_KEY = process.env.RAWG_API_KEY || 'a4b3c978c36d4f18a830bdbc5eba652b'
const RAWG_BASE_URL = 'https://api.rawg.io/api'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const endpoint = searchParams.get('endpoint')
    const page = searchParams.get('page') || '1'
    const query = searchParams.get('query')
    const dates = searchParams.get('dates')
    const ordering = searchParams.get('ordering')
    const page_size = searchParams.get('page_size')

    if (!endpoint) {
      return NextResponse.json({ error: 'Endpoint is required' }, { status: 400 })
    }

    let url = `${RAWG_BASE_URL}${endpoint}?key=${RAWG_API_KEY}&page=${page}`

    if (query) {
      url += `&search=${encodeURIComponent(query)}`
    }

    if (dates) {
      url += `&dates=${encodeURIComponent(dates)}`
    }

    if (ordering) {
      url += `&ordering=${encodeURIComponent(ordering)}`
    }

    if (page_size) {
      url += `&page_size=${encodeURIComponent(page_size)}`
    }

    console.log('Making request to RAWG:', url)
    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`RAWG API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()

    console.log('RAWG Response for', endpoint, ':', {
      count: data.count,
      page: data.page,
      results_count: data.results?.length,
      first_3_games: data.results?.slice(0, 3).map((g: { name: string; released: string }) => ({
        name: g.name,
        released: g.released
      }))
    })

    return NextResponse.json(data)
  } catch (error) {
    console.error('RAWG API Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch data from RAWG' },
      { status: 500 }
    )
  }
}
