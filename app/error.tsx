"use client"

import { Button } from "@/components/ui/button"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  void error

  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
        <div className="w-full max-w-md space-y-3 rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
          <h1 className="text-xl font-semibold">App error</h1>
          <p className="text-sm text-muted-foreground">
            A runtime error occurred. You can retry without losing local data.
          </p>
          <Button onClick={() => reset()}>Retry</Button>
        </div>
      </body>
    </html>
  )
}
