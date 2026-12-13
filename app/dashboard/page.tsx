import Link from "next/link"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { requireAdmin } from "@/lib/admin/access"

export default async function DashboardPage() {
  const admin = await requireAdmin()
  const name = admin.user_metadata?.full_name || admin.user_metadata?.name || "TwelveNest Admin"

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Welcome, {name}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Your Google account, staff role, and MFA session are verified.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Report review</CardTitle>
          <CardDescription>
            Review open reports, document decisions, and check previously resolved reports.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            The queue is protected by your approved admin account and MFA session.
          </p>
          <Link
            href="/dashboard/reports"
            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90"
          >
            Open report queue
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
