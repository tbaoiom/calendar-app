# Calendar App

A comprehensive calendar application with event discovery, customization, and holiday tracking features.

## Features

### ✅ Completed Features

- **Core Calendar**: Interactive calendar with month view, navigation, and event display
- **Event Discovery**: Separate tabs for discovering movies, games, events, and sports
- **Responsive Design**: Mobile-friendly interface with Tailwind CSS
- **Database Schema**: Complete Prisma schema for users, events, preferences, and backgrounds
- **Navigation**: Clean navigation with tabs for different discovery categories

### 🚧 In Progress / Planned Features

- **User Authentication**: Account creation and login system
- **Calendar Customization**: Custom backgrounds and themes
- **Holiday Tracking**: Automatic holiday display and management
- **Event Management**: Create, edit, and delete custom events
- **External API Integration**: Connect to TMDB, IGDB, and Eventbrite APIs

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite with Prisma ORM
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up the database**:
   ```bash
   npx prisma generate
   npx prisma migrate dev
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser** and navigate to `http://localhost:3000`

## Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── discover/          # Event discovery pages
│   │   ├── movies/        # Movie discovery
│   │   ├── games/         # Game discovery
│   │   ├── events/        # General events
│   │   └── sports/        # Sports events
│   ├── layout.tsx         # Root layout with navigation
│   └── page.tsx           # Home page with calendar
├── components/            # Reusable React components
│   ├── Calendar.tsx       # Main calendar component
│   └── Navigation.tsx     # Navigation component
└── lib/                   # Utility functions
    ├── db.ts             # Database client
    └── utils.ts          # Helper functions
```

## Database Schema

The app uses Prisma with the following main models:

- **User**: User accounts and authentication
- **Event**: Calendar events (custom and discovered)
- **CalendarPreferences**: User customization settings
- **CustomBackground**: User-uploaded backgrounds
- **Holiday**: Holiday data for different countries

## API Integration (Planned)

The app is designed to integrate with external APIs:

- **TMDB API**: Movie information and release dates
- **IGDB API**: Video game information and release dates
- **Eventbrite API**: Event discovery and details
- **Holiday API**: Holiday information by country

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details