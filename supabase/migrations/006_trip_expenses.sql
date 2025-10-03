-- Add avatar_url to user_trips table
ALTER TABLE user_trips
ADD COLUMN IF NOT EXISTS avatar_url TEXT,
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT TRUE;

-- Create expense_categories table
CREATE TABLE IF NOT EXISTS expense_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID NOT NULL REFERENCES user_trips(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT DEFAULT '#3B82F6',
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT unique_trip_category UNIQUE(trip_id, name)
);

CREATE INDEX IF NOT EXISTS idx_expense_categories_trip_id ON expense_categories(trip_id);

-- Create expenses table
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID NOT NULL REFERENCES user_trips(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES expense_categories(id) ON DELETE CASCADE,
  parent_expense_id UUID REFERENCES expenses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD' CHECK (currency IN ('USD', 'RUB', 'EUR', 'JPY', 'UAH')),
  notes TEXT,
  expense_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_expenses_trip_id ON expenses(trip_id);
CREATE INDEX IF NOT EXISTS idx_expenses_category_id ON expenses(category_id);
CREATE INDEX IF NOT EXISTS idx_expenses_parent_id ON expenses(parent_expense_id);

-- Enable Row Level Security
ALTER TABLE expense_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- RLS Policies for expense_categories

-- Everyone can view categories for public trips
CREATE POLICY "Anyone can view categories for public trips"
  ON expense_categories FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_trips 
      WHERE user_trips.id = expense_categories.trip_id 
      AND user_trips.is_public = TRUE
    )
  );

-- Trip owners can manage their categories
CREATE POLICY "Trip owners can manage their categories"
  ON expense_categories FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM user_trips 
      WHERE user_trips.id = expense_categories.trip_id 
      AND user_trips.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_trips 
      WHERE user_trips.id = expense_categories.trip_id 
      AND user_trips.user_id = auth.uid()
    )
  );

-- RLS Policies for expenses

-- Everyone can view expenses for public trips
CREATE POLICY "Anyone can view expenses for public trips"
  ON expenses FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_trips 
      WHERE user_trips.id = expenses.trip_id 
      AND user_trips.is_public = TRUE
    )
  );

-- Trip owners can manage their expenses
CREATE POLICY "Trip owners can manage their expenses"
  ON expenses FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM user_trips 
      WHERE user_trips.id = expenses.trip_id 
      AND user_trips.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_trips 
      WHERE user_trips.id = expenses.trip_id 
      AND user_trips.user_id = auth.uid()
    )
  );

-- Create updated_at triggers
CREATE TRIGGER handle_expense_categories_updated_at
  BEFORE UPDATE ON expense_categories
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_expenses_updated_at
  BEFORE UPDATE ON expenses
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Function to get trip with expenses summary
CREATE OR REPLACE FUNCTION get_trip_expenses_summary(trip_uuid UUID)
RETURNS TABLE (
  category_id UUID,
  category_name TEXT,
  category_color TEXT,
  total_amount DECIMAL,
  currency TEXT,
  expense_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ec.id as category_id,
    ec.name as category_name,
    ec.color as category_color,
    SUM(e.amount) as total_amount,
    e.currency,
    COUNT(e.id) as expense_count
  FROM expense_categories ec
  LEFT JOIN expenses e ON ec.id = e.category_id AND e.parent_expense_id IS NULL
  WHERE ec.trip_id = trip_uuid
  GROUP BY ec.id, ec.name, ec.color, e.currency
  ORDER BY ec.display_order, total_amount DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION get_trip_expenses_summary TO authenticated;
GRANT EXECUTE ON FUNCTION get_trip_expenses_summary TO anon;

-- RLS Policies for user_trips (these were missing!)
-- Drop existing policies if any
DROP POLICY IF EXISTS "Anyone can view public trips" ON user_trips;
DROP POLICY IF EXISTS "Users can view their own trips" ON user_trips;
DROP POLICY IF EXISTS "Users can insert their own trips" ON user_trips;
DROP POLICY IF EXISTS "Users can update their own trips" ON user_trips;
DROP POLICY IF EXISTS "Users can delete their own trips" ON user_trips;

-- Allow viewing public trips OR own trips
CREATE POLICY "Anyone can view public trips"
  ON user_trips FOR SELECT
  USING (is_public = TRUE OR auth.uid() = user_id);

-- Allow users to insert their own trips
CREATE POLICY "Users can insert their own trips"
  ON user_trips FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Allow users to update their own trips
CREATE POLICY "Users can update their own trips"
  ON user_trips FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Allow users to delete their own trips
CREATE POLICY "Users can delete their own trips"
  ON user_trips FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policy for profiles (needed for joins with user_trips)
DROP POLICY IF EXISTS "Anyone can view profiles" ON profiles;

CREATE POLICY "Anyone can view profiles"
  ON profiles FOR SELECT
  USING (true);

