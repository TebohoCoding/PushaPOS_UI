import {
  CheckCheck,
  ChefHat,
  CircleDotDashed,
  Flame,
  Layers3,
  TimerReset,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getKitchenTickets } from "@/lib/queries";
import { formatTime } from "@/lib/utils";
import type { KitchenTicket } from "@/types";

const columns: Array<{
  status: KitchenTicket["status"];
  title: string;
  description: string;
  icon: typeof ChefHat;
  accent: "brand" | "warning" | "success";
}> = [
  {
    status: "new",
    title: "New",
    description: "Fresh tickets waiting for kitchen acceptance.",
    icon: CircleDotDashed,
    accent: "brand",
  },
  {
    status: "preparing",
    title: "Preparing",
    description: "Orders actively being worked by the line.",
    icon: Flame,
    accent: "warning",
  },
  {
    status: "ready",
    title: "Ready",
    description: "Orders plated and ready for pass-off.",
    icon: CheckCheck,
    accent: "success",
  },
];

export function KitchenKDSPage() {
  const [tickets, setTickets] = useState<KitchenTicket[]>([]);
  const [ticketStatuses, setTicketStatuses] = useState<Record<string, KitchenTicket["status"]>>({});

  useEffect(() => {
    void getKitchenTickets().then(setTickets);
  }, []);

  const hydratedTickets = useMemo(
    () =>
      tickets.map((ticket) => ({
        ...ticket,
        status: ticketStatuses[ticket.id] ?? ticket.status,
      })),
    [ticketStatuses, tickets],
  );

  function moveTicket(ticketId: string, status: KitchenTicket["status"], label: string) {
    setTicketStatuses((current) => ({ ...current, [ticketId]: status }));
    toast.success(label);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        actions={<Badge variant="brand">{hydratedTickets.length} tickets in view</Badge>}
        description="A focused kitchen board for triaging new tickets, monitoring prep, and marking dishes ready."
        eyebrow="Kitchen display system"
        title="Pass & prep board"
      />

      <section className="grid gap-6 xl:grid-cols-3">
        {columns.map((column) => {
          const columnTickets = hydratedTickets.filter(
            (ticket) => ticket.status === column.status,
          );

          return (
            <Card className="min-h-[640px]" key={column.status}>
              <CardHeader className="border-b border-border/80">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-2xl">
                      <column.icon className="size-5 text-brand" />
                      {column.title}
                    </CardTitle>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {column.description}
                    </p>
                  </div>
                  <Badge variant={column.accent}>{columnTickets.length}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 p-4">
                {columnTickets.length === 0 ? (
                  <EmptyState
                    className="border-0 bg-transparent shadow-none"
                    description="Tickets will land here automatically when this status becomes active."
                    icon={column.icon}
                    title={`No ${column.title.toLowerCase()} tickets`}
                  />
                ) : (
                  columnTickets.map((ticket) => (
                    <div
                      className="rounded-[28px] border border-border bg-white/85 p-5 shadow-sm"
                      key={ticket.id}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                            Ticket {ticket.ticketNumber}
                          </p>
                          <h2 className="mt-2 text-2xl font-semibold">
                            {ticket.orderNumber || "Order pending"}
                          </h2>
                        </div>
                        <Badge variant="outline">{ticket.stationName || "Kitchen"}</Badge>
                      </div>

                      <div className="mt-5 space-y-3 rounded-[24px] bg-muted/35 p-4">
                        {ticket.itemNames.map((itemName) => (
                          <div className="flex items-center gap-3" key={`${ticket.id}-${itemName}`}>
                            <div className="size-2 rounded-full bg-brand" />
                            <p className="font-medium">{itemName}</p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {ticket.courseNumber ? (
                          <Badge variant="brand">
                            <Layers3 className="mr-1 size-3" />
                            Course {ticket.courseNumber}
                          </Badge>
                        ) : null}
                        <Badge variant="outline">
                          <TimerReset className="mr-1 size-3" />
                          {formatTime(ticket.sentAt)}
                        </Badge>
                      </div>

                      {ticket.notes ? (
                        <div className="mt-4 rounded-[22px] border border-warning/20 bg-warning/10 p-4 text-sm text-warning">
                          {ticket.notes}
                        </div>
                      ) : null}

                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        {ticket.status === "new" ? (
                          <>
                            <Button
                              onClick={() =>
                                moveTicket(ticket.id, "preparing", "Ticket accepted and moved to preparing.")
                              }
                              variant="secondary"
                            >
                              Accept
                            </Button>
                            <Button
                              onClick={() =>
                                moveTicket(ticket.id, "preparing", "Ticket marked as preparing.")
                              }
                            >
                              Mark Preparing
                            </Button>
                          </>
                        ) : null}

                        {ticket.status === "preparing" ? (
                          <>
                            <Button
                              onClick={() =>
                                moveTicket(ticket.id, "preparing", "Ticket remains in active prep.")
                              }
                              variant="secondary"
                            >
                              Mark Preparing
                            </Button>
                            <Button
                              onClick={() =>
                                moveTicket(ticket.id, "ready", "Ticket marked ready for pass.")
                              }
                            >
                              Mark Ready
                            </Button>
                          </>
                        ) : null}

                        {ticket.status === "ready" ? (
                          <>
                            <Button
                              onClick={() =>
                                moveTicket(ticket.id, "preparing", "Ticket moved back to preparing.")
                              }
                              variant="secondary"
                            >
                              Mark Preparing
                            </Button>
                            <Button
                              onClick={() => moveTicket(ticket.id, "ready", "Ticket confirmed ready.")}
                            >
                              Mark Ready
                            </Button>
                          </>
                        ) : null}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          );
        })}
      </section>
    </div>
  );
}

