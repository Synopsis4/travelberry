"use client";

import { useState, useEffect } from "react";
import { CreatePost } from "@/components/feed/CreatePost";
import { PostCard } from "@/components/feed/PostCard";
import { MobileRecommendations } from "@/components/feed/MobileRecommendations";
import { RightSidebar } from "@/components/layout/RightSidebar";
import { createClient } from "@/utils/supabase/client";

export default function FeedPage() {
  const [activeTab, setActiveTab] = useState<"recents" | "friends" | "popular">(
    "friends"
  );
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    loadPosts();
    getCurrentUser();
  }, [activeTab]);

  const getCurrentUser = async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setCurrentUserId(user?.id || null);
  };

  const loadPosts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/posts?filter=${activeTab}&limit=20`);
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts || []);
      }
    } catch (error) {
      console.error("Failed to load posts:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePostCreated = () => {
    loadPosts();
  };

  const handlePostDeleted = () => {
    loadPosts();
  };

  return (
    <>
      {/* Right Sidebar - Only on Feed page */}
      <RightSidebar />

      {/* Feed Content - Full width between sidebars */}
      <div className="py-8 px-4 sm:px-6 lg:px-8 xl:pr-[22rem]">
        {/* Mobile Recommendations */}
        <MobileRecommendations />

        {/* Feed Header with Tabs */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">
            Feeds
          </h1>
          <div className="flex items-center space-x-4 sm:space-x-8 border-b border-gray-200 overflow-x-auto">
            <button
              onClick={() => setActiveTab("recents")}
              className={`pb-3 sm:pb-4 px-2 font-semibold transition-colors relative whitespace-nowrap text-sm sm:text-base ${
                activeTab === "recents"
                  ? "text-gray-900"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Recents
              {activeTab === "recents" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab("friends")}
              className={`pb-3 sm:pb-4 px-2 font-semibold transition-colors relative whitespace-nowrap text-sm sm:text-base ${
                activeTab === "friends"
                  ? "text-gray-900"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Friends
              {activeTab === "friends" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab("popular")}
              className={`pb-3 sm:pb-4 px-2 font-semibold transition-colors relative whitespace-nowrap text-sm sm:text-base ${
                activeTab === "popular"
                  ? "text-gray-900"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Popular
              {activeTab === "popular" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black"></div>
              )}
            </button>
          </div>
        </div>

        {/* Create Post */}
        <CreatePost onPostCreated={handlePostCreated} />

        {/* Posts Feed */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 shadow-sm text-center">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No posts yet
            </h3>
            <p className="text-gray-600">
              Be the first to share something with your friends!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                {...post}
                currentUserId={currentUserId || undefined}
                onDelete={handlePostDeleted}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
