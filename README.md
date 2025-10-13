# Calendar App

A comprehensive calendar application with event discovery, customization, and holiday tracking features.

## Overview

This application provides a modern calendar experience with integrated event discovery across multiple categories including movies, games, concerts, and sports. Built with Next.js 15 and TypeScript, it offers a responsive design and seamless user experience.

## Features

### Core Functionality

- **Interactive Calendar**: Month view with navigation and event display
- **Event Discovery**: Separate tabs for discovering movies, games, concerts, and sports
- **User Authentication**: Secure account creation and login system
- **Event Management**: Create, edit, and delete custom events
- **Location-Based Events**: Filter events by location using geolocation
- **Responsive Design**: Mobile-friendly interface with Tailwind CSS
- **Persistent Storage**: Events and preferences saved across sessions

### Discovery Features

- **Movies**: Browse upcoming releases with TMDB integration
- **Games**: Discover upcoming video games via RAWG API
- **Concerts**: Find music events near you via Ticketmaster API
- **Custom Events**: Add personal events to your calendar

### User Preferences

- **Calendar Customization**: Custom backgrounds and themes
- **Notification Settings**: Configure email and push notifications
- **Location Settings**: Set default location for event discovery
- **View Preferences**: Customize calendar appearance and behavior

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **API Integration**: TMDB, RAWG, Ticketmaster
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- PostgreSQL database (for production)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/tbaoiom/calendar-app.git
   cd calendar-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```
   
   Configure the following variables:
   - `DATABASE_URL`: PostgreSQL connection string
   - `NEXTAUTH_URL`: Application URL
   - `NEXTAUTH_SECRET`: Secret key for NextAuth
   - `TMDB_API_KEY`: The Movie Database API key
   - `RAWG_API_KEY`: RAWG API key
   - `TICKETMASTER_API_KEY`: Ticketmaster API key

4. Set up the database:
   ```bash
   npx prisma generate
   npx prisma migrate dev
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Open your browser and navigate to `http://localhost:3000`

## Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── api/               # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── tmdb/         # TMDB API proxy
│   │   ├── rawg/         # RAWG API proxy
│   │   └── ticketmaster/ # Ticketmaster API proxy
│   ├── discover/         # Event discovery pages
│   │   ├── movies/       # Movie discovery
│   │   ├── games/        # Game discovery
│   │   └── events/       # Concert/event discovery
│   ├── auth/             # Authentication pages
│   ├── settings/         # User settings
│   ├── layout.tsx        # Root layout with navigation
│   └── page.tsx          # Home page with calendar
├── components/           # Reusable React components
│   ├── Calendar.tsx      # Main calendar component
│   ├── EventForm.tsx     # Event creation/editing
│   ├── EventDetails.tsx  # Event details modal
│   └── Navigation.tsx    # Navigation component
├── lib/                  # Utility functions and services
│   ├── db.ts            # Database client
│   ├── events.ts        # Event service
│   ├── tmdb.ts          # TMDB service
│   ├── rawg.ts          # RAWG service
│   ├── ticketmaster.ts  # Ticketmaster service
│   └── utils.ts         # Helper functions
└── types/               # TypeScript type definitions
```

## Database Schema

The application uses Prisma with PostgreSQL:

- **User**: User accounts and authentication
- **Account**: OAuth account linking
- **Session**: User sessions
- **Event**: Calendar events (custom and discovered)
- **CalendarPreferences**: User customization settings
- **CustomBackground**: User-uploaded backgrounds
- **Holiday**: Holiday data for different countries

## API Integration

The application integrates with the following external APIs:

- **TMDB API**: Movie information and release dates
- **RAWG API**: Video game information and release dates
- **Ticketmaster Discovery API**: Concert and music event discovery

## Deployment

The application is configured for deployment on Vercel:

1. Connect your GitHub repository to Vercel
2. Set up environment variables in Vercel dashboard
3. Configure PostgreSQL database (Neon, Supabase, or Vercel Postgres)
4. Deploy

For detailed deployment instructions, see [DEPLOYMENT.md](DEPLOYMENT.md)

## Development

### Available Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm start`: Start production server
- `npm run lint`: Run ESLint

### Database Migrations

Create a new migration:
```bash
npx prisma migrate dev --name migration_name
```

Apply migrations to production:
```bash
npx prisma migrate deploy
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Author

Tai Bui

## Acknowledgments

- TMDB for movie data
- RAWG for video game data
- Ticketmaster for event data