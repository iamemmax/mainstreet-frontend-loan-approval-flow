import type { ReactNode } from "react"
import { ErrorState } from "@/components/shared/empty-state"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/** One report: a titled card that shows its own error, with a retry, in place of its content. */
export function ReportCard({
  title,
  description,
  error,
  onRetry,
  className,
  children,
}: {
  title: string
  description: string
  error: unknown
  onRetry: () => void
  className?: string
  children: ReactNode
}) {
  return (
    <Card className={cn("gap-4", className)}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {error ? (
          <ErrorState error={error} onRetry={onRetry} title={`Couldn't load ${title.toLowerCase()}`} size="sm" />
        ) : (
          children
        )}
      </CardContent>
    </Card>
  )
}
