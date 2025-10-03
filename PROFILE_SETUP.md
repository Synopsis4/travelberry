# Profile System - Quick Setup Guide

## 🚀 Getting Started

### Step 1: Run Database Migrations

Apply the profile system schema to your Supabase database:

```bash
# If using Supabase CLI
supabase db push

# Or run manually in Supabase SQL Editor:
# 1. Copy contents from supabase/migrations/003_profile_extensions.sql
# 2. Copy contents from supabase/migrations/004_storage_buckets.sql
# 3. Execute both in order
```

### Step 2: Verify Database Setup

In Supabase SQL Editor, run:

```sql
-- Check tables created
SELECT * FROM user_interests LIMIT 1;
SELECT * FROM user_photos LIMIT 1;
SELECT * FROM user_trips LIMIT 1;

-- Check storage buckets
SELECT * FROM storage.buckets WHERE name IN ('avatars', 'photos');

-- Verify RLS policies
SELECT tablename, policyname FROM pg_policies
WHERE tablename IN ('user_interests', 'user_photos', 'user_trips');
```

### Step 3: Enable Supabase Storage

In Supabase Dashboard:

1. Go to **Storage** section
2. Verify `avatars` bucket exists (public, 5MB limit)
3. Verify `photos` bucket exists (public, 10MB limit)
4. Check RLS policies are active

### Step 4: Test the Application

1. **Start Development Server**

   ```bash
   npm run dev
   ```

2. **Create/Login to Account**

   - Go to `http://localhost:3000`
   - Sign up or login

3. **Visit Your Profile**

   - Note your user ID from the URL or database
   - Navigate to `http://localhost:3000/profile/[your-user-id]`
   - You should see your profile page

4. **Test Avatar Upload**

   - Click "Change Avatar" button
   - Select an image file (< 5MB)
   - Avatar should update immediately

5. **Test Profile Editing**

   - Click "Edit" button
   - Fill in some fields
   - Add interests
   - Click "Save Changes"
   - Verify data updates

6. **Test Photo Upload**

   - Scroll to "Photos" section
   - Click "Add Photo" button
   - Upload an image (< 10MB)
   - Photo appears in gallery
   - Click photo to view full-screen
   - Delete photo

7. **Test Trips**
   - Scroll to "My trips" section
   - Click "Add new trip +"
   - Enter city name (e.g., "Berlin")
   - Trip appears with initials
   - Hover and delete trip

## 📊 Profile URL Structure

### Access Profile by User ID

```
/profile/550e8400-e29b-41d4-a716-446655440000
```

### Get Current User's ID

```typescript
const supabase = createClient();
const {
  data: { user },
} = await supabase.auth.getUser();
console.log("My profile:", `/profile/${user.id}`);
```

### Navigate to Profile

```typescript
import { useRouter } from "next/navigation";

const router = useRouter();
router.push(`/profile/${userId}`);
```

### Link to Profile

```tsx
import Link from "next/link";

<Link href={`/profile/${userId}`}>View Profile</Link>;
```

## 🎨 Customization

### Modify Avatar Size Limit

In `app/api/profile/avatar/route.ts`:

```typescript
// Change from 5MB to 10MB
if (file.size > 10 * 1024 * 1024) {
  return NextResponse.json(...);
}
```

And update migration `004_storage_buckets.sql`:

```sql
file_size_limit = 10485760 -- 10MB
```

### Add More Interests

In `components/profile/EditProfileModal.tsx`:

```typescript
// Add predefined interests dropdown
const suggestedInterests = [
  "Travel",
  "Photography",
  "Music",
  "Art",
  "Cooking",
  "Sports",
  "Reading",
  "Gaming",
  "Fitness",
  "Technology",
];
```

### Change Photo Grid Layout

In `components/profile/PhotoGallery.tsx`:

```typescript
// Change from 2x2 to 3x3
const displayPhotos = photos.slice(0, 9);

// Update grid
<div className="grid grid-cols-3 gap-3">
```

## 🔗 Integration with Other Features

### Link from Friends List

In `components/friends/FriendsList.tsx`:

```typescript
<Link href={`/profile/${friend.friend_id}`}>
  <div className="flex items-center space-x-3">{/* Avatar and name */}</div>
</Link>
```

### Add Profile Link to Sidebar

In `components/layout/Sidebar.tsx`:

```typescript
const {
  data: { user },
} = await supabase.auth.getUser();

<Link href={`/profile/${user?.id}`}>
  <button>My Profile</button>
</Link>;
```

### Add to Bottom Navigation

