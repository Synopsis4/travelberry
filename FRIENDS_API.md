# Friends API Documentation

## Overview

Complete friends management system with user search, friend requests, and real-time updates.

## Features

### ✅ Core Functionality

1. **User Search**

   - Search by username or email
   - Fuzzy matching with prioritized results
   - Real-time friendship status display

2. **Friend Requests**

   - Send friend requests
   - View incoming requests
   - View outgoing (sent) requests
   - Accept/decline requests
   - Cancel pending requests

3. **Friends Management**

   - View all friends list
   - Remove friends
   - Real-time updates on changes

4. **Real-time Updates**
   - Live friendship status changes
   - Automatic request count updates
   - WebSocket-based notifications

## Database Schema

### `friendships` Table

```sql
CREATE TABLE friendships (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL (sender),
  friend_id UUID NOT NULL (recipient),
  status TEXT ('pending', 'accepted', 'declined', 'blocked'),
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
);
```

**Constraints:**

- Unique friendship pairs (no duplicates)
- No self-friendship allowed
- Foreign keys to auth.users with CASCADE delete

**Indexes:**

- `user_id` - Fast sender lookups
- `friend_id` - Fast recipient lookups
- `status` - Filter by status
- `(user_id, status)` - Combined queries

### Database Functions

#### `search_users(search_term, limit_count)`

Searches users by username or email with intelligent ranking.

**Parameters:**

- `search_term` (TEXT) - Search query
- `limit_count` (INT) - Max results (default: 10)

**Returns:**

```sql
TABLE (
  id UUID,
  username TEXT,
  region TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ
)
```

**Ranking Priority:**

1. Exact username match
2. Username starts with query
3. Email starts with query
4. Contains query

#### `get_friendship_status(user1_id, user2_id)`

Gets friendship status between two users.

**Returns:**

- `none` - No friendship exists
- `pending_sent` - User1 sent request to User2
- `pending_received` - User1 received request from User2
- `accepted_sent` - Friends (User1 initiated)
- `accepted_received` - Friends (User2 initiated)
- `declined_sent` - Request declined
- `blocked_sent` - Blocked

### `user_friends` View

Materialized view for easy friend access.

```sql
CREATE VIEW user_friends AS
SELECT
  friendship_id,
  user_id,
  friend_id,
  friend_username,
  friend_avatar_url,
  friend_region,
  status,
  created_at
FROM friendships + profiles
WHERE status = 'accepted';
```

## API Routes

### 1. Search Users

**Endpoint:** `GET /api/friends/search?q={query}`

**Query Parameters:**

- `q` (required) - Search query (min 2 chars)

**Response:**

```json
{
  "users": [
    {
      "id": "uuid",
      "username": "john_doe",
      "region": "New York",
      "avatar_url": "url",
      "created_at": "2024-01-01T00:00:00Z",
      "friendshipStatus": "none|pending_sent|accepted_sent|..."
    }
  ]
}
```

**Errors:**

- `400` - Query too short (< 2 chars)
- `401` - Unauthorized
- `500` - Server error

### 2. Send Friend Request

**Endpoint:** `POST /api/friends/request`

**Body:**

```json
{
  "friendId": "uuid"
}
```

**Response:**

```json
{
  "friendship": {
    "id": "uuid",
    "user_id": "uuid",
    "friend_id": "uuid",
    "status": "pending",
    "created_at": "timestamp"
  }
}
```

**Errors:**

- `400` - Missing friendId or friendship exists
- `401` - Unauthorized
- `500` - Server error

### 3. Respond to Request

**Endpoint:** `POST /api/friends/respond`

**Body:**

```json
{
  "friendshipId": "uuid",
  "action": "accept|decline"
}
```

**Response:**

```json
{
  "friendship": {
    "id": "uuid",
    "status": "accepted|declined",
    "updated_at": "timestamp"
  }
}
```

**Errors:**

- `400` - Missing params or invalid action
- `401` - Unauthorized
- `403` - Not the recipient
- `404` - Friendship not found
- `500` - Server error

### 4. Remove Friend

**Endpoint:** `DELETE /api/friends/remove`

**Body:**

```json
{
  "friendshipId": "uuid"
}
```

**Response:**

```json
{
  "success": true
}
```

**Errors:**

- `400` - Missing friendshipId
- `401` - Unauthorized
- `500` - Server error

## UI Components

### Friends Page (`app/(main)/friends/page.tsx`)

Main friends page with 3 tabs:

1. **My Friends** - List of all accepted friends
2. **Requests** - Incoming/outgoing friend requests (with badge count)
3. **Find Friends** - Search for new friends

**Features:**

- Real-time request count badge
- Tab-based navigation
- Responsive design

### User Search (`components/friends/UserSearch.tsx`)

Search interface for finding users.

**Features:**

- Live search (Enter key or button)
- Friendship status display
- One-click friend requests
- Status badges (Request Sent, Pending, Friends)

**States:**

- `none` → "Add Friend" button
- `pending_sent` → "Request Sent" badge
- `pending_received` → "Pending" badge
- `accepted` → "Friends" badge

### Friend Requests (`components/friends/FriendRequests.tsx`)

Manage incoming and outgoing requests.

**Tabs:**

1. **Incoming** - Requests you received
   - Accept/Decline buttons
   - Badge showing count
2. **Sent** - Requests you sent
   - Cancel button

**Features:**

- Real-time updates
- Callback on accept/decline
- Empty states with icons

### Friends List (`components/friends/FriendsList.tsx`)

Display all accepted friends.

**Features:**

- Clickable profiles (links to `/profile/{id}`)
- Message button (placeholder)
- Remove friend with confirmation modal
- Real-time updates
- Empty state

