-- Create storage buckets for avatars and photos

-- Create avatars bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
) ON CONFLICT (id) DO NOTHING;

-- Create photos bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'photos',
  'photos',
  true,
  10485760, -- 10MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
) ON CONFLICT (id) DO NOTHING;

-- Create trip-avatars bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'trip-avatars',
  'trip-avatars',
  true,
  10485760, -- 10MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
) ON CONFLICT (id) DO NOTHING;

-- RLS Policies for avatars bucket

-- Anyone can view avatars
CREATE POLICY "Anyone can view avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

-- Users can upload their own avatar
CREATE POLICY "Users can upload their own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Users can update their own avatar
CREATE POLICY "Users can update their own avatar"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  )
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Users can delete their own avatar
CREATE POLICY "Users can delete their own avatar"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- RLS Policies for photos bucket

-- Anyone can view photos
CREATE POLICY "Anyone can view photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'photos');

-- Users can upload their own photos
CREATE POLICY "Users can upload their own photos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'photos'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Users can update their own photos
CREATE POLICY "Users can update their own photos"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'photos'
    AND auth.uid()::text = (storage.foldername(name))[1]
  )
  WITH CHECK (
    bucket_id = 'photos'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Users can delete their own photos
CREATE POLICY "Users can delete their own photos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'photos'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- RLS Policies for trip-avatars bucket

-- Anyone can view trip avatars
CREATE POLICY "Anyone can view trip avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'trip-avatars');

-- Trip owners can upload trip avatars
CREATE POLICY "Trip owners can upload trip avatars"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'trip-avatars'
    AND EXISTS (
      SELECT 1 FROM user_trips
      WHERE user_trips.id::text = (storage.foldername(name))[1]
      AND user_trips.user_id = auth.uid()
    )
  );

-- Trip owners can update trip avatars
CREATE POLICY "Trip owners can update trip avatars"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'trip-avatars'
    AND EXISTS (
      SELECT 1 FROM user_trips
      WHERE user_trips.id::text = (storage.foldername(name))[1]
      AND user_trips.user_id = auth.uid()
    )
  )
  WITH CHECK (
    bucket_id = 'trip-avatars'
    AND EXISTS (
      SELECT 1 FROM user_trips
      WHERE user_trips.id::text = (storage.foldername(name))[1]
      AND user_trips.user_id = auth.uid()
    )
  );

-- Trip owners can delete trip avatars
CREATE POLICY "Trip owners can delete trip avatars"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'trip-avatars'
    AND EXISTS (
      SELECT 1 FROM user_trips
      WHERE user_trips.id::text = (storage.foldername(name))[1]
      AND user_trips.user_id = auth.uid()
    )
  );


