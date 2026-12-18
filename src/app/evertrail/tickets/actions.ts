"use server"

// Delete (move to Trash) and Restore for repair tickets.
// Used by the ticket list, the ticket page and the Trash page.

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { requireAuth } from "@/lib/evertrail/auth"
import { friendlyError } from "@/lib/evertrail/db"
import { text, toInt } from "@/lib/evertrail/format"
import { restoreTicket, trashTicket } from "@/lib/evertrail/tickets"

/** Only ever send people back to an Evertrail page (never to another website). */
function backTo(formData: FormData, fallback: string): string {
  const back = text(formData.get("back"))
  return back.startsWith("/evertrail") && !back.startsWith("//") ? back : fallback
}

function withMessage(path: string, key: "ok" | "err", message: string): string {
  return path + (path.includes("?") ? "&" : "?") + key + "=" + encodeURIComponent(message)
}

function refresh() {
  revalidatePath("/evertrail")
  revalidatePath("/evertrail/tickets")
  revalidatePath("/evertrail/tickets/trash")
}

export async function deleteTicketAction(formData: FormData) {
  await requireAuth()
  const id = toInt(formData.get("id"))
  const back = backTo(formData, "/evertrail/tickets")
  let target: string
  try {
    const number = await trashTicket(id)
    target = number
      ? withMessage(back, "ok", `Ticket ${number} moved to Trash. You can restore it from Trash.`)
      : withMessage(back, "err", "That ticket was not found, or it is already in Trash.")
  } catch (e) {
    target = withMessage(back, "err", "Nothing was deleted: " + friendlyError(e))
  }
  refresh()
  redirect(target)
}

export async function restoreTicketAction(formData: FormData) {
  await requireAuth()
  const id = toInt(formData.get("id"))
  const back = backTo(formData, "/evertrail/tickets/trash")
  let target: string
  try {
    const number = await restoreTicket(id)
    target = number
      ? withMessage(back, "ok", `Ticket ${number} restored.`)
      : withMessage(back, "err", "That ticket is not in Trash.")
  } catch (e) {
    target = withMessage(back, "err", "Nothing was restored: " + friendlyError(e))
  }
  refresh()
  redirect(target)
}
