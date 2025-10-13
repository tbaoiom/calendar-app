'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { 
  User, 
  Bell, 
  Palette, 
  Calendar as CalendarIcon, 
  Download, 
  Upload, 
  Trash2,
  Save,
  Eye,
  EyeOff,
  Moon,
  Sun,
  Monitor,
  MapPin
} from 'lucide-react'
import { eventService } from '@/lib/events'

interface SettingsData {
  // Profile Settings
  displayName: string
  email: string
  timezone: string
  
  // Location Settings
  userLocation: string
  useCurrentLocation: boolean
  
  // Notification Settings
  emailNotifications: boolean
  pushNotifications: boolean
  reminderTime: number // minutes before event
  
  // Calendar Settings
  defaultView: 'month' | 'week' | 'day'
  startDayOfWeek: 'sunday' | 'monday'
  showHolidays: boolean
  showWeekNumbers: boolean
  
  // Theme Settings
  theme: 'light' | 'dark' | 'system'
  accentColor: string
  
  // Data Settings
  autoBackup: boolean
  dataRetentionDays: number
}

const defaultSettings: SettingsData = {
  displayName: '',
  email: '',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  userLocation: 'San Francisco, CA',
  useCurrentLocation: false,
  emailNotifications: true,
  pushNotifications: false,
  reminderTime: 15,
  defaultView: 'month',
  startDayOfWeek: 'sunday',
  showHolidays: true,
  showWeekNumbers: false,
  theme: 'light',
  accentColor: 'blue',
  autoBackup: true,
  dataRetentionDays: 365
}

const timezones = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Australia/Sydney'
]

const accentColors = [
  { name: 'Blue', value: 'blue', class: 'bg-blue-500' },
  { name: 'Purple', value: 'purple', class: 'bg-purple-500' },
  { name: 'Green', value: 'green', class: 'bg-green-500' },
  { name: 'Red', value: 'red', class: 'bg-red-500' },
  { name: 'Orange', value: 'orange', class: 'bg-orange-500' },
  { name: 'Pink', value: 'pink', class: 'bg-pink-500' },
  { name: 'Indigo', value: 'indigo', class: 'bg-indigo-500' },
  { name: 'Teal', value: 'teal', class: 'bg-teal-500' }
]

