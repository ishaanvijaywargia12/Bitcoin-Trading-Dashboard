"use client"

import { useState } from "react"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Wifi, WifiOff } from "lucide-react"

export default function ConnectionStatus() {
  const [isConnected, setIsConnected] = useState(true)

  const toggleConnection = () => {
    setIsConnected(!isConnected)
  }

  return (
    <div className="flex items-center space-x-3">
      <Badge variant={isConnected ? "default" : "secondary"} className="flex items-center space-x-1">
        {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
        <span>WebSocket</span>
      </Badge>
      <div className="flex items-center space-x-2">
        <span className="text-sm text-slate-600 dark:text-slate-400">{isConnected ? "On" : "Off"}</span>
        <Switch checked={isConnected} onCheckedChange={toggleConnection} />
      </div>
    </div>
  )
}
