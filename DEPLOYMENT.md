# Calendar App Deployment Guide

## Vercel Deployment

### Step 1: Deploy to Vercel
1. Go to [vercel.com](https://vercel.com) and sign up/login
2. Click "New Project"
3. Import your GitHub repository: `tbaoiom/calendar-app`
4. Configure environment variables (see below)
5. Deploy

### Step 2: Environment Variables
Add these in Vercel Dashboard → Settings → Environment Variables:

```
NEXTAUTH_URL=https://your-app-name.vercel.app
NEXTAUTH_SECRET=your-secret-key-here
TMDB_API_KEY=your-tmdb-api-key
DATABASE_URL=your-database-url
RAWG_API_KEY=your-rawg-api-key
TICKETMASTER_API_KEY=your-ticketmaster-api-key
```

### Step 3: Database Setup (Choose One)

#### Option A: Vercel Postgres (Recommended)
1. In Vercel Dashboard → Storage → Create Database → Postgres
2. Copy the connection string to `DATABASE_URL`
3. Update `prisma/schema.prisma` to use `provider = "postgresql"`
4. Run migrations: `npx prisma migrate deploy`

#### Option B: Supabase (Free)
1. Go to [supabase.com](https://supabase.com) and create account
2. Create new project
3. Go to Settings → Database → Connection String
4. Copy connection string to `DATABASE_URL`
5. Update schema and run migrations

#### Option C: PlanetScale (MySQL)
1. Go to [planetscale.com](https://planetscale.com) and create account
2. Create database
3. Get connection string and add to `DATABASE_URL`
4. Update schema to use `provider = "mysql"`

### Step 4: Update Prisma Schema
Replace your current `prisma/schema.prisma` with the production version:

```bash
cp prisma/schema-production.prisma prisma/schema.prisma
```

### Step 5: Generate Secret
Generate a secure secret for NextAuth:
```bash
openssl rand -base64 32
```
Use this as your `NEXTAUTH_SECRET`.

### Step 6: Redeploy
After setting up the database and environment variables, redeploy your app.

## Features Working in Production

- Movies discovery (TMDB API)
- Games discovery (RAWG API)
- Events discovery (Ticketmaster API)
- User authentication
- Calendar functionality
- Event persistence (with database)

## Troubleshooting

- Make sure all environment variables are set correctly
- Check Vercel function logs for API errors
- Verify database connection is working
- Ensure API keys have proper permissions

## Common Issues

### Database Connection Error
If you see "table does not exist" errors, make sure migrations have run:
```bash
npx prisma migrate deploy
```

### API Rate Limits
Some APIs have rate limits. Consider implementing caching or upgrading API plans.

### Build Failures
Check that all environment variables are set in Vercel dashboard. Missing variables will cause build failures.

## Performance Optimization

- Enable Vercel Edge Functions for faster response times
- Use CDN for static assets
- Implement caching for API responses
- Optimize images with Next.js Image component