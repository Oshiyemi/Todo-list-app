"use client"

import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"

type TaskFooterProps = {
  completedCount: number
  onClearCompleted: () => void
}

export function TaskFooter({ completedCount, onClearCompleted }: TaskFooterProps) {
  if (completedCount === 0) return null

  return (
    <div className="flex items-center justify-end animate-fade-in">
      <Button
        variant="ghost"
        size="sm"
        onClick={onClearCompleted}
        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-200"
      >
        <Trash2 className="size-3.5 mr-1.5" />
        Clear completed ({completedCount})
      </Button>
    </div>
  )
}
