import { TasksSkeleton } from "@/features/tasks/components/tasks-skeleton"

export default function Loading() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-8 md:py-12">
      <TasksSkeleton />
    </main>
  )
}