# Getting Started with TravelBerry 🚀

## What You Have

You now have a **complete, production-ready authentication system** for a social network app! Here's what's included:

### ✅ Fully Functional Features

- **User Registration** with email, password, username, region, date of birth, and gender
- **User Login** with secure session management
- **Protected Routes** that require authentication
- **Beautiful UI** with modern design and smooth animations
- **Calendar Date Picker** for selecting birth dates
- **Form Validation** with helpful error messages
- **Unique Username** checking
- **Database Schema** with Row Level Security
- **Server-Side Rendering** with Next.js 15

## Installation & Setup

### Step 1: Install Dependencies

```bash
npm install
```

This will install all the required packages including:

- Next.js 15 with App Router
- Supabase client libraries
- React Day Picker for calendar
- Tailwind CSS for styling
- TypeScript for type safety

### Step 2: Set Up Supabase

1. **Create a Supabase Project**

   - Go to https://supabase.com
   - Click "New Project"
   - Fill in project details
   - Wait for setup (~2 minutes)

2. **Get Your API Credentials**

   - Go to Settings → API
   - Copy your **Project URL**
   - Copy your **anon/public key**

3. **Create Environment File**

   ```bash
   # Create .env.local in the project root
   NEXT_PUBLIC_SUPABASE_URL=your-project-url-here
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

4. **Run Database Migration**
   - Open Supabase Dashboard → SQL Editor
   - Create a new query
   - Copy contents from `supabase/migrations/001_initial_schema.sql`
   - Paste and click "Run"

### Step 3: Start Development Server

```bash
npm run dev
```

Visit http://localhost:3000 🎉

## How to Use

### Creating Your First Account

1. Open http://localhost:3000
2. You'll be redirected to the login page
3. Click "Sign up" link
4. Fill in the registration form:
   - **Email**: Use a real or test email
   - **Password**: At least 6 characters
   - **Username**: Alphanumeric + underscores (e.g., `traveler_123`)
   - **Date of Birth**: Click to open calendar, use dropdowns for year/month
   - **Region**: Select from dropdown
   - **Gender**: Select from dropdown
5. Click "Create Account"
6. You'll be redirected to your feed!

### Testing the App

Try these scenarios:

1. **Register a User**

   - Use username: `john_doe`
   - See the profile created successfully

2. **Try Duplicate Username**

   - Try registering another user with `john_doe`
   - See the error message: "Username is already taken"

3. **Test Age Validation**

   - Try setting birth date less than 13 years ago
   - See the error: "You must be at least 13 years old"

4. **Test Login**
   - Sign out from the feed page
   - Sign back in with your credentials
   - See your profile displayed

## Project Tour

### Key Files to Explore

**Authentication Pages:**

- `app/auth/signup/page.tsx` - Registration form with all validations
- `app/auth/login/page.tsx` - Login form
- `app/auth/signout/route.ts` - Sign out endpoint

**Protected Page:**

- `app/feed/page.tsx` - Main feed (only accessible when logged in)

**Reusable Components:**

- `components/ui/DatePicker.tsx` - Calendar picker component
- `components/ui/Input.tsx` - Form input with validation
- `components/ui/Select.tsx` - Dropdown select component
- `components/ui/Button.tsx` - Button with loading states

**Supabase Configuration:**

- `utils/supabase/client.ts` - Browser-side Supabase client
- `utils/supabase/server.ts` - Server-side Supabase client
- `utils/supabase/middleware.ts` - Session refresh utilities

**Database:**

- `supabase/migrations/001_initial_schema.sql` - Database tables and policies

## Architecture Overview

### Client-Side Flow

```
User fills form → Validation runs → Supabase Auth called →
Profile created → Session established → Redirect to feed
```

### Database Structure

```sql
profiles table:
- id (UUID, links to auth.users)
- username (unique)
- region
- date_of_birth
- gender
- avatar_url (for future use)
- bio (for future use)
- created_at
- updated_at
```

### Security Features

- ✅ Row Level Security (RLS) on all tables
- ✅ Users can only edit their own profiles
- ✅ Server-side auth checks on protected pages
- ✅ Secure session management
- ✅ HTTP-only cookies

## Next Development Steps

Now that authentication is working, you can build:

### Immediate Next Features

1. **User Profile Page** - View and edit profile
2. **Avatar Upload** - Profile picture functionality
3. **Bio Editor** - Let users write about themselves

### Core Social Features

4. **Create Posts** - Share text/photos
5. **Feed System** - View posts from friends
6. **Like & Comment** - Engage with content
7. **Friends System** - Add/remove friends
8. **Messaging** - Private conversations

### Where to Add New Features

**New Pages** → Add to `app/` directory

```
app/
  profile/
    page.tsx        # Profile page
  messages/
    page.tsx        # Messages page
```

**New Components** → Add to `components/`

```
components/
  feed/
    Post.tsx        # Post component
    CreatePost.tsx  # Create post form
```

**Database Tables** → Add migrations

```
supabase/migrations/
  002_posts.sql     # Posts table
  003_likes.sql     # Likes table
```

## Common Tasks

### Add a New Page

```typescript
// app/profile/page.tsx
import { createClient } from "@/utils/supabase/server";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  return <div>Profile Page</div>;
}
```

### Create a New Component

```typescript
// components/MyComponent.tsx
interface MyComponentProps {
  title: string;
}

export function MyComponent({ title }: MyComponentProps) {
  return <div className="p-4">{title}</div>;
}
```

### Add a Database Table

```sql
-- supabase/migrations/002_new_table.sql
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
```

## Customization

### Change Colors

Edit `tailwind.config.ts`:

```typescript
colors: {
  primary: {
    500: '#your-color',  // Main color
    600: '#your-color',  // Hover state
  }
}
```

### Update Regions/Genders

Edit `app/auth/signup/page.tsx`:

```typescript
const REGIONS = [
  { value: "custom", label: "Your Custom Region" },
  // ... more options
];
```

### Add Email Verification

In Supabase Dashboard:

1. Go to Authentication → Email Templates
2. Enable email confirmation
3. Customize templates

## Troubleshooting

### "Module not found" errors

```bash
rm -rf node_modules package-lock.json
npm install
```

### Supabase connection issues

- Check `.env.local` has correct credentials
- Verify Supabase project is active
- Restart dev server after env changes

### Database errors

- Ensure migration was run successfully
- Check RLS policies are enabled
- View database logs in Supabase dashboard

### TypeScript errors

Most errors will resolve after `npm install`. If issues persist:

```bash
rm -rf .next
npm run dev
```

## Resources

- **Next.js Docs**: https://nextjs.org/docs
- **Supabase Docs**: https://supabase.com/docs
- **Tailwind CSS**: https://tailwindcss.com/docs
- **React Day Picker**: https://daypicker.dev

## Support

For more detailed information:

- See `README.md` for comprehensive documentation
- Check `QUICKSTART.md` for fast setup
- Read `FEATURES.md` for feature roadmap
- Browse `PROJECT_STRUCTURE.md` for architecture details

---

**You're all set!** 🎉 Happy coding and enjoy building your social network!

Made with ❤️ using Next.js 15, Supabase, and TypeScript

