"use client"

import { useEffect, useState } from "react"

import { SplashScreen } from "@/components/splash-screen"
import { TodoApp } from "@/components/todo-app"

const SPLASH_SESSION_KEY = "hasSeenSplash"
const SPLASH_DURATION_MS = 3000

export default function Home() {
  const [isLoadingSplashState, setIsLoadingSplashState] = useState(true)
  const [showSplash, setShowSplash] = useState(false)

  useEffect(() => {
    const hasSeenSplash = sessionStorage.getItem(SPLASH_SESSION_KEY) === "true"

    if (hasSeenSplash) {
      setShowSplash(false)
      setIsLoadingSplashState(false)
      return
    }

    setShowSplash(true)
    setIsLoadingSplashState(false)

    const timerId = window.setTimeout(() => {
      sessionStorage.setItem(SPLASH_SESSION_KEY, "true")
      setShowSplash(false)
    }, SPLASH_DURATION_MS)

    return () => window.clearTimeout(timerId)
  }, [])

  useEffect(() => {
    const resetSplashOnRefresh = () => {
      sessionStorage.removeItem(SPLASH_SESSION_KEY)
    }

    window.addEventListener("beforeunload", resetSplashOnRefresh)
    return () => window.removeEventListener("beforeunload", resetSplashOnRefresh)
  }, [])

  if (isLoadingSplashState) {
    return <main className="min-h-screen" aria-hidden />
  }

  if (showSplash) {
    return <SplashScreen />
  }

  return <TodoApp />
}
