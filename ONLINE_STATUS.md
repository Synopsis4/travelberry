# Online Status Feature

## Overview

Real-time user presence tracking with visual status indicators on all user avatars throughout the application.

## Features

### ✅ Visual Status Indicators

All user avatars now display a status circle:

- **🟢 Light Green (with glow)** - User is online (active within last 5 minutes)
- **🔵 Blue** - User is offline

### ✅ Components Updated

1. **FriendsList** - Shows online status for all friends
2. **UserSearch** - Displays status in search results
3. **FriendRequests** - Shows status for incoming/outgoing requests
4. **PostCard** - Author online status on posts
5. **Sidebar** - Current user's status
6. **Header** - Mobile menu user status

### ✅ Real-time Tracking

- Automatic presence updates every 2 minutes
- Status checks every 30 seconds
- User considered online if active within last 5 minutes

## Database Migration

### Run Migration

To enable online status tracking, run the migration:

```bash
# Using Supabase CLI
supabase db push

# Or apply migration manually
psql -d your_database -f supabase/migrations/005_user_presence.sql
```

### What it Does

1. Adds `last_seen` column to `profiles` table
2. Creates `update_user_last_seen()` function
3. Creates `is_user_online()` function to check status
4. Sets up necessary indexes for performance

## Implementation Details

### UserAvatar Component

Reusable avatar component with status indicator:

```tsx
<UserAvatar
  userId={user.id}
  username={user.username}
  avatarUrl={user.avatar_url}
  isOnline={onlineUsers.has(user.id)}
  size="md" // "sm" | "md" | "lg"
  showStatus={true} // Show/hide status circle
/>
```

### Presence Tracking Hook

```tsx
// Track current user's presence
usePresence();

// Check online status of multiple users
const onlineUsers = useOnlineStatus([userId1, userId2, ...]);
```

### How It Works

1. **PresenceTracker** component updates user's `last_seen` timestamp every 2 minutes
2. **useOnlineStatus** hook checks if users are online (last_seen < 5 minutes ago)
3. Status indicators update automatically every 30 seconds
4. Green glow effect for online users, solid blue for offline

## Styling

### Status Circle Colors

- **Online**: `bg-green-400` with `shadow-green-400/50` glow
- **Offline**: `bg-blue-400` solid

### Sizes

- **Small** (`sm`): 10px avatar, 3px status indicator
- **Medium** (`md`): 12px avatar, 3.5px status indicator
- **Large** (`lg`): 14px avatar, 4px status indicator

## Usage Examples

### Friend List with Status

```tsx
import { UserAvatar } from "@/components/ui/UserAvatar";
import { useOnlineStatus } from "@/utils/hooks/usePresence";

const friendIds = friends.map((f) => f.id);
const onlineUsers = useOnlineStatus(friendIds);

{
  friends.map((friend) => (
    <UserAvatar
      userId={friend.id}
      username={friend.username}
      avatarUrl={friend.avatar_url}
      isOnline={onlineUsers.has(friend.id)}
    />
  ));
}
```

### Current User (Always Online)

```tsx
<UserAvatar
  userId={currentUser.id}
  username={currentUser.username}
  avatarUrl={currentUser.avatar_url}
  isOnline={true} // Current user is always online
  size="lg"
/>
```

## Performance Considerations

1. **Batched Status Checks** - All user IDs checked in single hook call
2. **Indexed Queries** - `last_seen` column is indexed
3. **Optimized Intervals**
   - Presence update: 2 minutes
   - Status check: 30 seconds
4. **Security Definer Functions** - Efficient database-level checks

## Future Enhancements

- [ ] Real-time presence updates using Supabase Realtime
- [ ] Last seen timestamp ("Active 5m ago")
- [ ] Custom status messages
- [ ] "Do Not Disturb" mode
- [ ] Away/Idle status detection

## Testing

### Verify Status Indicators

1. ✅ Check friend list - status circles appear
2. ✅ Search for users - status visible
3. ✅ View friend requests - incoming/outgoing show status
4. ✅ Green glow for online users
5. ✅ Blue for offline users
6. ✅ Current user always shows as online

### Verify Presence Tracking

1. ✅ User's `last_seen` updates automatically
2. ✅ Status changes after 5 minutes of inactivity
3. ✅ Multiple tabs update presence
4. ✅ No console errors

## Troubleshooting

### Status Not Showing

- Verify migration was applied: `SELECT last_seen FROM profiles LIMIT 1;`
- Check browser console for errors
- Ensure `PresenceTracker` is mounted in layout

### Always Offline

- Check user's `last_seen` value in database
- Verify `update_user_last_seen` function is being called
- Confirm 5-minute threshold in `is_user_online` function

### Performance Issues

- Reduce status check interval in `useOnlineStatus` hook
- Limit number of users being tracked simultaneously
- Consider implementing caching layer

---

## 🎉 Summary

All user avatars now display beautiful, round status indicators:

- ✅ **Light green with glow** for online users
- ✅ **Blue** for offline users
- ✅ Real-time tracking every 2 minutes
- ✅ Works across all components
- ✅ Optimized for performance



