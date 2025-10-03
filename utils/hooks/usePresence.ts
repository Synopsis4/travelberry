"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

export function usePresence() {
  const supabase = createClient();

  useEffect(() => {
    // Update last_seen on mount and every 2 minutes
    const updatePresence = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase.rpc("update_user_last_seen", { user_id: user.id });
      }
    };

    updatePresence();
    const interval = setInterval(updatePresence, 2 * 60 * 1000); // Every 2 minutes

    return () => clearInterval(interval);
  }, []);
}

export function useOnlineStatus(userIds: string[]) {
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const supabase = createClient();

  useEffect(() => {
    if (userIds.length === 0) return;

    const checkOnlineStatus = async () => {
      const results = await Promise.all(
        userIds.map(async (userId) => {
          const { data } = await supabase.rpc("is_user_online", {
            user_id: userId,
          });
          return { userId, isOnline: data };
        })
      );

      const online = new Set(
        results.filter((r) => r.isOnline).map((r) => r.userId)
      );
      setOnlineUsers(online);
    };

    checkOnlineStatus();
    const interval = setInterval(checkOnlineStatus, 30 * 1000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [userIds.join(",")]);

  return onlineUsers;
}



