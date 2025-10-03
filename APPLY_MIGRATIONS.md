# 🔧 Apply Database Migrations

## Option 1: Supabase Dashboard (Recommended - No CLI needed)

### Step 1: Open Supabase Dashboard

1. Go to https://supabase.com/dashboard
2. Select your project
3. Click **SQL Editor** in the left sidebar

### Step 2: Run Migration Files in Order

Copy and paste each migration file content into the SQL Editor and click **Run**:

#### Migration 1: Update Storage Buckets

Copy from: `supabase/migrations/004_storage_buckets.sql`

- Adds `trip-avatars` storage bucket
- Creates storage policies for trip covers

#### Migration 2: User Presence (if not already applied)

Copy from: `supabase/migrations/005_user_presence.sql`

- Adds online status tracking

#### Migration 3: Trip Expenses ⭐

Copy from: `supabase/migrations/006_trip_expenses.sql`

- Creates expense_categories table
- Creates expenses table
- Adds avatar_url, description, is_public to user_trips
- Creates expense tracking functions

### Step 3: Verify in Supabase Dashboard

1. Go to **Table Editor**
2. Check that these tables exist:

   - ✅ `expense_categories`
   - ✅ `expenses`
   - ✅ `user_trips` (with new columns: avatar_url, description, is_public)

3. Go to **Storage**
4. Check that `trip-avatars` bucket exists

### Step 4: Restart Dev Server

```bash
npm run dev
```

---

## Option 2: Install Supabase CLI

If you want to use the CLI for future migrations:

### macOS (using Homebrew)

```bash
brew install supabase/tap/supabase
```

### Alternative (using npm)

```bash
npm install -g supabase
```

### Verify Installation

```bash
supabase --version
```

### Then Apply Migrations

```bash
# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Apply migrations
supabase db push
```

---

## Quick Verification Checklist

After applying migrations, verify:

- [ ] `expense_categories` table exists
- [ ] `expenses` table exists
- [ ] `user_trips` has `avatar_url` column
- [ ] `user_trips` has `description` column
- [ ] `user_trips` has `is_public` column
- [ ] `trip-avatars` storage bucket exists
- [ ] No SQL errors in Supabase logs

---

## Troubleshooting

### Error: Table already exists

- Skip that part of the migration
- Or use `DROP TABLE IF EXISTS` first (⚠️ will delete data)

### Error: Column already exists

- The column was already added
- Safe to ignore and continue

### Storage bucket already exists

- Safe to ignore
- The bucket is already created

### Permission errors

- Make sure you're the project owner
- Check you're in the correct project

---

## 🎉 Ready!

Once migrations are applied, your trip expense system is ready to use!

Go to your profile → Click any trip → Start tracking expenses!



