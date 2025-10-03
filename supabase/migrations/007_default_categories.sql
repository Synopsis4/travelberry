-- Function to create default categories for a trip
CREATE OR REPLACE FUNCTION create_default_categories_for_trip()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert predefined categories for the new trip
  INSERT INTO expense_categories (trip_id, name, color, display_order)
  VALUES
    (NEW.id, 'Transport', '#3B82F6', 1),
    (NEW.id, 'Food', '#10B981', 2),
    (NEW.id, 'Housing', '#F59E0B', 3),
    (NEW.id, 'Entertainment', '#8B5CF6', 4),
    (NEW.id, 'Parking', '#EF4444', 5),
    (NEW.id, 'Shops', '#EC4899', 6),
    (NEW.id, 'Other', '#6B7280', 7);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create default categories
DROP TRIGGER IF EXISTS create_default_categories_trigger ON user_trips;

CREATE TRIGGER create_default_categories_trigger
  AFTER INSERT ON user_trips
  FOR EACH ROW
  EXECUTE FUNCTION create_default_categories_for_trip();

-- Create default categories for existing trips that don't have any
INSERT INTO expense_categories (trip_id, name, color, display_order)
SELECT 
  ut.id,
  cat.name,
  cat.color,
  cat.display_order
FROM user_trips ut
CROSS JOIN (
  VALUES
    ('Transport', '#3B82F6', 1),
    ('Food', '#10B981', 2),
    ('Housing', '#F59E0B', 3),
    ('Entertainment', '#8B5CF6', 4),
    ('Parking', '#EF4444', 5),
    ('Shops', '#EC4899', 6),
    ('Other', '#6B7280', 7)
) AS cat(name, color, display_order)
WHERE NOT EXISTS (
  SELECT 1 FROM expense_categories ec
  WHERE ec.trip_id = ut.id AND ec.name = cat.name
)
ON CONFLICT (trip_id, name) DO NOTHING;

