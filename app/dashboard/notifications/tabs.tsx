import Link from "next/link"
export function NotificationTabs({ announcements = false }: { announcements?: boolean }) {
  return (
    <nav aria-label="Notification management" className="flex gap-6 border-b text-sm font-medium">
      {["History", "Announcements"].map((name, i) => (
        <Link
          key={name}
          prefetch={false}
          aria-current={announcements === Boolean(i) ? "page" : undefined}
          className="border-b-2 border-transparent pb-3 text-muted-foreground aria-[current=page]:border-primary aria-[current=page]:text-foreground"
          href={i ? "/dashboard/notifications/announcements" : "/dashboard/notifications"}
        >
          {name}
        </Link>
      ))}
    </nav>
  )
}
