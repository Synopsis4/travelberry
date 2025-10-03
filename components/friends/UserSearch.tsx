"use client";

import { useState } from "react";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { useOnlineStatus } from "@/utils/hooks/usePresence";

interface SearchUser {
  id: string;
  username: string;
  region: string;
  avatar_url?: string;
  friendshipStatus: string;
}

export function UserSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchUser[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const onlineUsers = useOnlineStatus(searchResults.map((u) => u.id));

  const handleSearch = async () => {
    if (searchQuery.trim().length < 2) return;

    setIsSearching(true);
    setHasSearched(true);

    try {
      const response = await fetch(
        `/api/friends/search?q=${encodeURIComponent(searchQuery)}`
      );
      const data = await response.json();

      if (response.ok) {
        setSearchResults(data.users || []);
      } else {
        console.error("Search error:", data.error);
        setSearchResults([]);
      }
    } catch (error) {
      console.error("Search error:", error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSendRequest = async (userId: string) => {
    try {
      const response = await fetch("/api/friends/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendId: userId }),
      });

      if (response.ok) {
        // Update the local state
        setSearchResults((prev) =>
          prev.map((user) =>
            user.id === userId
              ? { ...user, friendshipStatus: "pending_sent" }
              : user
          )
        );
      }
    } catch (error) {
      console.error("Send request error:", error);
    }
  };

  return (
    <div>
      {/* Search Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm mb-6">
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Search by username or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="flex-1 px-4 py-3 bg-gray-50 rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            onClick={handleSearch}
            disabled={isSearching || searchQuery.trim().length < 2}
            className="px-6 py-3 bg-black text-white font-semibold rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSearching ? "Searching..." : "Search"}
          </button>
        </div>
      </div>

      {/* Search Results */}
      {hasSearched && (
        <div className="space-y-4">
          {searchResults.length === 0 ? (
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
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <p className="text-gray-500">No users found</p>
            </div>
          ) : (
            searchResults.map((user) => (
              <div
                key={user.id}
                className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <UserAvatar
                      userId={user.id}
                      username={user.username}
                      avatarUrl={user.avatar_url}
                      isOnline={onlineUsers.has(user.id)}
                      size="md"
                      showStatus={true}
                    />
                    <div>
                      <h3 className="font-bold text-gray-900">
                        @{user.username}
                      </h3>
                      <p className="text-sm text-gray-500">{user.region}</p>
                    </div>
                  </div>

                  <div>
                    {user.friendshipStatus === "none" && (
                      <button
                        onClick={() => handleSendRequest(user.id)}
                        className="px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors"
                      >
                        Add Friend
                      </button>
                    )}
                    {user.friendshipStatus === "pending_sent" && (
                      <span className="px-4 py-2 bg-gray-100 text-gray-600 font-medium rounded-lg">
                        Request Sent
                      </span>
                    )}
                    {user.friendshipStatus === "pending_received" && (
                      <span className="px-4 py-2 bg-yellow-100 text-yellow-700 font-medium rounded-lg">
                        Pending
                      </span>
                    )}
                    {user.friendshipStatus === "accepted_sent" ||
                    user.friendshipStatus === "accepted_received" ? (
                      <span className="px-4 py-2 bg-green-100 text-green-700 font-medium rounded-lg">
                        Friends
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
