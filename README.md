# TravelBerry - Social Network for Travelers 🌍

A modern, full-stack social network application built with Next.js 15 and Supabase, designed for travelers to connect and share their experiences around the world.

## Features

### Authentication & User Management ✨

- **Email/Password Registration** with comprehensive user profiles
- **Secure Authentication** using Supabase Auth
- **Custom User Profiles** with:
  - Unique username (validated and enforced)
  - Region selection
  - Date of birth with beautiful calendar picker
  - Gender selection
  - Avatar support (ready for future implementation)
  - Bio field (ready for future implementation)

### Tech Stack 🛠️

- **Frontend**: Next.js 15 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Backend**: Supabase (PostgreSQL + Auth + Real-time)
- **Date Handling**: react-day-picker + date-fns
- **Validation**: Zod schema validation

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works great!)
- npm or yarn package manager

### 1. Clone and Install

```bash
cd travelBerry1
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for your database to be set up (takes ~2 minutes)
3. Go to **Settings** → **API** in your Supabase dashboard
4. Copy your **Project URL** and **anon public** key

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run Database Migrations

1. In your Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy and paste the contents of `supabase/migrations/001_initial_schema.sql`
4. Click **Run** to execute the migration

This will create:

- `profiles` table with all user fields
- Row Level Security (RLS) policies
- Automatic triggers for user creation
- Indexes for performance

### 5. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser!

## Project Structure

```
travelBerry1/
├── app/
│   ├── auth/
│   │   ├── login/page.tsx        # Login page
│   │   ├── signup/page.tsx       # Registration page
│   │   └── signout/route.ts      # Sign out API route
│   ├── feed/page.tsx              # Main feed (protected)
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Home page (redirects)
│   └── globals.css                # Global styles
├── components/
│   └── ui/
│       ├── Button.tsx             # Reusable button component
│       ├── Input.tsx              # Reusable input component
│       ├── Select.tsx             # Reusable select component
│       └── DatePicker.tsx         # Calendar date picker
├── utils/
│   └── supabase/
│       ├── client.ts              # Client-side Supabase client
│       ├── server.ts              # Server-side Supabase client
│       └── middleware.ts          # Middleware utilities
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql # Database schema
├── middleware.ts                  # Next.js middleware
└── package.json
```

## How It Works

### Registration Flow

1. User fills out the registration form with:

   - Email and password
   - Unique username (checked in real-time)
   - Date of birth (via calendar picker)
   - Region selection
   - Gender selection

2. Form validation ensures:

   - Valid email format
   - Password min 6 characters
   - Username is unique and alphanumeric
   - User is at least 13 years old
   - All fields are filled

3. On submit:
   - User account is created in Supabase Auth
   - Profile is automatically created in `profiles` table via trigger
   - User is redirected to the feed

### Authentication Flow

- Protected routes check for authenticated users
- Middleware refreshes sessions automatically
- Users can sign in/out seamlessly
- Session persists across page reloads

## Database Schema

### `profiles` Table

| Column          | Type        | Description                        |
| --------------- | ----------- | ---------------------------------- |
| `id`            | UUID        | Primary key, references auth.users |
| `username`      | TEXT        | Unique username                    |
| `region`        | TEXT        | User's region                      |
| `date_of_birth` | TIMESTAMPTZ | Date of birth                      |
| `gender`        | TEXT        | Gender identity                    |
| `avatar_url`    | TEXT        | Profile picture URL (optional)     |
| `bio`           | TEXT        | User bio (optional)                |
| `created_at`    | TIMESTAMPTZ | Account creation time              |
| `updated_at`    | TIMESTAMPTZ | Last update time                   |

## Next Steps 🚀

Now that you have authentication set up, you can extend the app with:

- **Posts & Feed**: Create and share travel posts
- **Friends System**: Add/remove friends
- **Stories**: Share ephemeral travel stories
- **Messages**: Private messaging between users
- **Map Integration**: Show travel locations
- **Photo Upload**: Share travel photos
- **Comments & Likes**: Engage with content
- **Real-time Updates**: Live notifications

## Troubleshooting

### "Invalid API key" error

- Double-check your `.env.local` file has the correct Supabase credentials
- Make sure you're using the **anon/public** key, not the service role key

### Username already exists

- Each username must be unique across all users
- Try a different username

### Migration errors

- Ensure you've run the SQL migration in your Supabase dashboard
- Check the SQL Editor for any error messages

## Design Reference

The UI is inspired by modern social networks with:

- Clean, minimalist design
- Gradient backgrounds
- Smooth transitions and hover effects
- Mobile-responsive layout
- Accessible form components

## Contributing

This is a starter template - feel free to customize and extend it for your needs!

## License

MIT License - feel free to use this project however you'd like!

---

Built with ❤️ using Next.js and Supabase





