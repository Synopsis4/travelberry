-- Extend profiles table with additional fields
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS bio TEXT,
ADD COLUMN IF NOT EXISTS hometown TEXT,
ADD COLUMN IF NOT EXISTS work_as TEXT,
ADD COLUMN IF NOT EXISTS education TEXT,
ADD COLUMN IF NOT EXISTS languages TEXT,
ADD COLUMN IF NOT EXISTS relationship_status TEXT,
ADD COLUMN IF NOT EXISTS family_plans TEXT,
ADD COLUMN IF NOT EXISTS smoke TEXT,
ADD COLUMN IF NOT EXISTS drink TEXT;

-- Create interests table for user interests/tags
CREATE TABLE IF NOT EXISTS user_interests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  interest TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT unique_user_interest UNIQUE(user_id, interest)
);

CREATE INDEX IF NOT EXISTS idx_user_interests_user_id ON user_interests(user_id);

-- Create photos table for user photo gallery
CREATE TABLE IF NOT EXISTS user_photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  caption TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_photos_user_id ON user_photos(user_id);
CREATE INDEX IF NOT EXISTS idx_user_photos_order ON user_photos(user_id, display_order);

-- Create trips table for user travel history
CREATE TABLE IF NOT EXISTS user_trips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  location TEXT NOT NULL,
  country TEXT,
  visit_date DATE,
  is_favorite BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_trips_user_id ON user_trips(user_id);

-- Enable Row Level Security
ALTER TABLE user_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_trips ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_interests

-- Everyone can view interests
CREATE POLICY "Anyone can view user interests"
  ON user_interests FOR SELECT
  USING (true);

-- Users can manage their own interests
CREATE POLICY "Users can manage their own interests"
  ON user_interests FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for user_photos

-- Everyone can view photos
CREATE POLICY "Anyone can view user photos"
  ON user_photos FOR SELECT
  USING (true);

-- Users can manage their own photos
CREATE POLICY "Users can manage their own photos"
  ON user_photos FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for user_trips

-- Everyone can view trips
CREATE POLICY "Anyone can view user trips"
  ON user_trips FOR SELECT
  USING (true);

-- Users can manage their own trips
CREATE POLICY "Users can manage their own trips"
  ON user_trips FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create updated_at triggers
CREATE TRIGGER handle_user_photos_updated_at
  BEFORE UPDATE ON user_photos
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_user_trips_updated_at
  BEFORE UPDATE ON user_trips
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Create function to get user's complete profile
CREATE OR REPLACE FUNCTION get_user_profile(target_user_id UUID)
RETURNS TABLE (
  id UUID,
  username TEXT,
  region TEXT,
  date_of_birth DATE,
  gender TEXT,
  avatar_url TEXT,
  bio TEXT,
  hometown TEXT,
  work_as TEXT,
  education TEXT,
  languages TEXT,
  relationship_status TEXT,
  family_plans TEXT,
  smoke TEXT,
  drink TEXT,
  created_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.username,
    p.region,
    p.date_of_birth,
    p.gender,
    p.avatar_url,
    p.bio,
    p.hometown,
    p.work_as,
    p.education,
    p.languages,
    p.relationship_status,
    p.family_plans,
    p.smoke,
    p.drink,
    p.created_at
  FROM profiles p
  WHERE p.id = target_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION get_user_profile TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_profile TO anon;





