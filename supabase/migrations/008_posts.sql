-- Create posts table
CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(content) <= 500),
  privacy TEXT NOT NULL DEFAULT 'public' CHECK (privacy IN ('public', 'friends', 'private')),
  location_name TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_privacy ON posts(privacy);

-- Create post_images table
CREATE TABLE IF NOT EXISTS post_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_post_images_post_id ON post_images(post_id);

-- Enable Row Level Security
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_images ENABLE ROW LEVEL SECURITY;

-- RLS Policies for posts

-- Anyone can view public posts
CREATE POLICY "Anyone can view public posts"
  ON posts FOR SELECT
  USING (privacy = 'public');

-- Users can view their friends' posts with friends privacy
CREATE POLICY "Users can view friends' posts"
  ON posts FOR SELECT
  USING (
    privacy = 'friends' AND (
      -- Check if they are friends
      EXISTS (
        SELECT 1 FROM friendships
        WHERE (user_id = auth.uid() AND friend_id = posts.user_id)
           OR (friend_id = auth.uid() AND user_id = posts.user_id)
      )
      -- Or if it's the post owner
      OR posts.user_id = auth.uid()
    )
  );

-- Users can view their own private posts
CREATE POLICY "Users can view their own posts"
  ON posts FOR SELECT
  USING (user_id = auth.uid());

-- Users can insert their own posts
CREATE POLICY "Users can create their own posts"
  ON posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own posts
CREATE POLICY "Users can update their own posts"
  ON posts FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own posts
CREATE POLICY "Users can delete their own posts"
  ON posts FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for post_images

-- Anyone can view images of posts they can see
CREATE POLICY "Anyone can view post images"
  ON post_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = post_images.post_id
    )
  );

-- Users can insert images for their own posts
CREATE POLICY "Users can add images to their posts"
  ON post_images FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = post_images.post_id
      AND posts.user_id = auth.uid()
    )
  );

-- Users can delete images from their own posts
CREATE POLICY "Users can delete images from their posts"
  ON post_images FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = post_images.post_id
      AND posts.user_id = auth.uid()
    )
  );

-- Create updated_at trigger for posts
CREATE TRIGGER handle_posts_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Function to get feed posts (public and friends' posts)
CREATE OR REPLACE FUNCTION get_feed_posts(
  requesting_user_id UUID,
  post_limit INT DEFAULT 20,
  post_offset INT DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  content TEXT,
  privacy TEXT,
  location_name TEXT,
  latitude DECIMAL,
  longitude DECIMAL,
  created_at TIMESTAMPTZ,
  username TEXT,
  avatar_url TEXT,
  image_urls TEXT[]
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.user_id,
    p.content,
    p.privacy,
    p.location_name,
    p.latitude,
    p.longitude,
    p.created_at,
    prof.username,
    prof.avatar_url,
    COALESCE(
      ARRAY(
        SELECT pi.image_url
        FROM post_images pi
        WHERE pi.post_id = p.id
        ORDER BY pi.display_order
      ),
      ARRAY[]::TEXT[]
    ) as image_urls
  FROM posts p
  INNER JOIN profiles prof ON prof.id = p.user_id
  WHERE 
    -- Public posts
    p.privacy = 'public'
    -- OR friends' posts
    OR (
      p.privacy = 'friends' AND (
        EXISTS (
          SELECT 1 FROM friendships f
          WHERE (f.user_id = requesting_user_id AND f.friend_id = p.user_id)
             OR (f.friend_id = requesting_user_id AND f.user_id = p.user_id)
        )
        OR p.user_id = requesting_user_id
      )
    )
    -- OR user's own private posts
    OR (p.privacy = 'private' AND p.user_id = requesting_user_id)
  ORDER BY p.created_at DESC
  LIMIT post_limit
  OFFSET post_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user's own posts
CREATE OR REPLACE FUNCTION get_user_posts(
  target_user_id UUID,
  requesting_user_id UUID DEFAULT NULL,
  post_limit INT DEFAULT 20
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  content TEXT,
  privacy TEXT,
  location_name TEXT,
  latitude DECIMAL,
  longitude DECIMAL,
  created_at TIMESTAMPTZ,
  username TEXT,
  avatar_url TEXT,
  image_urls TEXT[]
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.user_id,
    p.content,
    p.privacy,
    p.location_name,
    p.latitude,
    p.longitude,
    p.created_at,
    prof.username,
    prof.avatar_url,
    COALESCE(
      ARRAY(
        SELECT pi.image_url
        FROM post_images pi
        WHERE pi.post_id = p.id
        ORDER BY pi.display_order
      ),
      ARRAY[]::TEXT[]
    ) as image_urls
  FROM posts p
  INNER JOIN profiles prof ON prof.id = p.user_id
  WHERE 
    p.user_id = target_user_id
    AND (
      -- Own posts (all)
      requesting_user_id = target_user_id
      -- Public posts
      OR p.privacy = 'public'
      -- Friends' posts
      OR (
        p.privacy = 'friends' AND
        EXISTS (
          SELECT 1 FROM friendships f
          WHERE (f.user_id = requesting_user_id AND f.friend_id = target_user_id)
             OR (f.friend_id = requesting_user_id AND f.user_id = target_user_id)
        )
      )
    )
  ORDER BY p.created_at DESC
  LIMIT post_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION get_feed_posts TO authenticated;
GRANT EXECUTE ON FUNCTION get_feed_posts TO anon;
GRANT EXECUTE ON FUNCTION get_user_posts TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_posts TO anon;

