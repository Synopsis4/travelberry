# User Profile System Documentation

## 🎯 Overview

Complete user profile system with avatar management, photo gallery, personal information editing, and trip tracking. Based on modern social media design patterns with full ownership controls.

## ✨ Features

### 1. **Profile Pages**

- Unique URL for each user: `/profile/[userId]`
- Public viewing for all users
- Edit controls visible only to profile owner
- Responsive design (mobile & desktop)

### 2. **Avatar Management**

- Upload custom avatar (JPEG, PNG, WebP, GIF)
- Change avatar anytime
- Maximum 5MB file size
- Automatic old avatar deletion
- Fallback to username initials

### 3. **Photo Gallery**

- Upload multiple photos (up to 10MB each)
- Display first 4 photos with "Show all" option
- Full-screen photo viewer
- Delete photos (owner only)
- Automatic storage management

### 4. **Personal Information**

- Bio and interests
- Location (city/region + hometown)
- Work and education
- Languages
- Relationship status
- Family plans
- Lifestyle (smoke/drink)

### 5. **Travel History**

- Add visited cities/countries
- Visual trip badges
- Favorite trip markers
- Delete trips

### 6. **Security & Privacy**

- Row Level Security (RLS) enabled
- Only owner can edit their profile
- Everyone can view public profiles
- Secure file uploads with validation

## 📊 Database Schema

### Extended `profiles` Table

```sql
profiles
├── id (UUID, PK)
├── username (TEXT)
├── region (TEXT)
├── date_of_birth (DATE)
├── gender (TEXT)
├── avatar_url (TEXT) -- NEW
├── bio (TEXT) -- NEW
├── hometown (TEXT) -- NEW
├── work_as (TEXT) -- NEW
├── education (TEXT) -- NEW
├── languages (TEXT) -- NEW
├── relationship_status (TEXT) -- NEW
├── family_plans (TEXT) -- NEW
├── smoke (TEXT) -- NEW
└── drink (TEXT) -- NEW
```

### `user_interests` Table

```sql
user_interests
├── id (UUID, PK)
├── user_id (UUID, FK → auth.users)
├── interest (TEXT)
└── created_at (TIMESTAMPTZ)

UNIQUE(user_id, interest)
```

### `user_photos` Table

```sql
user_photos
├── id (UUID, PK)
├── user_id (UUID, FK → auth.users)
├── storage_path (TEXT) -- Public URL
├── caption (TEXT, nullable)
├── display_order (INT)
├── created_at (TIMESTAMPTZ)
└── updated_at (TIMESTAMPTZ)
```

### `user_trips` Table

```sql
user_trips
├── id (UUID, PK)
├── user_id (UUID, FK → auth.users)
├── location (TEXT) -- City name
├── country (TEXT, nullable)
├── visit_date (DATE, nullable)
├── is_favorite (BOOLEAN)
├── notes (TEXT, nullable)
├── created_at (TIMESTAMPTZ)
└── updated_at (TIMESTAMPTZ)
```

## 🗄️ Storage Buckets

### `avatars` Bucket

- **Public:** Yes
- **Size Limit:** 5MB
- **Allowed Types:** image/jpeg, image/png, image/webp, image/gif
- **Path Structure:** `{userId}/{filename}`

### `photos` Bucket

- **Public:** Yes
- **Size Limit:** 10MB
- **Allowed Types:** image/jpeg, image/png, image/webp, image/gif
- **Path Structure:** `{userId}/{filename}`

## 🔌 API Routes

### 1. Get Profile

**Endpoint:** `GET /api/profile/[userId]`

**Response:**

```json
{
  "profile": {
    "id": "uuid",
    "username": "johndoe",
    "region": "New York",
    "bio": "Travel enthusiast",
    "avatar_url": "https://...",
    ...
  },
  "interests": ["Fashion", "Travelling", "Music"],
  "photos": [
    {
      "id": "uuid",
      "storage_path": "https://...",
      "caption": "Beautiful sunset",
      "display_order": 1
    }
  ],
  "trips": [
    {
      "id": "uuid",
      "location": "Berlin",
      "country": "Germany",
      "is_favorite": true
    }
  ]
}
```

### 2. Update Profile

**Endpoint:** `PATCH /api/profile/[userId]`

**Authentication:** Required (must be profile owner)

**Body:**

```json
{
  "bio": "New bio text",
  "hometown": "Saint Petersburg, Russia",
  "work_as": "Software Engineer",
  "education": "Bachelor of Computer Science",
  "languages": "English, Russian",
  "relationship_status": "Single",
  "family_plans": "No kids",
  "smoke": "Never",
  "drink": "Sometimes",
  "interests": ["Travel", "Photography", "Coding"]
}
```

**Response:**

```json
{
  "profile": { ...updated profile }
}
```

### 3. Upload Avatar

