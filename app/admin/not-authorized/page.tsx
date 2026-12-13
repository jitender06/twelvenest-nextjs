import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function NotAuthorizedPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-5 py-14">
      <Card className="w-full max-w-md border-slate-200 shadow-xl shadow-slate-200/50">
        <CardHeader>
          <CardTitle>Admin access unavailable</CardTitle>
          <CardDescription>This account is not authorized for the TwelveNest moderation console.</CardDescription>
        </CardHeader>
        <CardContent>
          <Link className="text-sm font-medium text-blue-700 underline" href="/admin/login">Return to admin sign-in</Link>
        </CardContent>
      </Card>
    </main>
  )
}
