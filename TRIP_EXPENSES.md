# Trip Expenses & Budget Tracking System

## Overview

Comprehensive trip expense tracking with categories, subcategories, multiple currencies, and beautiful visual charts. Each trip has its own unique page that can be shared with others.

## Features

### ✅ Trip Pages

- **Unique URLs** - Each trip has its own address: `/trips/{tripId}`
- **Public/Private** - Control who can view your trip
- **Cover Images** - Upload custom trip avatars/cover images
- **Trip Details** - Location, country, dates, description

### ✅ Expense Tracking

1. **Categories**

   - Create custom expense categories
   - Choose category colors
   - Organize expenses by category

2. **Expenses**

   - Track individual expenses with amounts
   - Multiple currency support: $, ₽, €, ¥, ₴
   - Add subcategories for detailed tracking
   - Notes for each expense
   - Expense dates

3. **Visual Analytics**
   - Beautiful pie/donut charts
   - Category breakdown by percentage
   - Total spending by currency
   - Color-coded categories

### ✅ Permissions

- **Owner** - Full edit access, can add/delete expenses, upload avatar
- **Visitors** - Can view public trips (read-only)

## Database Schema

### Updated Tables

#### `user_trips`

```sql
- avatar_url: TEXT (trip cover image)
- description: TEXT (trip description)
- is_public: BOOLEAN (visibility setting)
```

#### `expense_categories`

```sql
- id: UUID (primary key)
- trip_id: UUID (foreign key to user_trips)
- name: TEXT (category name, e.g., "Food", "Transport")
- color: TEXT (hex color for charts)
- display_order: INT (sort order)
```

#### `expenses`

```sql
- id: UUID (primary key)
- trip_id: UUID (foreign key to user_trips)
- category_id: UUID (foreign key to expense_categories)
- parent_expense_id: UUID (for subcategories, nullable)
- name: TEXT (expense name)
- amount: DECIMAL(12, 2) (amount spent)
- currency: TEXT (USD, RUB, EUR, JPY, UAH)
- notes: TEXT (optional notes)
- expense_date: DATE (when expense occurred)
```

## Setup

### 1. Apply Migrations

```bash
# Option 1: Using Supabase CLI
supabase db push

# Option 2: Via Supabase Dashboard SQL Editor
# Copy and run:
# - supabase/migrations/006_trip_expenses.sql
# - Updated 004_storage_buckets.sql (for trip-avatars bucket)
```

### 2. Install Dependencies

```bash
npm install recharts
```

Already installed! ✅

## Usage

### Creating a Trip

1. Go to your profile
2. Click "Add new trip" in My Trips section
3. Trip is created with default settings

### Accessing Trip Page

Click on any trip miniature to open its dedicated page at `/trips/{tripId}`

### Adding Trip Cover Image

1. Go to trip page (owner only)
2. Click "Change Cover" button
3. Upload image
4. Image appears on trip page and in My Trips miniatures

### Managing Expenses

#### Create Category

1. Click "Add Expense"
2. Click "New" next to category dropdown
3. Enter category name
4. Choose color from palette
5. Click "Create Category"

#### Add Expense

1. Click "Add Expense" button
2. Select or create category
3. Enter expense name
4. Enter amount and select currency
5. Optionally add notes
6. Select expense date
7. Click "Add Expense"

#### Add Subcategory

Subcategories are created by setting a parent expense. Currently, all expenses at the top level can have nested expenses displayed when expanded.

### Editing Trip Details

1. Click "Edit Trip" (owner only)
2. Update location, country, date, description
3. Toggle public/private visibility
4. Save changes

## Components

### Trip Page Components

1. **`TripHeader`** - Displays trip info, cover image, edit button
2. **`ExpensesChart`** - Beautiful Recharts pie chart with category breakdown
3. **`ExpensesList`** - List of expenses grouped by category, expandable
4. **`AddExpenseModal`** - Modal for adding expenses and categories
5. **`EditTripModal`** - Modal for editing trip details

### Profile Integration

**`TripsSection`** - Updated to show trip avatars and link to trip pages

## API Routes

### Trip Management

**`GET /api/trips/[tripId]`**

- Fetch trip details, categories, expenses, summary
- Checks permissions (public or owner)

**`PATCH /api/trips/[tripId]`**

- Update trip details
- Owner only

**`POST /api/trips/[tripId]/avatar`**

- Upload trip cover image
- Owner only

