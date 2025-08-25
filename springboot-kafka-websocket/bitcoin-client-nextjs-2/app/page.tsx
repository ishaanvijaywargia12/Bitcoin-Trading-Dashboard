"use client";

import React, { Suspense } from "react";
import NavBar from "../components/Navbar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageCircle, TrendingUp, TrendingDown } from "lucide-react";
import Link from "next/link";
import PriceChart from "./components/price-chart";
import PriceHistory from "./components/price-history";
import TimeNow from "@/components/TimeNow";

// (Replace mock data with real-time data source later)
const mockPriceData = [
  { price: 36677.51, timestamp: "2025-07-12 12:46:10" },
  { price: 36762.43, timestamp: "2025-07-12 12:45:55" },
  { price: 36860.6, timestamp: "2025-07-12 12:45:35" },
  { price: 36834.32, timestamp: "2025-07-12 12:45:15" },
  { price: 36905.19, timestamp: "2025-07-12 12:45:00" },
  { price: 36962.67, timestamp: "2025-07-12 12:44:55" },
  { price: 36914.44, timestamp: "2025-07-12 12:44:50" },
  { price: 36919.04, timestamp: "2025-07-12 12:44:45" },
  { price: 36824.65, timestamp: "2025-07-12 12:44:40" },
];

export default function Dashboard() {
  // Ideally comes from a live feed
  const currentPrice = 36677.51;
  const priceChange = -84.92;
  const priceChangePercent = -0.23;
  const isPositive = priceChange >= 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <NavBar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left / Main Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Current Price Card */}
            <Card className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Bitcoin Price (USD)</span>
                  <div className="flex items-center space-x-2">
                    {isPositive ? (
                      <TrendingUp className="w-5 h-5" />
                    ) : (
                      <TrendingDown className="w-5 h-5" />
                    )}
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-4xl font-bold">
                    ${currentPrice.toLocaleString()}
                  </div>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`text-lg font-semibold ${
                        isPositive ? "text-green-200" : "text-red-200"
                      }`}
                    >
                      {isPositive ? "+" : ""}
                      {priceChange.toFixed(2)}
                    </span>
                    <span
                      className={`text-sm ${
                        isPositive ? "text-green-200" : "text-red-200"
                      }`}
                    >
                      ({isPositive ? "+" : ""}
                      {priceChangePercent.toFixed(2)}%)
                    </span>
                  </div>
                  <p className="text-orange-100 text-sm">
                    Last updated: <TimeNow />
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Price Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Price Chart</CardTitle>
                <CardDescription>
                  Real-time Bitcoin price movements
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Suspense
                  fallback={
                    <div className="h-64 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
                  }
                >
                  <PriceChart data={mockPriceData} />
                </Suspense>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Market Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Market Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <StatRow label="24h High" value="$37,245.82" />
                <StatRow label="24h Low" value="$36,124.15" />
                <StatRow label="Volume" value="$28.5B" />
                <StatRow label="Market Cap" value="$724.8B" />
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/chat" className="w-full">
                  <Button className="w-full" variant="default">
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Open Chat
                  </Button>
                </Link>
                <Button className="w-full bg-transparent" variant="outline">
                  Export Data
                </Button>
                <Button className="w-full bg-transparent" variant="outline">
                  Set Price Alert
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Price History */}
        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Recent Price History</CardTitle>
              <CardDescription>
                Latest Bitcoin price updates from WebSocket feed
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PriceHistory data={mockPriceData} />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-slate-600 dark:text-slate-400">
        {label}
      </span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}