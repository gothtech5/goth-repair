import Link from "next/link"
import { isLoggedIn } from "@/lib/evertrail/auth"
import { sql } from "@/lib/evertrail/db"
import { ticketCounts } from "@/lib/evertrail/tickets"
import { Shell } from "@/components/evertrail/shell"

export const dynamic = "force-dynamic"

const CARDS = [
  { href: "/evertrail/tickets", title: "Repair tickets", text: "Check in repairs, track status, and print customer tickets." },
  { href: "/evertrail/products", title: "Products", text: "Add products and set prices, barcodes and stock." },
  { href: "/evertrail/categories", title: "Categories", text: "Group products into categories and sub-categories." },
  { href: "/evertrail/labels", title: "Labels", text: "Print barcode labels on the DYMO printer." },
  { href: "/evertrail/scan", title: "Scan", text: "Scan a barcode to look up a product and adjust stock." },
  { href: "/evertrail/po", title: "Purchase orders", text: "Order from vendors and receive shipments." },
  { href: "/evertrail/square", title: "Square sales", text: "Items sold in Square and the stock they took off." },
]

export default async function EvertrailHome() {
  // The login form itself lives in layout.tsx, so this page just shows nothing until logged in.
  if (!(await isLoggedIn())) return null

  let summary = ""
  let error = ""
  try {
    const rows = await sql(
      `select (select count(*) from products) as products,
              (select coalesce(sum(quantity_on_hand), 0) from products) as units,
              (select count(*) from purchase_orders where status = 'open') as open_pos`
    )
    const r = rows[0]
    summary = `${r.products} products · ${r.units} units in stock · ${r.open_pos} open purchase orders`
  } catch (e) {
    error = "Could not reach the database: " + (e instanceof Error ? e.message : String(e))
  }

  // Repair tickets: open ones only (deleted tickets in Trash are not counted).
  let tickets = ""
  if (!error) {
    try {
      const counts = await ticketCounts()
      tickets = `${counts.open} open repair tickets` + (counts.trash ? ` · ${counts.trash} in Trash` : "")
    } catch {
      // The rest of the home page still works without the ticket count.
    }
  }

  return (
    <Shell title="Evertrail" error={error}>
      {summary ? (
        <p className="mb-6 text-sm text-neutral-700">
          {tickets ? (
            <>
              {tickets}
              <br />
            </>
          ) : null}
          {summary}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        {CARDS.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="block rounded-lg border border-neutral-300 p-4 hover:bg-neutral-50"
          >
            <span className="block text-lg font-semibold">{card.title}</span>
            <span className="block text-sm text-neutral-700">{card.text}</span>
          </Link>
        ))}
      </div>
    </Shell>
  )
}
