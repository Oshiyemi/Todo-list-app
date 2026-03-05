"use client"

import { CheckCircle2, Clock3, TrendingUp } from "lucide-react"
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts"

import type { TaskInsights } from "@/features/tasks/types"

type TaskInsightsCardProps = {
  insights: TaskInsights
}

export function TaskInsightsCard({ insights }: TaskInsightsCardProps) {
  return (
    <section className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold">Productivity snapshot</h2>
          <p className="text-xs text-muted-foreground">A quick look at your execution momentum.</p>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border/70 bg-background/60 p-3">
          <div className="mb-1 flex items-center gap-1 text-xs text-muted-foreground">
            <CheckCircle2 className="size-3.5" />
            Completed today
          </div>
          <p className="text-2xl font-semibold">{insights.completedToday}</p>
        </div>

        <div className="rounded-xl border border-border/70 bg-background/60 p-3">
          <div className="mb-1 flex items-center gap-1 text-xs text-muted-foreground">
            <TrendingUp className="size-3.5" />
            Completed this week
          </div>
          <p className="text-2xl font-semibold">{insights.completedThisWeek}</p>
        </div>

        <div className="rounded-xl border border-border/70 bg-background/60 p-3">
          <div className="mb-1 flex items-center gap-1 text-xs text-muted-foreground">
            <Clock3 className="size-3.5" />
            Overdue
          </div>
          <p className="text-2xl font-semibold">{insights.overdue}</p>
        </div>
      </div>

      <div className="mt-4 h-44 rounded-xl border border-border/70 bg-background/50 p-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={insights.trend} margin={{ left: 8, right: 8, top: 10, bottom: 0 }}>
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11 }}
            />
            <Tooltip
              cursor={{ fill: "var(--muted)", opacity: 0.4 }}
              contentStyle={{
                borderRadius: 12,
                borderColor: "var(--border)",
                fontSize: 12,
              }}
            />
            <Bar
              dataKey="completed"
              fill="var(--primary)"
              radius={[8, 8, 2, 2]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}