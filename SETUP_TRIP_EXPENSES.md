# 🚀 Setup Trip Expenses Feature

## Quick Start

### Step 1: Apply Database Migrations

Run these migrations in order:

```bash
# Using Supabase CLI
supabase db push

# OR manually via Supabase Dashboard SQL Editor:
# 1. Run supabase/migrations/006_trip_expenses.sql
# 2. Run updated supabase/migrations/004_storage_buckets.sql
```

### Step 2: Restart Development Server

```bash
npm run dev
```

### Step 3: Test the Feature

1. **Navigate to your profile**
2. **Click on any trip** in "My Trips" section
3. **You'll be taken to the trip page** at `/trips/{tripId}`

## What Was Built

### ✅ New Pages

- **Trip Detail Page** - `/trips/[tripId]` with full expense tracking

### ✅ New Components

- `TripHeader` - Trip info with cover image upload
- `ExpensesChart` - Beautiful Recharts pie chart
- `ExpensesList` - Expense list with categories
- `AddExpenseModal` - Add expenses and categories
- `EditTripModal` - Edit trip details

### ✅ New API Routes

- `GET /api/trips/[tripId]` - Fetch trip data
- `PATCH /api/trips/[tripId]` - Update trip
- `POST /api/trips/[tripId]/avatar` - Upload trip cover
- `POST /api/trips/[tripId]/expenses` - Add expense
- `DELETE /api/trips/[tripId]/expenses` - Delete expense
- `POST /api/trips/[tripId]/categories` - Add category

### ✅ Database Changes

- **New Tables**: `expense_categories`, `expenses`
- **Updated Table**: `user_trips` (added `avatar_url`, `description`, `is_public`)
- **New Storage Bucket**: `trip-avatars`
- **New Functions**: `get_trip_expenses_summary()`

### ✅ Libraries Installed

- **Recharts** - Beautiful charts library

## How to Use

### 1. Upload Trip Cover Image

1. Open any trip page (click trip from profile)
2. Click "Change Cover" button (owner only)
3. Select image
4. Cover image appears on trip page and in "My Trips" miniatures

### 2. Add Expense Category

1. Click "Add Expense" button
2. Click "New" next to category dropdown
3. Enter category name (e.g., "Food", "Transport")
4. Choose color from palette
5. Click "Create Category"

### 3. Add Expense

1. Click "Add Expense" button
2. Select category (or create new one)
3. Fill in:
   - Expense name (e.g., "Dinner at Italian restaurant")
   - Amount
   - Currency ($, ₽, €, ¥, ₴)
   - Date
   - Notes (optional)
4. Click "Add Expense"

### 4. View Expense Chart

- **Left side** shows beautiful pie chart
- **Categories** are color-coded
- **Percentages** shown for each category
- **Multiple currencies** display separate charts
- **Total spending** prominently displayed

### 5. Manage Expenses

- **Expand** expenses to see subcategories (if any)
- **Delete** expenses by clicking trash icon (owner only)
- **View** expense details with notes and dates

### 6. Share Trip

1. Click "Edit Trip"
2. Check "Make this trip public"
3. Share trip URL with anyone
4. They can view but not edit

## Features Overview

### Currency Support

- 🇺🇸 **USD** - $ US Dollar
- 🇷🇺 **RUB** - ₽ Russian Ruble
- 🇪🇺 **EUR** - € Euro
- 🇯🇵 **JPY** - ¥ Japanese Yen
- 🇺🇦 **UAH** - ₴ Ukrainian Hryvnia

### Chart Features

- **Donut/Pie Chart** - Modern design with inner radius
- **Color Coding** - Each category has custom color
- **Percentages** - Automatic percentage calculation
- **Tooltips** - Hover to see exact amounts
- **Responsive** - Works on all screen sizes
- **Multiple Currencies** - Separate chart for each currency

### Permissions

| Action             | Owner | Visitor (Public Trip) |
| ------------------ | ----- | --------------------- |
| View trip          | ✅    | ✅                    |
| Edit trip details  | ✅    | ❌                    |
| Upload cover image | ✅    | ❌                    |
| Add expenses       | ✅    | ❌                    |
| Delete expenses    | ✅    | ❌                    |
| View expenses      | ✅    | ✅                    |
| View charts        | ✅    | ✅                    |

## Example Trip Page

```
URL: /trips/550e8400-e29b-41d4-a716-446655440000

Structure:
┌────────────────────────────────────┐
│     Cover Image / Trip Header      │
│  Location | Country | Date | Edit  │
└────────────────────────────────────┘
┌──────────┬──────────────────────────┐
│  Chart   │    Expenses List         │
│          │  ┌─────────────────────┐ │
│  [Pie]   │  │ 🔴 Food            │ │
│          │  │  - Dinner $45.50   │ │
│  Total:  │  │  - Lunch $28.00    │ │
│  $532.50 │  └─────────────────────┘ │
│          │  ┌─────────────────────┐ │
│          │  │ 🔵 Transport       │ │
│          │  │  - Taxi $15.00     │ │
│          │  └─────────────────────┘ │
└──────────┴──────────────────────────┘
```

## Troubleshooting

### Chart Not Showing

- Check if categories and expenses exist
- Verify Recharts is installed: `npm list recharts`
- Check browser console for errors

### Cannot Upload Cover Image

- Verify `trip-avatars` bucket exists in Supabase Storage
- Check storage policies are applied
- Ensure file size < 10MB
- Verify file is image format (JPEG, PNG, WebP, GIF)

### Expenses Not Saving

- Check trip ownership
- Verify amount is valid number
- Ensure category is selected
- Check API route permissions in Supabase

### Trip Page Shows "Not Found"

- Verify trip exists in database
- Check if trip is private and you're not the owner
- Verify tripId in URL is valid UUID

## Next Steps

1. **Add expenses** to your existing trips
2. **Upload trip covers** for visual appeal
3. **Create categories** for organization
4. **Track spending** across multiple currencies
5. **Share trip URLs** with friends

## Documentation

- **`TRIP_EXPENSES.md`** - Complete feature documentation
- **API Routes** - See `/app/api/trips/` directory
- **Components** - See `/components/trips/` directory
- **Database Schema** - See `supabase/migrations/006_trip_expenses.sql`

---

## 🎉 You're Ready!

Your trip expense tracking system is now live! Open any trip from your profile to start tracking expenses with beautiful charts.

**Happy traveling and budgeting!** ✈️💰📊



