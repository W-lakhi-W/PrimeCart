import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import api from "../../services/api";
import {
  EmptyNotice,
  Panel,
  StatusPill,
} from "../../components/admin/AdminUI";
import { FilterSelect } from "../../components/common/FilterControls";
import { formatAdminDate } from "../../utils/admin";

const ticketStatuses = ["Open", "In Progress", "Resolved"];
const ticketStatusOptions = ticketStatuses.map((status) => ({
  value: status,
  label: status,
}));

const Tickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingTicket, setSavingTicket] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/admin/tickets/")
      .then(({ data }) => {
        if (active) setTickets(data);
      })
      .catch(() => {
        if (active) toast.error("Could not load support tickets.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const changeStatus = async (ticket, nextStatus) => {
    setSavingTicket(ticket.id);
    try {
      const { data } = await api.patch(`/admin/tickets/${ticket.id}/`, {
        status: nextStatus,
      });
      setTickets((current) =>
        current.map((item) => (item.id === data.id ? data : item))
      );
      toast.success("Ticket status updated.");
    } catch {
      toast.error("Could not update ticket.");
    } finally {
      setSavingTicket("");
    }
  };

  return (
    <>
      <Panel title="Support inbox" subtitle={`${tickets.length} tickets`}>
        {loading ? (
          <p className="p-8 text-center text-sm text-content-muted">Loading support inbox...</p>
        ) : tickets.length ? (
          <div className="divide-y divide-divider">
            {tickets.map((ticket) => (
              <article key={ticket.id} className="grid gap-4 px-5 py-5 lg:grid-cols-[minmax(0,1fr)_220px] lg:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-semibold text-content-primary">{ticket.subject}</h2>
                    <StatusPill status={ticket.status} />
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-content-secondary">{ticket.message}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-content-muted">
                    <span>{ticket.userName} · {ticket.userEmail}</span>
                    <span>{formatAdminDate(ticket.created_at)}</span>
                    {ticket.orderId && <span>Order {ticket.orderId}</span>}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-content-muted">Update status</p>
                  <FilterSelect
                    label={`Update status for ${ticket.subject}`}
                    value={ticket.status}
                    options={ticketStatusOptions}
                    disabled={savingTicket === ticket.id}
                    onChange={(nextStatus) => changeStatus(ticket, nextStatus)}
                    className="mt-1.5 w-full"
                  />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyNotice title="Your inbox is clear" message="Customer support requests will show up here." />
        )}
      </Panel>
    </>
  );
};

export default Tickets;