In `components/layout/BottomNav.tsx`:

```typescript
{
  name: "Profile",
  href: `/profile/${user?.id}`,
  icon: UserIcon,
}
```

## 🐛 Common Issues

### Issue: Storage buckets not created

**Solution:**

```sql
-- Run in Supabase SQL Editor
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('photos', 'photos', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
ON CONFLICT (id) DO NOTHING;
```

### Issue: RLS blocking file uploads

**Solution:**
Check storage policies in Supabase Dashboard:

1. Go to Storage → Policies
2. Verify policies for `avatars` and `photos` buckets
3. Re-run `004_storage_buckets.sql` if needed

### Issue: Profile not found (404)

**Solution:**

1. Check userId is valid UUID
2. Verify user exists in `profiles` table:
   ```sql
   SELECT * FROM profiles WHERE id = '[user-id]';
   ```
3. Ensure trigger creates profile on signup

### Issue: Age not displaying

**Solution:**
Check `date_of_birth` is set in profiles table:

```sql
UPDATE profiles
SET date_of_birth = '1995-01-15'
WHERE id = '[user-id]';
```

### Issue: Photos not loading

**Solution:**

1. Check browser console for CORS errors
2. Verify storage bucket is public
3. Test direct URL access to image
4. Check RLS policies allow SELECT

## 📚 Example Data

### Sample Profile Update

```json
{
  "bio": "Travel enthusiast | Software Engineer | Coffee lover ☕",
  "hometown": "Saint Petersburg, Russia",
  "work_as": "Senior Software Engineer",
  "education": "Bachelor of Computer Science, MIT",
  "languages": "English, Russian, Spanish",
  "relationship_status": "Single",
  "family_plans": "Want kids",
  "smoke": "Never",
  "drink": "Sometimes"
}
```

### Sample Interests

```json
["Travel", "Photography", "Coding", "Hiking", "Coffee", "Reading"]
```

### Sample Trip

```json
{
  "location": "Tokyo",
  "country": "Japan",
  "visitDate": "2024-03-15",
  "isFavorite": true,
  "notes": "Amazing city with incredible food!"
}
```

## 🎯 Quick Test Script

Run this in browser console on profile page:

```javascript
// Get current user
const supabase = createClient();
const {
  data: { user },
} = await supabase.auth.getUser();

// Navigate to your profile
window.location.href = `/profile/${user.id}`;

// Or fetch profile data
const response = await fetch(`/api/profile/${user.id}`);
const data = await response.json();
console.log("Profile:", data);
```

## ✅ Verification Checklist

### Database

- [x] `user_interests` table exists
- [x] `user_photos` table exists
- [x] `user_trips` table exists
- [x] Profile columns extended (bio, hometown, etc.)
- [x] RLS policies enabled on all tables
- [x] Storage buckets created (avatars, photos)
- [x] Storage RLS policies enabled

### API Routes

- [x] `GET /api/profile/[userId]` works
- [x] `PATCH /api/profile/[userId]` works
- [x] `POST /api/profile/avatar` works
- [x] `DELETE /api/profile/avatar` works
- [x] `POST /api/profile/photos` works
- [x] `DELETE /api/profile/photos` works
- [x] `POST /api/profile/trips` works
- [x] `DELETE /api/profile/trips` works

### UI Components

- [x] Profile page renders at `/profile/[userId]`
- [x] Avatar displays (or fallback initials)
- [x] Edit button visible (owner only)
- [x] Photo gallery works
- [x] About section displays all fields
- [x] Trips section displays trips
- [x] Edit modal opens and saves

### Features

- [x] Avatar upload works
- [x] Photo upload works
- [x] Profile edit works
- [x] Interests management works
- [x] Trip add/delete works
- [x] Age calculation works
- [x] Public viewing works
- [x] Owner controls work

## 🎉 Next Steps

After setup is complete:

1. **Test with Multiple Users**

   - Create 2-3 test accounts
   - Visit each other's profiles
   - Verify non-owners can't edit

2. **Add Profile Links**

   - Add to navigation menus
   - Link from friend lists
   - Link from posts/comments

3. **Customize Design**

   - Adjust colors to match brand
   - Modify layout as needed
   - Add custom sections

4. **Monitor Performance**
   - Check API response times
   - Monitor storage usage
   - Track upload success rates

## 📖 Full Documentation

See `PROFILE_SYSTEM.md` for:

- Complete API reference
- Database schema details
- Component documentation
- Security considerations
- Troubleshooting guide

---

**Profile system is ready! Start testing and customizing!** 🚀





