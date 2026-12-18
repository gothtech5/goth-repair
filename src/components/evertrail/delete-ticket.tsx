"use client"

import { useEffect, useState } from "react"
import { useFormStatus } from "react-dom"
import { Trash2 } from "lucide-react"

const redButton =
  "rounded-md bg-red-600 px-5 py-3 text-base font-semibold text-white hover:bg-red-700 active:bg-red-800 disabled:opacity-60"

function ConfirmDelete() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className={redButton + " flex-1"}>
      {pending ? "Deleting..." : "Delete"}
    </button>
  )
}

/**
 * Red trash button for a repair ticket. Asks first, in a box in the middle of the screen
 * (works the same on iPhone, iPad and computer). The ticket goes to Trash, not away for good.
 *
 * `icon` shows just the trash can (for the ticket list); otherwise a full "Delete ticket" button.
 * `back` is the page to return to after deleting.
 * `paidText` is shown when money was already taken, so staff know the payment record is kept.
 */
export function DeleteTicket({
  id,
  ticketNumber,
  back,
  paidText,
  icon = false,
  action,
}: {
  id: string
  ticketNumber: string
  back: string
  paidText?: string
  icon?: boolean
  action: (formData: FormData) => Promise<void>
}) {
  const [asking, setAsking] = useState(false)

  // Escape closes the question.
  useEffect(() => {
    if (!asking) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAsking(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [asking])

  return (
    <>
      {icon ? (
        <button
          type="button"
          onClick={() => setAsking(true)}
          aria-label={`Delete ticket ${ticketNumber}`}
          title="Delete ticket"
          className="inline-flex size-10 items-center justify-center rounded-md text-red-600 hover:bg-red-50 active:bg-red-100"
        >
          <Trash2 className="size-5" aria-hidden="true" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setAsking(true)}
          className={redButton + " inline-flex w-full items-center justify-center gap-2 sm:w-auto"}
        >
          <Trash2 className="size-5" aria-hidden="true" />
          Delete ticket
        </button>
      )}

      {asking ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
          onClick={() => setAsking(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={`delete-ticket-${id}`}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg border-2 border-red-300 bg-white p-5 text-left text-black shadow-xl"
          >
            <p id={`delete-ticket-${id}`} className="text-lg font-semibold text-red-900">
              Are you sure you want to delete this repair ticket?
            </p>
            <p className="mt-2 text-base">
              Ticket <span className="font-mono font-semibold">{ticketNumber}</span> will move to Trash. You can restore
              it from Trash at any time.
            </p>
            {paidText ? (
              <p className="mt-2 rounded-md bg-neutral-100 p-2 text-sm text-neutral-800">
                {paidText} was already paid on this ticket. That payment record is kept and comes back if you restore it.
              </p>
            ) : null}
            <form action={action} className="mt-5 flex gap-3">
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="back" value={back} />
              <button
                type="button"
                autoFocus
                onClick={() => setAsking(false)}
                className="flex-1 rounded-md border border-neutral-400 bg-white px-5 py-3 text-base font-semibold text-black hover:bg-neutral-100"
              >
                Cancel
              </button>
              <ConfirmDelete />
            </form>
          </div>
        </div>
      ) : null}
    </>
  )
}
