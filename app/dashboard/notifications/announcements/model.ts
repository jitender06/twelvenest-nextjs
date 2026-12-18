import { z } from "zod"
export const audience = z.enum(["individual", "all", "swaps", "listed", "pending"])
export const audiences = {
  individual: "Individual user",
  all: "All active accounts",
  swaps: "Users with active swaps",
  listed: "Developers with listed apps",
  pending: "Testing pending today (UTC)",
}
export const destination = z.enum(["details", "home", "test", "discover", "community", "store"])
export const destinations = {
  details: "Announcement details only",
  home: "My Apps",
  test: "Testing",
  discover: "Swap",
  community: "Community",
  store: "TwelveNest on Google Play",
}
export const draft = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(80),
  body: z.string().trim().min(1).max(500),
  audience,
  destination,
  email: z.string().max(254),
  push: z.boolean(),
})
export type Draft = z.infer<typeof draft>
export const preview = z.object({
  status: z.literal("preview"),
  signature: z.string().length(64),
  total: z.number(),
  eligible: z.number(),
})
export type Preview = z.infer<typeof preview>
export const members = z.array(z.object({ name: z.string(), email: z.string() }))