export default function SettingsPage() {
  const { data: session, status } = useSession()
  const [settings, setSettings] = useState<SettingsData>(defaultSettings)
  const [hasChanges, setHasChanges] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')

  // Load settings from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedSettings = localStorage.getItem('calendar_settings')
      if (savedSettings) {
        try {
          const parsed = JSON.parse(savedSettings)
          setSettings({ ...defaultSettings, ...parsed })
        } catch (error) {
          console.error('Error loading settings:', error)
        }
      }
    }
  }, [])


  // Update user info from session
  useEffect(() => {
    if (session?.user) {
      setSettings(prev => ({
        ...prev,
        displayName: session.user?.name || '',
        email: session.user?.email || ''
      }))
    }
  }, [session])

  const handleSettingChange = (key: keyof SettingsData, value: string | boolean | number) => {
    setSettings(prev => ({ ...prev, [key]: value }))
    setHasChanges(true)
  }

  const saveSettings = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('calendar_settings', JSON.stringify(settings))
      setHasChanges(false)
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 3000)
    }
  }

  const exportData = async () => {
    try {
      const events = await eventService.getEvents()
      const data = {
        events,
        settings,
        exportDate: new Date().toISOString()
      }
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `calendar-backup-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error exporting data:', error)
      alert('Failed to export data. Please try again.')
    }
  }

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)
        
        if (data.events) {
          // Clear existing events and import new ones
          localStorage.removeItem('calendar_events')
          localStorage.setItem('calendar_events', JSON.stringify(data.events))
        }
        
        if (data.settings) {
          setSettings({ ...defaultSettings, ...data.settings })
          localStorage.setItem('calendar_settings', JSON.stringify(data.settings))
        }
        
        alert('Data imported successfully! Please refresh the page.')
      } catch (error) {
        console.error('Error importing data:', error)
        alert('Failed to import data. Please check the file format.')
      }
    }
    reader.readAsText(file)
  }

  const clearAllData = () => {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      localStorage.removeItem('calendar_events')
      localStorage.removeItem('calendar_settings')
      setSettings(defaultSettings)
      alert('All data has been cleared.')
    }
  }

  const tabs = [
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'location', name: 'Location', icon: MapPin },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'calendar', name: 'Calendar', icon: CalendarIcon },
    { id: 'appearance', name: 'Appearance', icon: Palette },
    { id: 'data', name: 'Data & Backup', icon: Download }
  ]

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">Please sign in to access settings.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
          <p className="text-gray-600">Manage your calendar preferences and account settings.</p>
        </div>

        {/* Success Message */}
        {showSuccess && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <Save className="h-5 w-5 text-green-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-green-800">
                  Settings saved successfully!
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white shadow rounded-lg">
          {/* Tabs */}
          <div className="border-b border-gray-200 border-gray-700">
            <nav className="-mb-px flex space-x-8 px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 text-gray-500 hover:text-gray-700 text-gray-300 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="w-4 h-4 mr-2" />
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 text-white mb-4">Profile Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 text-gray-300 mb-2">
                        Display Name
                      </label>
                      <input
                        type="text"
                        value={settings.displayName}
                        onChange={(e) => handleSettingChange('displayName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 text-white bg-white bg-gray-700"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 text-gray-300 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        value={settings.email}
                        disabled
                        className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500 text-gray-500"
                      />
                      <p className="mt-1 text-xs text-gray-500 text-gray-500">Email cannot be changed here</p>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 text-gray-300 mb-2">
                        Timezone
                      </label>
                      <select
                        value={settings.timezone}
                        onChange={(e) => handleSettingChange('timezone', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 text-white bg-white bg-gray-700"
                      >
                        {timezones.map((tz) => (
                          <option key={tz} value={tz}>{tz}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Location Tab */}
            {activeTab === 'location' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Location Settings</h3>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Your Location
                      </label>
                      <input
                        type="text"
                        value={settings.userLocation}
                        onChange={(e) => handleSettingChange('userLocation', e.target.value)}
                        placeholder="Enter your city, state (e.g., San Francisco, CA)"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        This location will be used to find nearby events and concerts.
                      </p>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-medium text-gray-900">Use Current Location</label>
                        <p className="text-sm text-gray-500">Automatically detect your location for nearby events</p>
                      </div>
                      <button
                        onClick={() => handleSettingChange('useCurrentLocation', !settings.useCurrentLocation)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          settings.useCurrentLocation ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            settings.useCurrentLocation ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <MapPin className="h-5 w-5 text-blue-400" />
                        </div>
                        <div className="ml-3">
                          <h3 className="text-sm font-medium text-blue-800">Location Privacy</h3>
                          <div className="mt-2 text-sm text-blue-700">
                            <p>Your location is only used to find nearby events and is not shared with third parties.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 text-white mb-4">Notification Preferences</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-medium text-gray-700 text-gray-300">
                          Email Notifications
                        </label>
                        <p className="text-sm text-gray-500 text-gray-500">Receive event reminders via email</p>
                      </div>
                      <button
                        onClick={() => handleSettingChange('emailNotifications', !settings.emailNotifications)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          settings.emailNotifications ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            settings.emailNotifications ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-medium text-gray-700 text-gray-300">
                          Push Notifications
                        </label>
                        <p className="text-sm text-gray-500 text-gray-500">Receive browser notifications</p>
                      </div>
                      <button
                        onClick={() => handleSettingChange('pushNotifications', !settings.pushNotifications)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          settings.pushNotifications ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            settings.pushNotifications ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 text-gray-300 mb-2">
                        Reminder Time (minutes before event)
                      </label>
                      <select
                        value={settings.reminderTime}
                        onChange={(e) => handleSettingChange('reminderTime', parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 text-white bg-white bg-gray-700"
                      >
                        <option value={5}>5 minutes</option>
                        <option value={15}>15 minutes</option>
                        <option value={30}>30 minutes</option>
                        <option value={60}>1 hour</option>
                        <option value={1440}>1 day</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Calendar Tab */}
            {activeTab === 'calendar' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 text-white mb-4">Calendar Preferences</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 text-gray-300 mb-2">
                        Default View
                      </label>
                      <select
                        value={settings.defaultView}
                        onChange={(e) => handleSettingChange('defaultView', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 text-white bg-white bg-gray-700"
                      >
                        <option value="month">Month</option>
                        <option value="week">Week</option>
                        <option value="day">Day</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 text-gray-300 mb-2">
                        Start Day of Week
                      </label>
                      <select
                        value={settings.startDayOfWeek}
                        onChange={(e) => handleSettingChange('startDayOfWeek', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 text-white bg-white bg-gray-700"
                      >
                        <option value="sunday">Sunday</option>
                        <option value="monday">Monday</option>
                      </select>
                    </div>
                  </div>
                  <div className="mt-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-medium text-gray-700 text-gray-300">
                          Show Holidays
                        </label>
                        <p className="text-sm text-gray-500 text-gray-500">Display holidays on the calendar</p>
                      </div>
                      <button
                        onClick={() => handleSettingChange('showHolidays', !settings.showHolidays)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          settings.showHolidays ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            settings.showHolidays ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-medium text-gray-700 text-gray-300">
                          Show Week Numbers
                        </label>
                        <p className="text-sm text-gray-500 text-gray-500">Display week numbers in the calendar</p>
                      </div>
                      <button
                        onClick={() => handleSettingChange('showWeekNumbers', !settings.showWeekNumbers)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          settings.showWeekNumbers ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            settings.showWeekNumbers ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Appearance Tab */}
            {activeTab === 'appearance' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 text-white mb-4">Theme & Appearance</h3>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 text-gray-300 mb-3">
                        Theme
                      </label>
                      <div className="flex space-x-4">
                        {[
                          { value: 'light', label: 'Light', icon: Sun },
                          { value: 'dark', label: 'Dark', icon: Moon },
                          { value: 'system', label: 'System', icon: Monitor }
                        ].map((theme) => (
                          <button
                            key={theme.value}
                            onClick={() => handleSettingChange('theme', theme.value)}
                            className={`flex items-center px-4 py-2 border rounded-md ${
                              settings.theme === theme.value
                                ? 'border-blue-500 bg-blue-50 text-blue-700'
                                : 'border-gray-300 text-gray-700 text-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            <theme.icon className="w-4 h-4 mr-2" />
                            {theme.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 text-gray-300 mb-3">
                        Accent Color
                      </label>
                      <div className="flex space-x-2">
                        {accentColors.map((color) => (
                          <button
                            key={color.value}
                            onClick={() => handleSettingChange('accentColor', color.value)}
                            className={`w-8 h-8 rounded-full border-2 ${
                              settings.accentColor === color.value
                                ? 'border-gray-400 scale-110'
                                : 'border-gray-200 hover:border-gray-300'
                            } ${color.class}`}
                            title={color.name}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Data & Backup Tab */}
            {activeTab === 'data' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 text-white mb-4">Data Management</h3>
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-medium text-gray-700 text-gray-300">
                          Automatic Backup
                        </label>
                        <p className="text-sm text-gray-500 text-gray-500">Automatically backup your data</p>
                      </div>
                      <button
                        onClick={() => handleSettingChange('autoBackup', !settings.autoBackup)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          settings.autoBackup ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            settings.autoBackup ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 text-gray-300 mb-2">
                        Data Retention (days)
                      </label>
                      <input
                        type="number"
                        value={settings.dataRetentionDays}
                        onChange={(e) => handleSettingChange('dataRetentionDays', parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 text-white bg-white bg-gray-700"
                        min="30"
                        max="3650"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <button
                        onClick={exportData}
                        className="flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-gray-700 text-gray-300 hover:bg-gray-50"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Export Data
                      </button>
                      <label className="flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-gray-700 text-gray-300 hover:bg-gray-50 cursor-pointer">
                        <Upload className="w-4 h-4 mr-2" />
                        Import Data
                        <input
                          type="file"
                          accept=".json"
                          onChange={importData}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <div className="border-t pt-6">
                      <button
                        onClick={clearAllData}
                        className="flex items-center px-4 py-2 border border-red-300 rounded-md text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Clear All Data
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Save Button */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
            <button
              onClick={saveSettings}
              disabled={!hasChanges}
              className={`px-4 py-2 rounded-md font-medium ${
                hasChanges
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-300 text-gray-500 text-gray-500 cursor-not-allowed'
              }`}
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
