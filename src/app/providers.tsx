"use client"

import { QueryClientProvider } from "@tanstack/react-query"
import { ThemeProvider } from "next-themes"
import { useState, type ReactNode } from "react"
import { GlobalErrorModal, showApiError } from "@/components/shared/error-modal"
import { MotionProvider } from "@/components/shared/motion"
import { PinConfirmHost } from "@/components/shared/pin-confirm"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AuthProvider } from "@/features/auth/hooks/AuthContext"
import { makeQueryClient } from "@/lib/query-client"

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => makeQueryClient({ onError: showApiError }))
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MotionProvider>
            <TooltipProvider delayDuration={300}>
              {children}
              <Toaster position="bottom-right" />
              <PinConfirmHost />
              <GlobalErrorModal />
            </TooltipProvider>
          </MotionProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}
