# TravelBerry Project Structure 📁

## Complete File Tree

```
travelBerry1/
│
├── 📱 app/                          # Next.js 15 App Directory
│   ├── auth/                        # Authentication routes
│   │   ├── login/
│   │   │   └── page.tsx            # Login page (client component)
│   │   ├── signup/
│   │   │   └── page.tsx            # Registration page (client component)
│   │   └── signout/
│   │       └── route.ts            # Sign out API route
│   │
│   ├── feed/
│   │   └── page.tsx                # Main feed page (protected)
│   │
│   ├── layout.tsx                  # Root layout
│   ├── page.tsx                    # Home page (redirects)
│   ├── globals.css                 # Global styles + Tailwind
│   └── favicon.ico                 # App icon
│
├── 🎨 components/                   # Reusable UI Components
│   └── ui/
│       ├── Button.tsx              # Button component (3 variants)
│       ├── Input.tsx               # Input field with label & error
│       ├── Select.tsx              # Select dropdown with validation
│       └── DatePicker.tsx          # Calendar date picker
│
├── 🔧 utils/                        # Utility Functions
│   └── supabase/
│       ├── client.ts               # Client-side Supabase instance
│       ├── server.ts               # Server-side Supabase instance
│       └── middleware.ts           # Middleware utilities
│
├── 🗄️ supabase/                     # Database & Backend
│   └── migrations/
│       └── 001_initial_schema.sql  # Database schema & policies
│
├── ⚙️ Configuration Files
│   ├── middleware.ts               # Next.js middleware (auth refresh)
│   ├── next.config.ts              # Next.js configuration
│   ├── tailwind.config.ts          # Tailwind CSS configuration
│   ├── tsconfig.json               # TypeScript configuration
│   ├── postcss.config.mjs          # PostCSS configuration
│   ├── package.json                # Dependencies & scripts
│   └── .gitignore                  # Git ignore rules
│
├── 📚 Documentation
│   ├── README.md                   # Main documentation
│   ├── QUICKSTART.md              # 5-minute setup guide
│   ├── FEATURES.md                # Feature list & roadmap
│   └── PROJECT_STRUCTURE.md       # This file
│
└── 🔐 Environment (create this!)
    └── .env.local                  # Your Supabase credentials
```

## Key Directories Explained

### `/app` - Next.js App Router

The heart of your application using Next.js 15's App Router pattern.

**Routing Structure:**

- `/` → Home (redirects to /feed or /auth/login)
- `/auth/login` → Login page
- `/auth/signup` → Registration page
- `/feed` → Main feed (protected, requires authentication)

**File Types:**

- `page.tsx` → Route pages (become URLs)
- `layout.tsx` → Shared layouts
- `route.ts` → API endpoints

### `/components` - UI Building Blocks

Reusable React components following atomic design principles.

**Current Components:**

- `Button` - Primary, secondary, and outline variants with loading states
- `Input` - Text input with label, error states, and full validation
- `Select` - Dropdown with options, label, and error handling
- `DatePicker` - Beautiful calendar with year/month dropdowns

**Future Components:**

- Avatar, Card, Modal, Dropdown, Toast, Badge, Tabs, etc.

### `/utils` - Helper Functions

Utility functions and configurations.

**Supabase Utilities:**

- `client.ts` - Browser-side Supabase client (use in 'use client' components)
- `server.ts` - Server-side Supabase client (use in server components & actions)
- `middleware.ts` - Session refresh utilities for Next.js middleware

### `/supabase` - Database Schema

SQL migrations and database structure.

**Migrations:**

- `001_initial_schema.sql` - Creates profiles table, RLS policies, triggers

## File Naming Conventions

### React Components

- **PascalCase** for component files: `DatePicker.tsx`, `Button.tsx`
- **PascalCase** for component names: `export function DatePicker()`

### Pages & Routes

- **lowercase** for route folders: `auth/`, `feed/`
- **page.tsx** for page components
- **layout.tsx** for layout components
- **route.ts** for API routes

### Utilities

- **camelCase** for utility files: `client.ts`, `server.ts`
- **camelCase** for function names: `createClient()`, `updateSession()`

## Import Paths

### Alias Configuration

The project uses `@/` as an alias for the root directory:

```typescript
// Instead of: import { Button } from '../../components/ui/Button'
import { Button } from "@/components/ui/Button";

// Instead of: import { createClient } from '../../utils/supabase/client'
import { createClient } from "@/utils/supabase/client";
```

### Common Imports

**Supabase Client (Browser):**

