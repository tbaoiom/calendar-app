import { NextRequest, NextResponse } from 'next/server'

const TICKETMASTER_API_KEY = 'qAhHrSuD8FcJztpFrZtI8jFWD5ngLDP4'
const TICKETMASTER_BASE_URL = 'https://app.ticketmaster.com/discovery/v2'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const endpoint = searchParams.get('endpoint') || '/events.json'
    const page = searchParams.get('page') || '0'
    const size = searchParams.get('size') || '20'
    const keyword = searchParams.get('keyword')
    const city = searchParams.get('city')
    const stateCode = searchParams.get('stateCode')
    const countryCode = searchParams.get('countryCode') || 'US'
    const startDateTime = searchParams.get('startDateTime')
    const endDateTime = searchParams.get('endDateTime')
    const classificationName = searchParams.get('classificationName') || 'Music'

    console.log('Making request to Ticketmaster:', {
      endpoint,
      page,
      size,
      keyword,
      city,
      stateCode,
      countryCode,
      startDateTime,
      endDateTime,
      classificationName
    })

    // Build the URL with minimal required parameters first
    let url = `${TICKETMASTER_BASE_URL}${endpoint}?apikey=${TICKETMASTER_API_KEY}&size=${size}`

    // Add optional parameters only if they exist
    if (keyword) {
      url += `&keyword=${encodeURIComponent(keyword)}`
    }

    if (city) {
      url += `&city=${encodeURIComponent(city)}`
    }

    if (stateCode) {
      url += `&stateCode=${encodeURIComponent(stateCode)}`
    }

    // Use proper date format for Ticketmaster API
    if (startDateTime) {
      const startDate = new Date(startDateTime).toISOString()
      url += `&startDateTime=${encodeURIComponent(startDate)}`
    }

    if (endDateTime) {
      const endDate = new Date(endDateTime).toISOString()
      url += `&endDateTime=${encodeURIComponent(endDate)}`
    }

    // Add classification filter
    if (classificationName) {
      url += `&classificationName=${encodeURIComponent(classificationName)}`
    }

    // Add page parameter last
    if (page && parseInt(page) > 0) {
      url += `&page=${page}`
    }

    console.log('Ticketmaster URL:', url)

    const response = await fetch(url)

    if (!response.ok) {
      console.error('Ticketmaster API Error:', response.status, response.statusText)
      throw new Error(`Ticketmaster API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    
    console.log('Ticketmaster Response:', {
      totalElements: data.page?.totalElements || 0,
      totalPages: data.page?.totalPages || 0,
      currentPage: data.page?.number || 0,
      eventsCount: data._embedded?.events?.length || 0,
      firstEvent: data._embedded?.events?.[0]?.name || 'No events'
    })

    return NextResponse.json(data)
  } catch (error) {
    console.error('Ticketmaster API Error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
