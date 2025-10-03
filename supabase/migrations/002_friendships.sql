-- Create friendships table
CREATE TABLE IF NOT EXISTS friendships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  friend_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'declined', 'blocked')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure no duplicate friend requests (unordered pair constraint)
  CONSTRAINT unique_friendship UNIQUE(user_id, friend_id),
  
  -- Prevent self-friendship
  CONSTRAINT no_self_friendship CHECK (user_id != friend_id)
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_friendships_user_id ON friendships(user_id);
CREATE INDEX IF NOT EXISTS idx_friendships_friend_id ON friendships(friend_id);
CREATE INDEX IF NOT EXISTS idx_friendships_status ON friendships(status);
CREATE INDEX IF NOT EXISTS idx_friendships_user_status ON friendships(user_id, status);

-- Enable Row Level Security
ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;

-- Policies for friendships table

-- Users can view their own friendships (sent and received)
CREATE POLICY "Users can view their own friendships"
  ON friendships FOR SELECT
  USING (auth.uid() = user_id OR auth.uid() = friend_id);

-- Users can create friendship requests
CREATE POLICY "Users can create friendship requests"
  ON friendships FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update friendships where they are involved
CREATE POLICY "Users can update their friendships"
  ON friendships FOR UPDATE
  USING (auth.uid() = user_id OR auth.uid() = friend_id)
  WITH CHECK (auth.uid() = user_id OR auth.uid() = friend_id);

-- Users can delete their own sent requests or friendships
CREATE POLICY "Users can delete their friendships"
  ON friendships FOR DELETE
  USING (auth.uid() = user_id OR auth.uid() = friend_id);

-- Create updated_at trigger for friendships
CREATE TRIGGER handle_friendships_updated_at
  BEFORE UPDATE ON friendships
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Create function to search users by username or email
CREATE OR REPLACE FUNCTION search_users(search_term TEXT, limit_count INT DEFAULT 10)
RETURNS TABLE (
  id UUID,
  username TEXT,
  region TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.username,
    p.region,
    p.avatar_url,
    p.created_at
  FROM profiles p
  INNER JOIN auth.users u ON p.id = u.id
  WHERE 
    p.username ILIKE '%' || search_term || '%'
    OR u.email ILIKE '%' || search_term || '%'
  ORDER BY 
    -- Prioritize exact matches
    CASE 
      WHEN p.username ILIKE search_term THEN 1
      WHEN p.username ILIKE search_term || '%' THEN 2
      WHEN u.email ILIKE search_term || '%' THEN 3
      ELSE 4
    END,
    p.username
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get friend status between two users
CREATE OR REPLACE FUNCTION get_friendship_status(user1_id UUID, user2_id UUID)
RETURNS TEXT AS $$
DECLARE
  friendship_record RECORD;
BEGIN
  -- Check if there's any friendship record between the users
  SELECT * INTO friendship_record
  FROM friendships
  WHERE 
    (user_id = user1_id AND friend_id = user2_id)
    OR (user_id = user2_id AND friend_id = user1_id)
  LIMIT 1;
  
  IF friendship_record IS NULL THEN
    RETURN 'none';
  ELSIF friendship_record.user_id = user1_id THEN
    RETURN friendship_record.status || '_sent';
  ELSE
    RETURN friendship_record.status || '_received';
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create view for easy friend list access
CREATE OR REPLACE VIEW user_friends AS
SELECT 
  f.id as friendship_id,
  f.user_id,
  f.friend_id,
  f.status,
  f.created_at,
  p.username as friend_username,
  p.avatar_url as friend_avatar_url,
  p.region as friend_region
FROM friendships f
INNER JOIN profiles p ON p.id = f.friend_id
UNION ALL
SELECT 
  f.id as friendship_id,
  f.friend_id as user_id,
  f.user_id as friend_id,
  f.status,
  f.created_at,
  p.username as friend_username,
  p.avatar_url as friend_avatar_url,
  p.region as friend_region
FROM friendships f
INNER JOIN profiles p ON p.id = f.user_id
WHERE f.status = 'accepted';

-- Grant necessary permissions
GRANT SELECT ON user_friends TO authenticated;
GRANT EXECUTE ON FUNCTION search_users TO authenticated;
GRANT EXECUTE ON FUNCTION get_friendship_status TO authenticated;