**Endpoint:** `POST /api/profile/avatar`

**Authentication:** Required

**Body:** FormData with `file` field

**Response:**

```json
{
  "avatar_url": "https://...supabase.co/storage/v1/object/public/avatars/..."
}
```

**Errors:**

- `400` - No file / Invalid type / File too large
- `401` - Unauthorized
- `500` - Upload failed

### 4. Delete Avatar

**Endpoint:** `DELETE /api/profile/avatar`

**Authentication:** Required

**Response:**

```json
{
  "success": true
}
```

### 5. Upload Photo

**Endpoint:** `POST /api/profile/photos`

**Authentication:** Required

**Body:** FormData

- `file` (required)
- `caption` (optional)

**Response:**

```json
{
  "photo": {
    "id": "uuid",
    "storage_path": "https://...",
    "caption": "Amazing view",
    "display_order": 2
  }
}
```

### 6. Delete Photo

**Endpoint:** `DELETE /api/profile/photos`

**Authentication:** Required

**Body:**

```json
{
  "photoId": "uuid"
}
```

**Response:**

```json
{
  "success": true
}
```

### 7. Add Trip

**Endpoint:** `POST /api/profile/trips`

**Authentication:** Required

**Body:**

```json
{
  "location": "Berlin",
  "country": "Germany",
  "visitDate": "2024-06-15",
  "isFavorite": true,
  "notes": "Amazing city!"
}
```

**Response:**

```json
{
  "trip": { ...trip data }
}
```

### 8. Delete Trip

**Endpoint:** `DELETE /api/profile/trips`

**Authentication:** Required

**Body:**

```json
{
  "tripId": "uuid"
}
```

## 🎨 UI Components

### ProfileHeader (`components/profile/ProfileHeader.tsx`)

**Features:**

- Large avatar display
- Username with age (calculated from DOB)
- Location with icon
- Verified badge
- Bio text
- Interest tags
- "Change Avatar" button (owner only)
- "Edit" button (owner only)

**Props:**

```typescript
{
  profile: ProfileData;
  interests: string[];
  isOwner: boolean;
  onEdit: () => void;
  onAvatarUpdate: () => void;
}
```

### PhotoGallery (`components/profile/PhotoGallery.tsx`)

**Features:**

- Grid display (2x2 for first 4 photos)
- "Show all" button
- "Add Photo" button (owner only)
- Full-screen photo modal
- Delete photo in modal (owner only)

**Props:**

```typescript
{
  photos: Photo[];
  isOwner: boolean;
  userId: string;
  onUpdate: () => void;
}
```

### AboutSection (`components/profile/AboutSection.tsx`)

**Features:**

- Two-column layout
- All personal information fields
- "Not specified" for empty fields
- "Edit" button (owner only)

**Props:**

```typescript
{
  profile: ProfileData;
  isOwner: boolean;
  onEdit: () => void;
}
```

### TripsSection (`components/profile/TripsSection.tsx`)

**Features:**

- Grid of circular trip badges
- City initials on badges
- Green badges for favorites
- "Add new trip" button (owner only)
- Delete trip on hover (owner only)
- Add trip modal

**Props:**

```typescript
{
  trips: Trip[];
  isOwner: boolean;
  onUpdate: () => void;
}
```

### EditProfileModal (`components/profile/EditProfileModal.tsx`)

**Features:**

- Full-screen modal
- All editable fields
- Interest tags management
- Dropdown selects for predefined options
- Save/Cancel buttons
- Scrollable content

**Props:**

```typescript
{
  profile: ProfileData;
  interests: string[];
  onClose: () => void;
  onUpdate: () => void;
}
```

## 🔒 Security

### Row Level Security Policies

**user_interests:**

```sql
-- Anyone can view
SELECT: true

-- Users manage own
INSERT/UPDATE/DELETE: auth.uid() = user_id
```

**user_photos:**

```sql
-- Anyone can view
SELECT: true

-- Users manage own
INSERT/UPDATE/DELETE: auth.uid() = user_id
```

**user_trips:**

```sql
-- Anyone can view
SELECT: true

-- Users manage own
INSERT/UPDATE/DELETE: auth.uid() = user_id
```

**Storage (avatars & photos):**

```sql
-- Anyone can view
SELECT: bucket_id IN ('avatars', 'photos')

-- Users manage own files
INSERT/UPDATE/DELETE:
  auth.uid()::text = (storage.foldername(name))[1]
```

### File Upload Validation

**Avatar:**

- Max size: 5MB
- Types: JPEG, PNG, WebP, GIF
- Server-side validation
- Auto-delete old avatar

**Photos:**

- Max size: 10MB
- Types: JPEG, PNG, WebP, GIF
- Server-side validation
- Manual delete only

## 🚀 Usage

### Visit Profile

```typescript
// Navigate to user profile
router.push(`/profile/${userId}`);
```

