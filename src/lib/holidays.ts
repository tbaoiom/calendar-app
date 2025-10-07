export interface Holiday {
  id: string
  name: string
  date: Date
  type: 'national' | 'religious' | 'cultural' | 'observance'
  recurring: boolean
}

// Common US holidays for 2024-2025
export const holidays: Holiday[] = [
  // 2024 Holidays
  { id: 'new-years-2024', name: 'New Year\'s Day', date: new Date(2024, 0, 1), type: 'national', recurring: true },
  { id: 'mlk-day-2024', name: 'Martin Luther King Jr. Day', date: new Date(2024, 0, 15), type: 'national', recurring: true },
  { id: 'presidents-day-2024', name: 'Presidents\' Day', date: new Date(2024, 1, 19), type: 'national', recurring: true },
  { id: 'memorial-day-2024', name: 'Memorial Day', date: new Date(2024, 4, 27), type: 'national', recurring: true },
  { id: 'independence-day-2024', name: 'Independence Day', date: new Date(2024, 6, 4), type: 'national', recurring: true },
  { id: 'labor-day-2024', name: 'Labor Day', date: new Date(2024, 8, 2), type: 'national', recurring: true },
  { id: 'columbus-day-2024', name: 'Columbus Day', date: new Date(2024, 9, 14), type: 'national', recurring: true },
  { id: 'veterans-day-2024', name: 'Veterans Day', date: new Date(2024, 10, 11), type: 'national', recurring: true },
  { id: 'thanksgiving-2024', name: 'Thanksgiving', date: new Date(2024, 10, 28), type: 'national', recurring: true },
  { id: 'christmas-2024', name: 'Christmas Day', date: new Date(2024, 11, 25), type: 'national', recurring: true },

  // 2025 Holidays
  { id: 'new-years-2025', name: 'New Year\'s Day', date: new Date(2025, 0, 1), type: 'national', recurring: true },
  { id: 'mlk-day-2025', name: 'Martin Luther King Jr. Day', date: new Date(2025, 0, 20), type: 'national', recurring: true },
  { id: 'presidents-day-2025', name: 'Presidents\' Day', date: new Date(2025, 1, 17), type: 'national', recurring: true },
  { id: 'memorial-day-2025', name: 'Memorial Day', date: new Date(2025, 4, 26), type: 'national', recurring: true },
  { id: 'independence-day-2025', name: 'Independence Day', date: new Date(2025, 6, 4), type: 'national', recurring: true },
  { id: 'labor-day-2025', name: 'Labor Day', date: new Date(2025, 8, 1), type: 'national', recurring: true },
  { id: 'columbus-day-2025', name: 'Columbus Day', date: new Date(2025, 9, 13), type: 'national', recurring: true },
  { id: 'veterans-day-2025', name: 'Veterans Day', date: new Date(2025, 10, 11), type: 'national', recurring: true },
  { id: 'thanksgiving-2025', name: 'Thanksgiving', date: new Date(2025, 10, 27), type: 'national', recurring: true },
  { id: 'christmas-2025', name: 'Christmas Day', date: new Date(2025, 11, 25), type: 'national', recurring: true },

  // Additional popular holidays
  { id: 'valentines-2024', name: 'Valentine\'s Day', date: new Date(2024, 1, 14), type: 'cultural', recurring: true },
  { id: 'valentines-2025', name: 'Valentine\'s Day', date: new Date(2025, 1, 14), type: 'cultural', recurring: true },
  { id: 'st-patricks-2024', name: 'St. Patrick\'s Day', date: new Date(2024, 2, 17), type: 'cultural', recurring: true },
  { id: 'st-patricks-2025', name: 'St. Patrick\'s Day', date: new Date(2025, 2, 17), type: 'cultural', recurring: true },
  { id: 'easter-2024', name: 'Easter', date: new Date(2024, 2, 31), type: 'religious', recurring: true },
  { id: 'easter-2025', name: 'Easter', date: new Date(2025, 3, 20), type: 'religious', recurring: true },
  { id: 'mothers-day-2024', name: 'Mother\'s Day', date: new Date(2024, 4, 12), type: 'cultural', recurring: true },
  { id: 'mothers-day-2025', name: 'Mother\'s Day', date: new Date(2025, 4, 11), type: 'cultural', recurring: true },
  { id: 'fathers-day-2024', name: 'Father\'s Day', date: new Date(2024, 5, 16), type: 'cultural', recurring: true },
  { id: 'fathers-day-2025', name: 'Father\'s Day', date: new Date(2025, 5, 15), type: 'cultural', recurring: true },
  { id: 'halloween-2024', name: 'Halloween', date: new Date(2024, 9, 31), type: 'cultural', recurring: true },
  { id: 'halloween-2025', name: 'Halloween', date: new Date(2025, 9, 31), type: 'cultural', recurring: true },
]

export function getHolidaysForDate(date: Date): Holiday[] {
  return holidays.filter(holiday => 
    holiday.date.getFullYear() === date.getFullYear() &&
    holiday.date.getMonth() === date.getMonth() &&
    holiday.date.getDate() === date.getDate()
  )
}

export function getHolidaysForMonth(date: Date): Holiday[] {
  return holidays.filter(holiday => 
    holiday.date.getFullYear() === date.getFullYear() &&
    holiday.date.getMonth() === date.getMonth()
  )
}

export function isHoliday(date: Date): boolean {
  return getHolidaysForDate(date).length > 0
}
