"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface PriceData {
  price: number
  timestamp: string
}

interface PriceChartProps {
  data: PriceData[]
}

export default function PriceChart({ data }: PriceChartProps) {
  const chartData = data
    .map((item, index) => ({
      time: item.timestamp.split(" ")[1], // Extract time part
      price: item.price,
      index,
    }))
    .reverse() // Reverse to show chronological order

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
          <XAxis dataKey="time" tick={{ fontSize: 12 }} tickLine={false} />
          <YAxis domain={["dataMin - 50", "dataMax + 50"]} tick={{ fontSize: 12 }} tickLine={false} />
          <Tooltip
            formatter={(value: number) => [`$${value.toLocaleString()}`, "Price"]}
            labelFormatter={(label) => `Time: ${label}`}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#f97316"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "#f97316" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