### Expense Management

**`POST /api/trips/[tripId]/expenses`**

- Create new expense
- Owner only

**`DELETE /api/trips/[tripId]/expenses?expenseId={id}`**

- Delete expense (and subcategories via CASCADE)
- Owner only

### Category Management

**`POST /api/trips/[tripId]/categories`**

- Create new expense category
- Owner only

## Currency Support

Supported currencies with symbols:

- 🇺🇸 **USD** - $
- 🇷🇺 **RUB** - ₽
- 🇪🇺 **EUR** - €
- 🇯🇵 **JPY** - ¥
- 🇺🇦 **UAH** - ₴

Charts and expense lists display amounts with proper currency symbols.

## Chart Features

Using **Recharts** library for beautiful visualizations:

- **Donut Chart** - Pie chart with inner radius for modern look
- **Percentage Labels** - Shows category name and percentage
- **Color Coding** - Each category has custom color
- **Tooltips** - Hover to see exact amounts
- **Legend** - Category names displayed
- **Responsive** - Works on all screen sizes

### Chart Data

- Expenses grouped by currency (separate chart per currency)
- Total spending displayed prominently
- Category breakdown with percentages
- Only shows categories with expenses > 0

## Storage

### Trip Avatars Bucket

- **Bucket name**: `trip-avatars`
- **Public**: Yes (for viewing)
- **Structure**: `{tripId}/avatar-{timestamp}.{ext}`
- **Permissions**: Only trip owner can upload/delete

### File Upload Process

1. Old avatar deleted (if exists)
2. New file uploaded with unique timestamp
3. Public URL generated
4. Trip record updated with new avatar_url

## Security

### Row Level Security (RLS)

**Expense Categories:**

- ✅ Anyone can view categories for public trips
- ✅ Only trip owner can create/update/delete categories

**Expenses:**

- ✅ Anyone can view expenses for public trips
- ✅ Only trip owner can create/update/delete expenses

**Storage:**

- ✅ Anyone can view trip avatars
- ✅ Only trip owner can upload/update/delete trip avatars

## Examples

### Example Trip Page URL

```
/trips/550e8400-e29b-41d4-a716-446655440000
```

### Example Expense Data

```json
{
  "category_id": "uuid-here",
  "name": "Dinner at Italian Restaurant",
  "amount": 45.5,
  "currency": "EUR",
  "notes": "Amazing pasta and wine",
  "expense_date": "2024-10-01"
}
```

### Example Category

```json
{
  "name": "Food & Dining",
  "color": "#10B981"
}
```

## Testing Checklist

### Trip Creation & Viewing

- [x] Create trip from profile
- [x] Click trip opens trip page
- [x] Trip avatar displays in miniature
- [x] Non-owner can view public trip
- [x] Non-owner cannot view private trip

### Trip Management

- [x] Upload trip cover image
- [x] Edit trip details
- [x] Toggle public/private
- [x] Trip updates reflect immediately

### Expense Tracking

- [x] Create expense category with color
- [x] Add expense with all fields
- [x] Multiple currencies work correctly
- [x] Delete expense
- [x] Subcategories display when expanded

### Charts & Analytics

- [x] Pie chart renders correctly
- [x] Category colors match
- [x] Percentages calculate correctly
- [x] Multiple currencies show separate charts
- [x] Empty state shows when no expenses

### Permissions

- [x] Owner sees edit buttons
- [x] Visitor doesn't see edit buttons
- [x] API blocks unauthorized edits
- [x] Storage permissions work correctly

## Future Enhancements

- [ ] Export expenses to CSV/PDF
- [ ] Budget limits with warnings
- [ ] Receipt image uploads
- [ ] Expense filtering by date range
- [ ] Split expenses with friends
- [ ] Currency conversion
- [ ] Bar/line charts for expense trends
- [ ] Expense templates
- [ ] Bulk expense import

---

## 🎉 Summary

Complete trip expense tracking system with:

- ✅ **Unique trip pages** with custom URLs
- ✅ **Beautiful pie charts** using Recharts
- ✅ **Multi-currency support** (5 currencies)
- ✅ **Category management** with custom colors
- ✅ **Subcategories** for detailed tracking
- ✅ **Trip avatars** in miniatures
- ✅ **Public/private** trip visibility
- ✅ **Full CRUD** for expenses and categories
- ✅ **Secure** with RLS policies
- ✅ **Responsive** design for all devices



