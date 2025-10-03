"use client";

import { useState } from "react";
import { UserAvatar } from "@/components/ui/UserAvatar";

interface HeaderProps {
  user?: {
    id: string;
    username: string;
    avatar_url?: string;
  };
}

export function Header({ user }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-50">
      <div className="h-full px-4 sm:px-6 flex items-center justify-between">
        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <svg
            className="w-6 h-6 text-gray-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>

        {/* Logo */}
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-primary-100 rounded-full">
            <svg
              className="w-6 h-6 text-primary-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <span className="hidden sm:block text-xl font-bold text-gray-900">
            TravelBerry
          </span>
        </div>

        {/* Search Bar - Hidden on mobile */}
        <div className="hidden md:flex flex-1 max-w-2xl mx-4 lg:mx-8">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search for friends, posts, or places..."
              className="w-full px-4 py-2 pl-10 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <svg
              className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2"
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
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          {/* Search icon for mobile */}
          <button className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <svg
              className="w-6 h-6 text-gray-600"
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
          </button>

          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <svg
              className="w-6 h-6 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
          </button>
          <form
            action="/auth/signout"
            method="post"
            className="hidden sm:block"
          >
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="lg:hidden absolute top-16 left-0 right-0 bg-white border-b border-gray-200 shadow-lg z-40">
          <nav className="p-4 space-y-2">
            <a
              href="/forums"
              className="block px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700"
            >
              Forums
            </a>
            <a
              href="/settings"
              className="block px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700"
            >
              Settings
            </a>

            {/* Account Section */}
            <div className="pt-2 border-t border-gray-200">
              <a
                href={`/profile/${user?.id}`}
                className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-gray-100"
              >
                <UserAvatar
                  userId={user?.id}
                  username={user?.username || "user"}
                  avatarUrl={user?.avatar_url}
                  isOnline={true}
                  size="sm"
                  showStatus={true}
                />
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">My Profile</p>
                  <p className="text-sm text-gray-500">
                    @{user?.username || "user"}
                  </p>
                </div>
              </a>
            </div>

            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="w-full px-4 py-3 text-left rounded-lg hover:bg-gray-100 text-gray-700 font-medium"
              >
                Sign out
              </button>
            </form>
          </nav>
        </div>
      )}
    </header>
  );
}
