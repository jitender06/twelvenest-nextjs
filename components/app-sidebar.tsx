"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  ShieldAlertIcon,
  ChartColumnIcon,
  ActivityIcon,
  ArrowLeftRightIcon,
  BellIcon,
  RocketIcon,
  AppWindowIcon,
  ClipboardListIcon,
  HardDriveIcon,
  LayoutDashboardIcon,
  UsersIcon,
} from "lucide-react"

const data = {
  user: {
    name: "TwelveNest Admin",
    email: "",
    avatar: "",
  },
  navMain: [
    {
      title: "Overview",
      url: "/dashboard",
      icon: <LayoutDashboardIcon />,
    },
    {
      title: "Users",
      url: "/dashboard/users",
      icon: <UsersIcon />,
    },
    {
      title: "Swaps",
      url: "/dashboard/swaps",
      icon: <ArrowLeftRightIcon />,
    },
    {
      title: "Apps",
      url: "/dashboard/apps",
      icon: <AppWindowIcon />,
    },
    {
      title: "Launches",
      url: "/dashboard/launches",
      icon: <RocketIcon />,
    },
    { title: "Notifications", url: "/dashboard/notifications", icon: <BellIcon /> },
    {
      title: "Storage",
      url: "/dashboard/storage",
      icon: <HardDriveIcon />,
    },
    {
      title: "System health",
      url: "/dashboard/health",
      icon: <ActivityIcon />,
    },
    {
      title: "Appeals",
      url: "/dashboard/appeals",
      icon: <ClipboardListIcon />,
    },
    {
      title: "Flagged users",
      url: "/dashboard/flags",
      icon: <ShieldAlertIcon />,
    },
    {
      title: "Moderation analytics",
      url: "/dashboard/analytics",
      icon: <ChartColumnIcon />,
    },
    {
      title: "Moderation",
      url: "/dashboard/reports",
      icon: <ClipboardListIcon />,
    },
  ],
}
export function AppSidebar({
  name,
  email,
  ...props
}: React.ComponentProps<typeof Sidebar> & { name?: string; email?: string }) {
  const user = { ...data.user, name: name || data.user.name, email: email || data.user.email }

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="data-[slot=sidebar-menu-button]:p-1.5!"
              render={<Link href="/dashboard" />}
            >
              <Image
                src="/twelvenest-mark.png"
                alt=""
                width={32}
                height={32}
                className="size-8 rounded-lg"
              />
              <span className="text-base font-semibold tracking-tight">TwelveNest</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
