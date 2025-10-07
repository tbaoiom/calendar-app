'use client'

import { useState } from 'react'
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus,
  Calendar as CalendarIcon,
  Grid3X3,
  List,
  Star,
  Palette,
  Image
} from 'lucide-react'
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  addDays, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths
} from 'date-fns'
import { cn } from '@/lib/utils'
import { getHolidaysForDate } from '@/lib/holidays'
import { type Event } from '@/lib/events'

interface CalendarProps {
  events?: Event[]
  showHolidays?: boolean
  onDateClick?: (date: Date) => void
  onEventClick?: (event: Event) => void
}

interface CalendarTheme {
  backgroundColor: string
  borderColor: string
  borderOpacity: number
  customBackground?: string
}

type ViewType = 'month' | 'week' | 'day'

export default function Calendar({ events = [], showHolidays = true, onDateClick, onEventClick }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewType, setViewType] = useState<ViewType>('month')
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [holidaysEnabled, setHolidaysEnabled] = useState(showHolidays)
  const [showCustomization, setShowCustomization] = useState(false)
  const [theme, setTheme] = useState<CalendarTheme>({
    backgroundColor: '#ffffff',
    borderColor: '#e5e7eb',
    borderOpacity: 1,
    customBackground: undefined
  })

  const colorOptions = [
    { name: 'White', value: '#ffffff' },
    { name: 'Light Gray', value: '#f9fafb' },
    { name: 'Warm White', value: '#fef7ed' },
    { name: 'Cool White', value: '#f0f9ff' },
    { name: 'Soft Pink', value: '#fdf2f8' },
    { name: 'Lavender', value: '#f3e8ff' },
    { name: 'Mint', value: '#f0fdf4' },
    { name: 'Sky Blue', value: '#eff6ff' }
  ]

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const startDate = startOfWeek(monthStart, { weekStartsOn: 0 })
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 })

  const dateFormat = 'd'
  const rows = []

  let days = []
  let day = startDate

  while (day <= endDate) {
    for (let i = 0; i < 7; i++) {
      const dayEvents = events.filter(event => 
        isSameDay(event.startDate, day)
      )
      const dayHolidays = holidaysEnabled ? getHolidaysForDate(day) : []
      
      days.push(
        <div
          key={day.toString()}
          className={cn(
            'min-h-[120px] p-2 border cursor-pointer transition-colors relative',
            !isSameMonth(day, monthStart) && 'text-gray-400 bg-white/50',
            isSameDay(day, new Date()) && 'bg-blue-50/80 border-blue-200',
            selectedDate && isSameDay(day, selectedDate) && 'bg-blue-100/80 border-blue-300'
          )}
          style={{
            borderColor: `rgba(229, 231, 235, ${theme.borderOpacity})`,
            backgroundColor: isSameDay(day, new Date()) 
              ? `rgba(239, 246, 255, ${theme.borderOpacity})` 
              : selectedDate && isSameDay(day, selectedDate)
              ? `rgba(219, 234, 254, ${theme.borderOpacity})`
              : !isSameMonth(day, monthStart)
              ? `rgba(255, 255, 255, 0.5)`
              : 'rgba(255, 255, 255, 0.8)'
          }}
          onClick={() => {
            setSelectedDate(day)
            onDateClick?.(day)
          }}
        >
          <div className="flex justify-between items-center mb-1">
            <span className={cn(
              'text-sm font-medium text-gray-800',
              isSameDay(day, new Date()) && 'text-blue-600 font-bold'
            )}>
              {format(day, dateFormat)}
            </span>
            <button
              className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-600 transition-opacity"
              onClick={(e) => {
                e.stopPropagation()
                onDateClick?.(day)
              }}
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          
          <div className="space-y-1">
            {/* Show holidays first */}
            {dayHolidays.map((holiday) => (
              <div
                key={holiday.id}
                className="text-xs text-red-600 font-medium truncate"
                title={holiday.name}
              >
                {holiday.name}
              </div>
            ))}
            
            {/* Then show events */}
            {dayEvents.slice(0, holidaysEnabled && dayHolidays.length > 0 ? 2 : 3).map((event) => {
              const colorClasses = {
                blue: 'bg-blue-100 text-blue-800 border-l-2 border-blue-500',
                red: 'bg-red-100 text-red-800 border-l-2 border-red-500',
                green: 'bg-green-100 text-green-800 border-l-2 border-green-500',
                yellow: 'bg-yellow-100 text-yellow-800 border-l-2 border-yellow-500',
                purple: 'bg-purple-100 text-purple-800 border-l-2 border-purple-500',
                pink: 'bg-pink-100 text-pink-800 border-l-2 border-pink-500',
                orange: 'bg-orange-100 text-orange-800 border-l-2 border-orange-500',
                gray: 'bg-gray-100 text-gray-800 border-l-2 border-gray-500'
              }
              
              return (
                <div
                  key={event.id}
                  className={cn(
                    'text-xs p-1 rounded truncate cursor-pointer',
                    colorClasses[event.color as keyof typeof colorClasses] || colorClasses.gray
                  )}
                  onClick={(e) => {
                    e.stopPropagation()
                    onEventClick?.(event)
                  }}
                >
                  {event.title}
                </div>
              )
            })}
            {dayEvents.length > (holidaysEnabled && dayHolidays.length > 0 ? 2 : 3) && (
              <div className="text-xs text-gray-500">
                +{dayEvents.length - (holidaysEnabled && dayHolidays.length > 0 ? 2 : 3)} more
              </div>
            )}
          </div>
        </div>
      )
      day = addDays(day, 1)
    }
    rows.push(
      <div key={day.toString()} className="grid grid-cols-7 gap-0">
        {days}
      </div>
    )
    days = []
  }

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <div 
      className="rounded-lg shadow-sm border relative overflow-hidden"
      style={{
        backgroundColor: theme.backgroundColor,
        backgroundImage: theme.customBackground ? `url(${theme.customBackground})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Customization Panel */}
      {showCustomization && (
        <div className="absolute top-0 right-0 z-10 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-lg p-4 m-4 max-w-sm">
          <h3 className="font-semibold text-gray-900 mb-3">Calendar Customization</h3>
          
          <div className="space-y-4">
            {/* Background Colors */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Background Color</label>
              <div className="grid grid-cols-4 gap-2">
                {colorOptions.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setTheme(prev => ({ ...prev, backgroundColor: color.value, customBackground: undefined }))}
                    className={cn(
                      'w-8 h-8 rounded-md border-2 transition-all',
                      theme.backgroundColor === color.value ? 'border-gray-400 scale-110' : 'border-gray-200 hover:border-gray-300'
                    )}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>

            {/* Custom Background Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Custom Background</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    const reader = new FileReader()
                    reader.onload = (event) => {
                      setTheme(prev => ({ 
                        ...prev, 
                        customBackground: event.target?.result as string,
                        backgroundColor: '#ffffff'
                      }))
                    }
                    reader.readAsDataURL(file)
                  }
                }}
                className="hidden"
                id="background-upload"
              />
              <label
                htmlFor="background-upload"
                className="flex items-center space-x-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-md cursor-pointer transition-colors"
              >
                <Image className="w-4 h-4" />
                <span className="text-sm">Upload Image</span>
              </label>
            </div>

            {/* Border Opacity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Border Opacity: {Math.round(theme.borderOpacity * 100)}%
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={theme.borderOpacity}
                onChange={(e) => setTheme(prev => ({ ...prev, borderOpacity: parseFloat(e.target.value) }))}
                className="w-full"
              />
            </div>

            {/* Reset Button */}
            <button
              onClick={() => setTheme({
                backgroundColor: '#ffffff',
                borderColor: '#e5e7eb',
                borderOpacity: 1,
                customBackground: undefined
              })}
              className="w-full px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors text-sm"
            >
              Reset to Default
            </button>
          </div>
        </div>
      )}

      {/* Calendar Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="flex items-center space-x-4">
          <h2 className="text-xl font-semibold text-gray-900">
            {format(currentDate, 'MMMM yyyy')}
          </h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentDate(subMonths(currentDate, 1))}
              className="p-2 hover:bg-gray-200 rounded-md transition-colors text-gray-700 hover:text-gray-900"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Today
            </button>
            <button
              onClick={() => setCurrentDate(addMonths(currentDate, 1))}
              className="p-2 hover:bg-gray-200 rounded-md transition-colors text-gray-700 hover:text-gray-900"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setHolidaysEnabled(!holidaysEnabled)}
            className={cn(
              'flex items-center space-x-2 px-3 py-2 text-sm rounded-md transition-colors',
              holidaysEnabled 
                ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            )}
          >
            <Star className="w-4 h-4" />
            <span>Holidays</span>
          </button>
          
          <button
            onClick={() => setShowCustomization(!showCustomization)}
            className={cn(
              'flex items-center space-x-2 px-3 py-2 text-sm rounded-md transition-colors',
              showCustomization 
                ? 'bg-purple-100 text-purple-700 hover:bg-purple-200' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            )}
          >
            <Palette className="w-4 h-4" />
            <span>Customize</span>
          </button>
          
          <div className="flex bg-gray-100 rounded-md p-1">
            <button
              onClick={() => setViewType('month')}
              className={cn(
                'px-3 py-1 text-sm rounded-md transition-colors',
                viewType === 'month' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              )}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewType('week')}
              className={cn(
                'px-3 py-1 text-sm rounded-md transition-colors',
                viewType === 'week' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              )}
            >
              <CalendarIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewType('day')}
              className={cn(
                'px-3 py-1 text-sm rounded-md transition-colors',
                viewType === 'day' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              )}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-4 bg-white/60 backdrop-blur-sm">
        {viewType === 'month' && (
          <>
            {/* Week day headers */}
            <div className="grid grid-cols-7 gap-0 mb-2">
              {weekDays.map((day) => (
                <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                  {day}
                </div>
              ))}
            </div>
            {/* Calendar days */}
            <div className="space-y-0">
              {rows}
            </div>
          </>
        )}

        {viewType === 'week' && (
          <div className="text-center py-8 text-gray-500">
            Week view coming soon...
          </div>
        )}

        {viewType === 'day' && (
          <div className="text-center py-8 text-gray-500">
            Day view coming soon...
          </div>
        )}
      </div>
    </div>
  )
}
