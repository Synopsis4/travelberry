# Friends System - Quick Setup Guide

## 🚀 Getting Started

### Step 1: Run Database Migration

Apply the friendships schema to your Supabase database:

```bash
# If using Supabase CLI
supabase db push

# Or run manually in Supabase SQL Editor:
# Copy contents from supabase/migrations/002_friendships.sql
```

### Step 2: Verify Database Setup

In Supabase SQL Editor, run:

```sql
-- Check tables created
SELECT * FROM friendships LIMIT 1;
SELECT * FROM user_friends LIMIT 1;

-- Test search function
SELECT * FROM search_users('test', 5);

-- Test friendship status function
SELECT get_friendship_status(auth.uid(), auth.uid());
```

### Step 3: Test the Application

1. **Start Development Server**

   ```bash
   npm run dev
   ```

2. **Navigate to Friends Page**

   - Go to `http://localhost:3000/feed`
   - Click "Friends" in bottom navigation (mobile) or sidebar (desktop)

3. **Test User Search**

   - Click "Find Friends" tab
   - Search by username or email
   - Click "Add Friend" on a user

4. **Test Friend Requests**

   - Have another user send you a request
   - Click "Requests" tab
   - See incoming request with badge
   - Click "Accept" or "Decline"

5. **Test Friends List**
   - Click "My Friends" tab
   - See accepted friends
   - Click "Remove" to test unfriend

## 📱 Features at a Glance

### User Search

- Search by **username** or **email**
- See **friendship status** (None, Request Sent, Friends)
- **One-click** friend requests

### Friend Requests

- **Incoming** - Requests you received
  - Accept/Decline buttons
  - Real-time badge count
- **Sent** - Requests you sent
  - Cancel button
  - Pending status

### Friends List

- View all **accepted friends**
- **Message** friends (placeholder)
- **Remove** friends (with confirmation)
- **Real-time updates**

## 🔐 Security Features

✅ **Row Level Security (RLS)** enabled
✅ **No self-friendship** constraint
✅ **Unique friendship pairs** (no duplicates)
✅ **Authenticated users only**
✅ **Validated API inputs**

## 🎯 API Endpoints

| Endpoint                        | Method | Purpose                |
| ------------------------------- | ------ | ---------------------- |
| `/api/friends/search?q={query}` | GET    | Search users           |
| `/api/friends/request`          | POST   | Send friend request    |
| `/api/friends/respond`          | POST   | Accept/decline request |
| `/api/friends/remove`           | DELETE | Remove friend/request  |

## 📊 Database Schema

### `friendships` Table

```
id          UUID (PK)
user_id     UUID (sender)
friend_id   UUID (recipient)
status      TEXT (pending, accepted, declined, blocked)
created_at  TIMESTAMPTZ
updated_at  TIMESTAMPTZ
```

### Indexes (Optimized for Speed)

- `user_id` - Fast sender lookups
- `friend_id` - Fast recipient lookups
- `status` - Filter by status
- `(user_id, status)` - Combined queries

### Functions

- `search_users(term, limit)` - Search by username/email
- `get_friendship_status(user1, user2)` - Get status between users

### View

- `user_friends` - Easy friend list access

## 🧪 Testing Checklist

**Search:**

- [ ] Search by username works
- [ ] Search by email works
- [ ] Results show friendship status
- [ ] "Add Friend" button works

**Requests:**

- [ ] Send request appears in recipient's incoming
- [ ] Send request appears in sender's sent
- [ ] Accept adds to both friends lists
- [ ] Decline removes request
- [ ] Cancel removes request
- [ ] Badge count updates in real-time

**Friends:**

- [ ] All friends display
- [ ] Remove works with confirmation
- [ ] Real-time updates when friend added/removed
- [ ] Profile links work

**Real-time:**

- [ ] New request shows badge immediately
- [ ] Accept updates both users' lists
- [ ] Remove updates both users' lists
- [ ] Multiple browser tabs stay synced

## 🎨 UI Components

### Main Page

`app/(main)/friends/page.tsx`

- 3 tabs: My Friends, Requests, Find Friends
- Real-time badge on Requests tab
- Responsive design

### Components

- `components/friends/UserSearch.tsx` - Search interface
- `components/friends/FriendRequests.tsx` - Incoming/outgoing requests
- `components/friends/FriendsList.tsx` - Friends list with actions

## 🔧 Troubleshooting

### Search returns no results

1. Check user has profile in `profiles` table
2. Verify function permissions: `GRANT EXECUTE ON FUNCTION search_users TO authenticated`
3. Check RLS policies are enabled

### Real-time not working

1. Check Supabase Realtime enabled in dashboard
2. Verify channel subscription in browser console
3. Check network tab for WebSocket connection

### Can't send request

1. User must be logged in
2. Can't send to self
3. Check if friendship already exists
4. Verify RLS policies

### Request not appearing

1. Check recipient's user ID is correct
2. Verify status is 'pending'
3. Check RLS allows viewing
4. Refresh data or wait for real-time update

## 📖 Full Documentation

See `FRIENDS_API.md` for:

- Complete API reference
- Database schema details
- RLS policies
- Security considerations
- Performance optimizations
- Future enhancements

## 🎉 You're All Set!

Your friends system is ready to use! Users can now:
✅ Search for friends by username or email
✅ Send and receive friend requests
✅ Accept or decline requests
✅ View their friends list
✅ Remove friends
✅ Get real-time updates

---

**Need help?** Check the troubleshooting section or `FRIENDS_API.md` for detailed documentation.





