import { useDeferredValue, useState } from "react";
import { useStaggeredMotion } from "../hooks/useMotion";
import type { Guest, RSVPStatus } from "../types";
import { SectionCard } from "./SectionCard";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { EmptyState } from "./ui/EmptyState";
import { ProgressBar } from "./ui/ProgressBar";

interface GuestSummary {
  total: number;
  yes: number;
  maybe: number;
  no: number;
  invited: number;
}

interface GuestsPanelProps {
  guests: Guest[];
  capacity: number;
  summary: GuestSummary;
  onAddGuest: (name: string, partySize: number) => void;
  onUpdateGuest: (
    guestId: string,
    field: keyof Guest,
    value: string | number
  ) => void;
  onDeleteGuest: (guestId: string) => void;
}

export function GuestsPanel({
  guests,
  capacity,
  summary,
  onAddGuest,
  onUpdateGuest,
  onDeleteGuest
}: GuestsPanelProps) {
  const ref = useStaggeredMotion<HTMLDivElement>([guests.length]);
  const [name, setName] = useState("");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);

  const visibleGuests = guests.filter((guest) =>
    guest.name.toLowerCase().includes(deferredSearch.toLowerCase())
  );
  const usage =
    capacity > 0 ? Math.min(100, ((summary.yes + summary.maybe) / capacity) * 100) : 0;

  return (
    <SectionCard
      title="Guest and Capacity"
      subtitle="Track simple RSVPs, watch your room limit, and stay ahead of crowd surprises."
      className="guest-panel"
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="panel-muted p-4">
          <span className="text-sm text-stone">Confirmed</span>
          <strong className="mt-2 block text-2xl text-ink">{summary.yes}</strong>
        </div>
        <div className="panel-muted p-4">
          <span className="text-sm text-stone">Maybe</span>
          <strong className="mt-2 block text-2xl text-ink">{summary.maybe}</strong>
        </div>
        <div className="panel-muted p-4">
          <span className="text-sm text-stone">Capacity</span>
          <strong className="mt-2 block text-2xl text-ink">{capacity || "-"}</strong>
        </div>
      </div>

      <div className="grid gap-2">
        <ProgressBar
          value={usage}
          tone={summary.yes + summary.maybe > capacity && capacity > 0 ? "danger" : "steady"}
          large
        />
        <p
          className={`text-sm ${
            summary.yes + summary.maybe > capacity && capacity > 0
              ? "text-red-700"
              : "text-stone"
          }`}
        >
          {summary.yes + summary.maybe}/{capacity || "?"} seats currently spoken for
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Add guest name"
        />
        <Button
          variant="primary"
          type="button"
          onClick={() => {
            if (!name.trim()) {
              return;
            }

            onAddGuest(name.trim(), 1);
            setName("");
          }}
        >
          Add guest
        </Button>
      </div>

      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search guests"
      />

      {visibleGuests.length === 0 ? (
        <EmptyState
          title={guests.length === 0 ? "Your guest list starts here" : "No guest matches that search"}
          description={
            guests.length === 0
              ? "Capture invitees early so the event feels real and your venue and catering decisions stay grounded."
              : "Try a different name or clear the search to see everyone again."
          }
        />
      ) : null}

      <div ref={ref} className="grid gap-3">
        {visibleGuests.map((guest) => (
          <article
            key={guest.id}
            data-animate-item
            className="rounded-[24px] border border-ink/10 bg-white/70 p-4"
          >
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_160px_110px]">
              <input
                type="text"
                value={guest.name}
                onChange={(event) =>
                  onUpdateGuest(guest.id, "name", event.target.value)
                }
              />
              <select
                value={guest.status}
                onChange={(event) =>
                  onUpdateGuest(
                    guest.id,
                    "status",
                    event.target.value as RSVPStatus
                  )
                }
              >
                <option value="invited">Invited</option>
                <option value="yes">Yes</option>
                <option value="maybe">Maybe</option>
                <option value="no">No</option>
              </select>
              <input
                type="number"
                min="1"
                value={guest.partySize}
                onChange={(event) =>
                  onUpdateGuest(
                    guest.id,
                    "partySize",
                    Number(event.target.value) || 1
                  )
                }
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge
                tone={
                  guest.status === "yes"
                    ? "success"
                    : guest.status === "maybe"
                      ? "warning"
                      : guest.status === "no"
                        ? "danger"
                        : "neutral"
                }
              >
                {guest.status}
              </Badge>
              <Badge tone="neutral">Party of {guest.partySize}</Badge>
            </div>
            <textarea
              className="mt-3"
              rows={2}
              value={guest.notes}
              onChange={(event) =>
                onUpdateGuest(guest.id, "notes", event.target.value)
              }
              placeholder="Dietary notes, arrival time, anything useful..."
            />
            <Button
              variant="danger"
              type="button"
              onClick={() => onDeleteGuest(guest.id)}
              className="justify-self-start"
            >
              Remove guest
            </Button>
          </article>
        ))}
      </div>
    </SectionCard>
  );
}
