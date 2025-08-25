"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageCircle, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * Top navigation bar matching the previous design.
 * - Shows Sign In / Sign Up when logged out
 * - Shows username + Logout when logged in
 * - Keeps Chat, Live Data badge, logo styling
 */
export function NavBar() {
  const { username, logout } = useAuth();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = () => {
    setLoggingOut(true);
    logout();
    router.replace("/"); // ensure we land on dashboard
  };

  return (
    <header className="bg-white dark:bg-slate-900 shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left: Logo + badge */}
          <div className="flex items-center space-x-4">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">₿</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Bitcoin Client
              </h1>
            </Link>
            <Badge variant="secondary" className="hidden sm:inline-flex">
              Live Data
            </Badge>
          </div>

          {/* Right: Chat + Auth controls */}
          <div className="flex items-center space-x-4">
            <Link href="/chat">
              <Button
                variant="outline"
                size="sm"
                className="flex items-center space-x-2 bg-transparent"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Chat</span>
              </Button>
            </Link>

            {!username && (
              <>
                <Link href="/signin">
                  <Button variant="outline" size="sm" className="bg-transparent">
                    Sign In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button
                    size="sm"
                    className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600"
                  >
                    Sign Up
                  </Button>
                </Link>
              </>
            )}

            {username && (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:flex items-center space-x-2">
                  <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-xs">
                      {username.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200 max-w-[120px] truncate">
                    {username}
                  </span>
                </div>
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  size="sm"
                  disabled={loggingOut}
                  className="flex items-center space-x-1 bg-transparent"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">
                    {loggingOut ? "…" : "Logout"}
                  </span>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default NavBar;