```typescript
import { createClient } from "@/utils/supabase/client";
```

**Supabase Server:**

```typescript
import { createClient } from "@/utils/supabase/server";
```

**UI Components:**

```typescript
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { DatePicker } from "@/components/ui/DatePicker";
```

## Component Usage Guide

### Button

```tsx
<Button variant="primary" isLoading={false} onClick={handleClick}>
  Click Me
</Button>

// Variants: 'primary' | 'secondary' | 'outline'
```

### Input

```tsx
<Input
  label="Email"
  type="email"
  placeholder="your.email@example.com"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error={errors.email}
/>
```

### Select

```tsx
<Select
  label="Region"
  value={region}
  onChange={(e) => setRegion(e.target.value)}
  options={[
    { value: "europe", label: "Europe" },
    { value: "asia", label: "Asia" },
  ]}
  error={errors.region}
/>
```

### DatePicker

```tsx
<DatePicker
  selected={dateOfBirth}
  onSelect={setDateOfBirth}
  placeholder="Select your birth date"
/>
```

## Data Flow

### Client-Side Flow

1. User interacts with UI component
2. Component updates state
3. Form submission triggers validation
4. Supabase client makes API call
5. Success/error handling
6. UI updates with result

### Server-Side Flow

1. User navigates to protected route
2. Middleware checks authentication
3. Server component fetches data via Supabase server client
4. Data rendered on server
5. HTML sent to client

## Authentication Flow

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│  Signup Page    │ ──► Validate form
│  (Client)       │ ──► Check username unique
└──────┬──────────┘ ──► Call supabase.auth.signUp()
       │
       ▼
┌─────────────────┐
│   Supabase      │ ──► Create auth.users record
│   Auth          │ ──► Trigger fires
└──────┬──────────┘ ──► Create profiles record
       │
       ▼
┌─────────────────┐
│   Middleware    │ ──► Refresh session
│                 │ ──► Set cookies
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│   Feed Page     │ ──► Check auth
│   (Server)      │ ──► Fetch profile
└─────────────────┘ ──► Render UI
```

## Environment Variables

### Required Variables

```bash
NEXT_PUBLIC_SUPABASE_URL=        # Your Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=   # Your Supabase anon/public key
```

### Variable Naming

- `NEXT_PUBLIC_*` - Exposed to browser (use for public APIs only)
- No prefix - Server-side only (use for secrets)

## Scripts

### Development

```bash
npm run dev          # Start development server (localhost:3000)
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

## Dependencies

### Core

- `next` - React framework with App Router
- `react` - UI library
- `react-dom` - React DOM renderer
- `typescript` - Type safety

### Supabase

- `@supabase/supabase-js` - Supabase JavaScript client
- `@supabase/ssr` - Server-side rendering helpers

### UI & Forms

- `react-day-picker` - Calendar/date picker component
- `date-fns` - Date manipulation utilities
- `zod` - Schema validation

### Styling

- `tailwindcss` - Utility-first CSS framework
- `postcss` - CSS processor
- `autoprefixer` - CSS vendor prefixing

## Best Practices

### Client vs Server Components

- **Client Components** (`'use client'`)

  - Use for interactivity (forms, buttons, state)
  - Use browser-only APIs
  - Import Supabase client from `@/utils/supabase/client`

- **Server Components** (default)
  - Use for data fetching
  - Can access environment variables securely
  - Import Supabase from `@/utils/supabase/server`

### State Management

- React `useState` for local component state
- URL params for shareable state
- Supabase database for persistent state

### Styling

- Tailwind utility classes for styling
- Keep styles in components (no separate CSS files)
- Use Tailwind's responsive prefixes: `sm:`, `md:`, `lg:`

## Future Structure Additions

As you build more features, you might add:

```
app/
├── (protected)/          # Route group for authenticated users
│   ├── feed/
│   ├── profile/
│   ├── messages/
│   └── settings/
│
├── api/                  # API routes
│   ├── posts/
│   └── upload/
│
└── (public)/            # Route group for public pages
    ├── about/
    └── terms/

components/
├── feed/                # Feed-specific components
├── profile/             # Profile-specific components
└── layout/              # Layout components (nav, sidebar)

lib/                     # Shared utilities
├── validations.ts       # Zod schemas
├── constants.ts         # App constants
└── helpers.ts           # Helper functions

types/                   # TypeScript type definitions
└── database.ts          # Database types

hooks/                   # Custom React hooks
├── useUser.ts
└── useAuth.ts
```

---

This structure is designed to scale! 🚀