## Row Level Security (RLS)

### Policies

**SELECT:**

```sql
Users can view friendships where they are user_id OR friend_id
```

**INSERT:**

```sql
Users can create friendships where they are user_id (sender)
```

**UPDATE:**

```sql
Users can update friendships where they are involved
```

**DELETE:**

```sql
Users can delete friendships where they are involved
```

## Real-time Subscriptions

### Friends Page

```typescript
supabase
  .channel("friendship-changes")
  .on(
    "postgres_changes",
    {
      event: "*",
      schema: "public",
      table: "friendships",
    },
    () => {
      loadRequestCount();
    }
  )
  .subscribe();
```

### Friends List

```typescript
supabase
  .channel("friends-changes")
  .on(
    "postgres_changes",
    {
      event: "*",
      schema: "public",
      table: "friendships",
    },
    () => {
      loadFriends();
    }
  )
  .subscribe();
```

**Updates on:**

- New friend request
- Accepted request
- Declined request
- Removed friend

## User Flow

### Adding a Friend

```
1. Click "Find Friends" tab
2. Search by username/email
3. Click "Add Friend" button
4. Status changes to "Request Sent"
5. Recipient sees incoming request
6. Recipient accepts/declines
7. Both see in friends list (if accepted)
```

### Receiving a Request

```
1. See badge on "Requests" tab
2. Click "Requests" → "Incoming"
3. See request with Accept/Decline buttons
4. Click "Accept"
5. Friend appears in "My Friends"
6. Sender sees friend in their list
```

### Removing a Friend

```
1. Go to "My Friends" tab
2. Click "Remove" button
3. Confirm in modal
4. Friend removed for both users
5. Real-time update
```

## Performance Optimizations

### Database

1. **Indexes** on frequently queried columns
2. **View** for easy friend access
3. **Functions** for complex queries
4. **RLS** for security at DB level

### Frontend

1. **Debounced search** (Enter key only)
2. **Optimistic updates** in UI
3. **WebSocket subscriptions** (no polling)
4. **Conditional rendering** based on state

## Testing Checklist

### Search

- [ ] Search by username works
- [ ] Search by email works
- [ ] Results prioritize exact matches
- [ ] No results shows empty state
- [ ] < 2 chars shows error

### Requests

- [ ] Send request works
- [ ] Recipient sees in incoming
- [ ] Sender sees in sent
- [ ] Accept adds to friends
- [ ] Decline removes request
- [ ] Cancel removes request
- [ ] Badge count updates

### Friends

- [ ] List shows all friends
- [ ] Remove works with confirmation
- [ ] Message button displays
- [ ] Click username goes to profile
- [ ] Real-time updates work

### Real-time

- [ ] New request updates badge
- [ ] Accept updates both users
- [ ] Remove updates both users
- [ ] Multiple tabs stay synced

## Migration Instructions

### 1. Run Migration

```bash
# Apply the migration to your Supabase database
supabase db push

# Or manually run:
psql $DATABASE_URL < supabase/migrations/002_friendships.sql
```

### 2. Verify Tables

```sql
-- Check table exists
SELECT * FROM friendships LIMIT 1;

-- Check view exists
SELECT * FROM user_friends LIMIT 1;

-- Check functions exist
SELECT search_users('test', 10);
SELECT get_friendship_status('uuid1', 'uuid2');
```

### 3. Test RLS

```sql
-- Should only return your friendships
SELECT * FROM friendships;

-- Should work
INSERT INTO friendships (user_id, friend_id, status)
VALUES (auth.uid(), 'other-uuid', 'pending');
```

## Security Considerations

1. **RLS Enabled** - All queries filtered by user
2. **No Self-Friendship** - Database constraint
3. **Unique Pairs** - No duplicate requests
4. **API Validation** - All inputs validated
5. **Auth Required** - All endpoints check auth

## Future Enhancements

### Possible Features

- [ ] Block users
- [ ] Friend suggestions (mutual friends)
- [ ] Friend categories/groups
- [ ] Recently added sorting
- [ ] Online status indicators
- [ ] Friend request notifications (push)
- [ ] Bulk actions (remove multiple)
- [ ] Import contacts
- [ ] Friend anniversaries

### Performance

- [ ] Pagination for large friend lists
- [ ] Virtual scrolling
- [ ] Cached search results
- [ ] Background sync

## Troubleshooting

### No search results

**Check:**

1. User profile exists in `profiles` table
2. Username/email spelling
3. RLS policies applied
4. Function permissions granted

### Request not appearing

**Check:**

1. Real-time subscription active
2. RLS allows viewing
3. Friendship not already exists
4. Both users have profiles

### Can't accept request

**Check:**

1. User is recipient (friend_id)
2. Status is 'pending'
3. Friendship ID is correct
4. RLS policies allow update

## File Structure

```
/Volumes/Fresno/Apps/travelBerry1/
├── app/
│   ├── api/
│   │   └── friends/
│   │       ├── search/route.ts
│   │       ├── request/route.ts
│   │       ├── respond/route.ts
│   │       └── remove/route.ts
│   └── (main)/
│       └── friends/
│           └── page.tsx
├── components/
│   └── friends/
│       ├── UserSearch.tsx
│       ├── FriendRequests.tsx
│       └── FriendsList.tsx
└── supabase/
    └── migrations/
        └── 002_friendships.sql
```

## Support

For issues or questions, check:

1. This documentation
2. Supabase logs (Dashboard → Logs)
3. Browser console for errors
4. Network tab for failed requests

---

**Complete friends system ready to use!** 🎉





