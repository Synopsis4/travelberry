"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { useOnlineStatus } from "@/utils/hooks/usePresence";

interface FriendRequest {
  id: string;
  user_id: string;
  friend_id: string;
  status: string;
  created_at: string;
  profiles: {
    username: string;
    region: string;
    avatar_url?: string;
  };
}

interface FriendRequestsProps {
  onUpdate?: () => void;
}

export function FriendRequests({ onUpdate }: FriendRequestsProps) {
  const [incomingRequests, setIncomingRequests] = useState<FriendRequest[]>([]);
  const [outgoingRequests, setOutgoingRequests] = useState<FriendRequest[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<"incoming" | "outgoing">(
    "incoming"
  );
  const [isLoading, setIsLoading] = useState(true);

  // Get online status for incoming and outgoing requests
  const incomingUserIds = incomingRequests.map((r) => r.user_id);
  const outgoingUserIds = outgoingRequests.map((r) => r.friend_id);
  const allUserIds = [...incomingUserIds, ...outgoingUserIds];
  const onlineUsers = useOnlineStatus(allUserIds);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    setIsLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    // Load incoming requests (where current user is friend_id)
    const { data: incomingData, error: incomingError } = await supabase
      .from("friendships")
      .select("id, user_id, friend_id, status, created_at")
      .eq("friend_id", user.id)
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (incomingError) {
      console.error("Incoming requests error:", incomingError);
    }

    // Load outgoing requests (where current user is user_id)
    const { data: outgoingData, error: outgoingError } = await supabase
      .from("friendships")
      .select("id, user_id, friend_id, status, created_at")
      .eq("user_id", user.id)
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (outgoingError) {
      console.error("Outgoing requests error:", outgoingError);
    }

    // Fetch profiles for incoming requests (get sender profiles)
    const incomingWithProfiles = await Promise.all(
      (incomingData || []).map(async (request) => {
        const { data: profile } = await supabase
          .from("profiles")
          .select("username, region, avatar_url")
          .eq("id", request.user_id)
          .single();

        return {
          ...request,
          profiles: profile || { username: "Unknown", region: "Unknown" },
        };
      })
    );

    // Fetch profiles for outgoing requests (get recipient profiles)
    const outgoingWithProfiles = await Promise.all(
      (outgoingData || []).map(async (request) => {
        const { data: profile } = await supabase
          .from("profiles")
          .select("username, region, avatar_url")
          .eq("id", request.friend_id)
          .single();

        return {
          ...request,
          profiles: profile || { username: "Unknown", region: "Unknown" },
        };
      })
    );

    setIncomingRequests(incomingWithProfiles);
    setOutgoingRequests(outgoingWithProfiles);
    setIsLoading(false);
  };

  const handleRespond = async (friendshipId: string, action: string) => {
    try {
      const response = await fetch("/api/friends/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendshipId, action }),
      });

      if (response.ok) {
        loadRequests();
        onUpdate?.();
      }
    } catch (error) {
      console.error("Respond error:", error);
    }
  };

  const handleCancelRequest = async (friendshipId: string) => {
    try {
      const response = await fetch("/api/friends/remove", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendshipId }),
      });

      if (response.ok) {
        loadRequests();
      }
    } catch (error) {
      console.error("Cancel request error:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Sub-tabs */}
      <div className="flex items-center space-x-6 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveSubTab("incoming")}
          className={`pb-3 px-2 font-medium transition-colors relative ${
            activeSubTab === "incoming"
              ? "text-gray-900"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Incoming
          {incomingRequests.length > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">
              {incomingRequests.length}
            </span>
          )}
          {activeSubTab === "incoming" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black"></div>
          )}
        </button>

        <button
          onClick={() => setActiveSubTab("outgoing")}
          className={`pb-3 px-2 font-medium transition-colors relative ${
            activeSubTab === "outgoing"
              ? "text-gray-900"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Sent
          {activeSubTab === "outgoing" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black"></div>
          )}
        </button>
      </div>

      {/* Content */}
      <div className="space-y-4">
        {activeSubTab === "incoming" && (
          <>
            {incomingRequests.length === 0 ? (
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
                <p className="text-gray-500">No pending requests</p>
              </div>
            ) : (
              incomingRequests.map((request) => (
                <div
                  key={request.id}
                  className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <UserAvatar
                        userId={request.user_id}
                        username={request.profiles.username}
                        avatarUrl={request.profiles.avatar_url}
                        isOnline={onlineUsers.has(request.user_id)}
                        size="md"
                        showStatus={true}
                      />
                      <div>
                        <h3 className="font-bold text-gray-900">
                          @{request.profiles.username}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {request.profiles.region}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleRespond(request.id, "accept")}
                        className="px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors text-sm"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleRespond(request.id, "decline")}
                        className="px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors text-sm"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </>
        )}

        {activeSubTab === "outgoing" && (
          <>
            {outgoingRequests.length === 0 ? (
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
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                  />
                </svg>
                <p className="text-gray-500">No sent requests</p>
              </div>
            ) : (
              outgoingRequests.map((request) => (
                <div
                  key={request.id}
                  className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <UserAvatar
                        userId={request.friend_id}
                        username={request.profiles.username}
                        avatarUrl={request.profiles.avatar_url}
                        isOnline={onlineUsers.has(request.friend_id)}
                        size="md"
                        showStatus={true}
                      />
                      <div>
                        <h3 className="font-bold text-gray-900">
                          @{request.profiles.username}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {request.profiles.region}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleCancelRequest(request.id)}
                      className="px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
}
