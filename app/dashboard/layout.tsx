import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 64)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" name="TwelveNest Admin" email="twelvenest12@gmail.com" />
      <SidebarInset className="min-w-0">
        <SiteHeader title="Moderation console" />
        <main className="flex min-w-0 flex-1 flex-col gap-5 p-4 md:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
