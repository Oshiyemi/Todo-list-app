"use client"

import { useState, useRef, useEffect } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

type TaskInputProps = {
  onAdd: (text: string) => void
}

export function TaskInput({ onAdd }: TaskInputProps) {
  const [value, setValue] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!value.trim()) return
    onAdd(value)
    setValue("")
    inputRef.current?.focus()
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <div className="relative flex-1">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="What needs to be done?"
          className="h-12 w-full rounded-xl border border-input bg-card px-4 text-base text-card-foreground placeholder:text-muted-foreground shadow-sm transition-all duration-200 outline-none focus:border-primary focus:ring-2 focus:ring-ring/30 focus:shadow-md"
          aria-label="New task"
        />
      </div>
      <Button
        type="submit"
        disabled={!value.trim()}
        className="h-12 rounded-xl px-5 shadow-sm transition-all duration-200 hover:shadow-md hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:hover:scale-100"
      >
        <Plus className="size-5" />
        <span className="sr-only md:not-sr-only md:ml-1">Add</span>
      </Button>
    </form>
  )
}
