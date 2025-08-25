import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown } from "lucide-react"

interface PriceData {
  price: number
  timestamp: string
}

interface PriceHistoryProps {
  data: PriceData[]
}

export default function PriceHistory({ data }: PriceHistoryProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b">
            <th className="text-left py-3 px-4 font-semibold">Price (USD)</th>
            <th className="text-left py-3 px-4 font-semibold">Change</th>
            <th className="text-left py-3 px-4 font-semibold">Timestamp</th>
            <th className="text-left py-3 px-4 font-semibold">Trend</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => {
            const prevPrice = index < data.length - 1 ? data[index + 1].price : item.price
            const change = item.price - prevPrice
            const isPositive = change >= 0

            return (
              <tr key={index} className="border-b hover:bg-slate-50 dark:hover:bg-slate-800">
                <td className="py-3 px-4 font-mono font-semibold">${item.price.toLocaleString()}</td>
                <td className="py-3 px-4">
                  <span className={`font-semibold ${isPositive ? "text-green-600" : "text-red-600"}`}>
                    {isPositive ? "+" : ""}
                    {change.toFixed(2)}
                  </span>
                </td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-400 font-mono text-sm">{item.timestamp}</td>
                <td className="py-3 px-4">
                  <Badge variant={isPositive ? "default" : "destructive"} className="flex items-center space-x-1 w-fit">
                    {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    <span>{isPositive ? "Up" : "Down"}</span>
                  </Badge>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
