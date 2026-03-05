import Image from "next/image"

import newLogo from "@/public/new-logo.png"

export function SplashScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <Image
        src={newLogo}
        alt="Taskflow logo"
        priority
        className="h-auto w-full max-w-[22rem] animate-splash-logo object-contain sm:max-w-[30rem]"
      />
    </main>
  )
}
