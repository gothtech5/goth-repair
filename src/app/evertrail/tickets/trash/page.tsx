import Link from "next/link"
import { requireAuth } from "@/lib/evertrail/auth"
import { friendlyError, type Row } from "@/lib/evertrail/db"
import { dollars, one, type Search } from "@/lib/evertrail/format"
import { niceDate, takenCents, trashedTickets } from "@/lib/evertrail/tickets"
import { StatusBadge } from "@/components/evertrail/status-badge"
import { Shell, linkClass, smallButtonClass } from "@/components/evertrail/shell"
import { restoreTicketAction } from "../actions"

export const dynamic = "force-dynamic"

export default async function TicketTrashPage({ searchParams }: { searchParams: Search }) {
  await requireAuth()
  const params = await searchParams

  let error = one(params.err)
  let tickets: Row[] = []
  try {
    tickets = await trashedTickets()
  } catch (e) {
    error = "Could not load Trash: " + friendlyError(e)
  }

  return (
    <Shell title="Trash: deleted repair tickets" error={error} notice={one(params.ok)}>
      <p className="mb-4 text-sm text-neutral-700">
        Deleted tickets stay here with all their details and payments. Tap Restore to put one back in the ticket list.{" "}
        <Link href="/evertrail/tickets" className={linkClass}>
          Back to all tickets
        </Link>
      </p>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-neutral-400 text-left">
              <th className="py-2 pr-3">Ticket</th>
              <th className="py-2 pr-3">Customer</th>
              <th className="py-2 pr-3">Device</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2 pr-3">Received</th>
              <th className="py-2 pr-3 text-right">Paid</th>
              <th className="py-2 pr-3">Deleted</th>
              <th className="sticky right-0 bg-white py-2">
                <span className="sr-only">Restore</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.id} className="border-b border-neutral-200 align-top">
                <td className="pr-3">
                  <Link
                    href={`/evertrail/tickets/${t.id}`}
                    className="block py-3 font-mono font-semibold whitespace-nowrap text-blue-700 underline"
                  >
                    {t.ticket_number}
                  </Link>
                </td>
                <td className="py-3 pr-3 font-medium">{t.customer_name}</td>
                <td className="py-3 pr-3">
                  {t.device_brand} {t.device_model}
                </td>
                <td className="py-3 pr-3">
                  <StatusBadge status={t.status} />
                </td>
                <td className="py-3 pr-3 whitespace-nowrap">{niceDate(t.date_received)}</td>
                <td className="py-3 pr-3 text-right whitespace-nowrap">${dollars(takenCents(t))}</td>
                <td className="py-3 pr-3 whitespace-nowrap">{t.deleted_text}</td>
                <td className="sticky right-0 bg-white py-2 text-right">
                  <form action={restoreTicketAction}>
                    <input type="hidden" name="id" value={t.id ?? ""} />
                    <input type="hidden" name="back" value="/evertrail/tickets/trash" />
                    <button type="submit" className={smallButtonClass + " py-2 font-semibold"}>
                      Restore
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {tickets.length === 0 && !error ? <p className="py-6 text-sm text-neutral-600">Trash is empty.</p> : null}
      </div>
    </Shell>
  )
}
