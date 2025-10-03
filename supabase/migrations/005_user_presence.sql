-- Add last_seen column to profiles for presence tracking
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS last_seen TIMESTAMPTZ DEFAULT NOW();

-- Create index for efficient online status queries
CREATE INDEX IF NOT EXISTS idx_profiles_last_seen ON profiles(last_seen);

-- Create function to update user's last seen timestamp
CREATE OR REPLACE FUNCTION update_user_last_seen(user_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE profiles
  SET last_seen = NOW()
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check if user is online (active within last 5 minutes)
CREATE OR REPLACE FUNCTION is_user_online(user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  user_last_seen TIMESTAMPTZ;
BEGIN
  SELECT last_seen INTO user_last_seen
  FROM profiles
  WHERE id = user_id;
  
  IF user_last_seen IS NULL THEN
    RETURN FALSE;
  END IF;
  
  RETURN (NOW() - user_last_seen) < INTERVAL '5 minutes';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION update_user_last_seen TO authenticated;
GRANT EXECUTE ON FUNCTION is_user_online TO authenticated;
GRANT EXECUTE ON FUNCTION is_user_online TO anon;




