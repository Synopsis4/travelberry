"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { useOnlineStatus } from "@/utils/hooks/usePresence";

interface Friend {
  friendship_id: string;
  friend_id: string;
  friend_username: string;
  friend_avatar_url?: string;
  friend_region: string;
  created_at: string;
}

export function FriendsList() {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showRemoveModal, setShowRemoveModal] = useState<string | null>(null);
  const onlineUsers = useOnlineStatus(friends.map((f) => f.friend_id));

  useEffect(() => {
    loadFriends();

    // Set up real-time subscription
    const supabase = createClient();
    const channel = supabase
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

    return () => {
      channel.unsubscribe();
    };
  }, []);

  const loadFriends = async () => {
    setIsLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data } = await supabase
      .from("user_friends")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "accepted")
      .order("created_at", { ascending: false });

    setFriends(data || []);
    setIsLoading(false);
  };

  const handleRemoveFriend = async (friendshipId: string) => {
    try {
      const response = await fetch("/api/friends/remove", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendshipId }),
      });

      if (response.ok) {
        setShowRemoveModal(null);
        loadFriends();
      }
    } catch (error) {
      console.error("Remove friend error:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (friends.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
        <svg
          className="w-16 h-16 text-gray-300 mx-auto mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
        <p className="text-gray-500 mb-4">No friends yet</p>
        <p className="text-sm text-gray-400">
          Start by searching for people you know
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {friends.map((friend) => (
        <div
          key={friend.friendship_id}
          className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <Link
              href={`/profile/${friend.friend_id}`}
              className="flex items-center space-x-3 flex-1 hover:opacity-80 transition-opacity"
            >
              <UserAvatar
                userId={friend.friend_id}
                username={friend.friend_username}
                avatarUrl={friend.friend_avatar_url}
                isOnline={onlineUsers.has(friend.friend_id)}
                size="md"
                showStatus={true}
              />
              <div>
                <h3 className="font-bold text-gray-900">
                  @{friend.friend_username}
                </h3>
                <p className="text-sm text-gray-500">{friend.friend_region}</p>
              </div>
            </Link>

            <div className="flex gap-2">
              <button className="px-4 py-2 bg-primary-100 text-primary-600 font-semibold rounded-lg hover:bg-primary-200 transition-colors text-sm">
                Message
              </button>
              <button
                onClick={() => setShowRemoveModal(friend.friendship_id)}
                className="px-4 py-2 bg-gray-100 text-gray-600 font-semibold rounded-lg hover:bg-gray-200 transition-colors text-sm"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* Remove Confirmation Modal */}
      {showRemoveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Remove Friend?
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to remove this friend? You'll need to send a
              new request to become friends again.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => handleRemoveFriend(showRemoveModal)}
                className="flex-1 px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors"
              >
                Remove
              </button>
              <button
                onClick={() => setShowRemoveModal(null)}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
