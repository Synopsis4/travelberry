"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { UserSearch } from "@/components/friends/UserSearch";
import { FriendRequests } from "@/components/friends/FriendRequests";
import { FriendsList } from "@/components/friends/FriendsList";

export default function FriendsPage() {
  const [activeTab, setActiveTab] = useState<"friends" | "requests" | "search">(
    "friends"
  );
  const [requestCount, setRequestCount] = useState(0);

  useEffect(() => {
    loadRequestCount();

    // Set up real-time subscription for new requests
    const supabase = createClient();
    const channel = supabase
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

    return () => {
      channel.unsubscribe();
    };
  }, []);

  const loadRequestCount = async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { count } = await supabase
        .from("friendships")
        .select("*", { count: "exact", head: true })
        .eq("friend_id", user.id)
        .eq("status", "pending");

      setRequestCount(count || 0);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">
          Friends
        </h1>

        {/* Tabs */}
        <div className="flex items-center space-x-4 sm:space-x-8 border-b border-gray-200 overflow-x-auto">
          <button
            onClick={() => setActiveTab("friends")}
            className={`pb-3 sm:pb-4 px-2 font-semibold transition-colors relative whitespace-nowrap text-sm sm:text-base ${
              activeTab === "friends"
                ? "text-gray-900"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            My Friends
            {activeTab === "friends" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black"></div>
            )}
          </button>

          <button
            onClick={() => setActiveTab("requests")}
            className={`pb-3 sm:pb-4 px-2 font-semibold transition-colors relative whitespace-nowrap text-sm sm:text-base ${
              activeTab === "requests"
                ? "text-gray-900"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Requests
            {requestCount > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">
                {requestCount}
              </span>
            )}
            {activeTab === "requests" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black"></div>
            )}
          </button>

          <button
            onClick={() => setActiveTab("search")}
            className={`pb-3 sm:pb-4 px-2 font-semibold transition-colors relative whitespace-nowrap text-sm sm:text-base ${
              activeTab === "search"
                ? "text-gray-900"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Find Friends
            {activeTab === "search" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black"></div>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div>
        {activeTab === "friends" && <FriendsList />}
        {activeTab === "requests" && (
          <FriendRequests onUpdate={loadRequestCount} />
        )}
        {activeTab === "search" && <UserSearch />}
      </div>
    </div>
  );
}