### Check Ownership

```typescript
const supabase = createClient();
const {
  data: { user },
} = await supabase.auth.getUser();
const isOwner = user?.id === profileUserId;
```

### Upload Avatar

```typescript
const handleAvatarUpload = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/profile/avatar", {
    method: "POST",
    body: formData,
  });

  if (response.ok) {
    const { avatar_url } = await response.json();
    // Update UI
  }
};
```

### Update Profile

```typescript
const handleProfileUpdate = async (data: ProfileData) => {
  const response = await fetch(`/api/profile/${userId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (response.ok) {
    // Profile updated
  }
};
```

## 📱 Responsive Design

### Mobile (< 1024px)

- Single column layout
- Full-width components
- Stacked sections
- Touch-optimized buttons

### Desktop (≥ 1024px)

- Two-column layout (1:2 ratio)
- Left: Header, Photos, About
- Right: Trips, Messages (future)

### Extra Large (≥ 1280px)

- Three-column layout
- Optimized spacing
- Maximum readability

## 🧪 Testing Checklist

### Profile Viewing

- [ ] Visit profile by userId
- [ ] See all profile information
- [ ] View avatar (or initials fallback)
- [ ] See interests as tags
- [ ] View photo gallery
- [ ] View trips section
- [ ] Calculate age correctly from DOB

### Owner Controls

- [ ] "Edit" button visible (owner only)
- [ ] "Change Avatar" button visible (owner only)
- [ ] "Add Photo" button visible (owner only)
- [ ] "Add new trip" button visible (owner only)
- [ ] Delete buttons on photos/trips (owner only)

### Avatar Management

- [ ] Upload new avatar
- [ ] Avatar appears immediately
- [ ] Old avatar deleted
- [ ] File size validation (5MB max)
- [ ] File type validation
- [ ] Error messages display

### Photo Gallery

- [ ] Upload photo
- [ ] Photo appears in gallery
- [ ] View photo in modal
- [ ] Delete photo works
- [ ] File size validation (10MB max)
- [ ] Storage cleanup on delete

### Profile Editing

- [ ] Edit modal opens
- [ ] All fields editable
- [ ] Add interests
- [ ] Remove interests
- [ ] Save updates database
- [ ] Cancel closes without saving

### Trips

- [ ] Add new trip
- [ ] Trip appears immediately
- [ ] Delete trip works
- [ ] City initials display correctly
- [ ] Favorite trips are green

### Security

- [ ] Non-owner cannot see edit buttons
- [ ] API rejects unauthorized edits
- [ ] RLS policies enforced
- [ ] File uploads require auth

## 🐛 Troubleshooting

### Profile not loading

**Check:**

1. Valid userId in URL
2. Profile exists in database
3. RLS policies allow SELECT
4. Network tab for API errors

### Avatar upload fails

**Check:**

1. File size < 5MB
2. Valid image type
3. User is authenticated
4. Storage bucket exists
5. RLS policies allow INSERT

### Photos not displaying

**Check:**

1. Storage bucket is public
2. Correct storage_path in database
3. Image URL is accessible
4. Browser console for errors

### Edit not saving

**Check:**

1. User owns the profile
2. API endpoint correct
3. Request body formatted correctly
4. Database constraints satisfied

## 📈 Future Enhancements

- [ ] Crop/resize avatar before upload
- [ ] Photo captions editing
- [ ] Photo reordering (drag & drop)
- [ ] Trip photos (link photos to trips)
- [ ] Profile completion percentage
- [ ] Privacy settings (public/private)
- [ ] Block users
- [ ] Report profiles
- [ ] Profile views counter
- [ ] Activity timeline

## 📄 File Structure

```
/Volumes/Fresno/Apps/travelBerry1/
├── app/
│   ├── api/
│   │   └── profile/
│   │       ├── [userId]/route.ts
│   │       ├── avatar/route.ts
│   │       ├── photos/route.ts
│   │       └── trips/route.ts
│   └── (main)/
│       └── profile/
│           └── [userId]/
│               └── page.tsx
├── components/
│   └── profile/
│       ├── ProfileHeader.tsx
│       ├── PhotoGallery.tsx
│       ├── AboutSection.tsx
│       ├── TripsSection.tsx
│       └── EditProfileModal.tsx
└── supabase/
    └── migrations/
        ├── 003_profile_extensions.sql
        └── 004_storage_buckets.sql
```

## 🎉 Summary

Complete user profile system with:

- ✅ Unique profile URLs
- ✅ Public viewing, owner editing
- ✅ Avatar upload/change/delete
- ✅ Photo gallery management
- ✅ Personal information editing
- ✅ Trip tracking
- ✅ Secure file storage
- ✅ Row Level Security
- ✅ Responsive design
- ✅ Real-time updates

**Ready for production!** 🚀





