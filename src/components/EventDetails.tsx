'use client'

import { useState } from 'react'
import { X, Edit, Trash2, MapPin, Clock, Calendar } from 'lucide-react'
import { format } from 'date-fns'
import { eventService, type Event } from '@/lib/events'

interface EventDetailsProps {
  isOpen: boolean
  onClose: () => void
  event: Event | null
  onEdit: (event: Event) => void
  onDelete: (eventId: string) => void
}

export default function EventDetails({ isOpen, onClose, event, onEdit, onDelete }: EventDetailsProps) {
  const [isDeleting, setIsDeleting] = useState(false)

  if (!isOpen || !event) return null

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      setIsDeleting(true)
      try {
        await eventService.deleteEvent(event.id)
        onDelete(event.id)
        onClose()
      } catch (error) {
        console.error('Error deleting event:', error)
      } finally {
        setIsDeleting(false)
      }
    }
  }

  const handleEdit = () => {
    onEdit(event)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold text-gray-900">
            Event Details
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Event Title */}
          <div>
            <h4 className="text-xl font-bold text-black mb-2">
              {event.title}
            </h4>
            <div 
              className="inline-block px-2 py-1 rounded-full text-xs font-medium"
              style={{ 
                backgroundColor: `var(--color-${event.color}-100)`,
                color: `var(--color-${event.color}-800)`
              }}
            >
              {event.type}
            </div>
          </div>

          {/* Description */}
          {event.description && (
            <div>
              <p className="text-gray-700">{event.description}</p>
            </div>
          )}

          {/* Date and Time */}
          <div className="space-y-2">
            <div className="flex items-center text-gray-800">
              <Calendar className="w-4 h-4 mr-2" />
              <span>
                {event.allDay 
                  ? format(event.startDate, 'EEEE, MMMM d, yyyy')
                  : format(event.startDate, 'EEEE, MMMM d, yyyy \'at\' h:mm a')
                }
              </span>
            </div>
            
            {event.endDate && !event.allDay && (
              <div className="flex items-center text-gray-800">
                <Clock className="w-4 h-4 mr-2" />
                <span>Until {format(event.endDate, 'h:mm a')}</span>
              </div>
            )}
          </div>

          {/* Location */}
          {event.location && (
            <div className="flex items-center text-gray-800">
              <MapPin className="w-4 h-4 mr-2" />
              <span>{event.location}</span>
            </div>
          )}

          {/* Created/Updated Info */}
          <div className="text-xs text-gray-500 border-t pt-3">
            <p>Created: {format(event.createdAt, 'MMM d, yyyy \'at\' h:mm a')}</p>
            {event.updatedAt.getTime() !== event.createdAt.getTime() && (
              <p>Updated: {format(event.updatedAt, 'MMM d, yyyy \'at\' h:mm a')}</p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-3 p-4 border-t">
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="flex-1 flex items-center justify-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
          <button
            onClick={handleEdit}
            className="flex-1 flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </button>
        </div>
      </div>
    </div>
  )
}
