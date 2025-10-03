"use client";

import { useState, useEffect } from "react";
import { PostCard } from "@/components/feed/PostCard";

interface PostsSectionProps {
  userId: string;
  currentUserId?: string;
  isOwner: boolean;
}

export function PostsSection({
  userId,
  currentUserId,
  isOwner,
}: PostsSectionProps) {
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPosts();
  }, [userId]);

  const loadPosts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/posts?filter=user&userId=${userId}&limit=20`
      );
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

  const handlePostDeleted = () => {
    loadPosts();
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Posts</h2>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Posts</h2>
        <div className="text-center py-8">
          <div className="text-4xl mb-3">📝</div>
          <p className="text-gray-500">
            {isOwner ? "You haven't posted anything yet" : "No posts yet"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900">
          Posts ({posts.length})
        </h2>
      </div>

      {posts.map((post) => (
        <PostCard
          key={post.id}
          {...post}
          currentUserId={currentUserId}
          onDelete={handlePostDeleted}
        />
      ))}
    </div>
  );
}
