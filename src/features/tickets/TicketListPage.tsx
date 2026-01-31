import { FormEvent, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { fetchTickets, TicketListFilters } from './api';
import { TicketPriority, TicketStatus } from './types';

const DEFAULT_FILTERS: TicketListFilters = {
  q: '',
  status: '',
  priority: '',
  sort: 'createdAt_desc',
  page: 1,
  limit: 10,
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString();
}

function statusTagClass(status: TicketStatus) {
  if (status === 'OPEN') return 'tag tag-open';
  if (status === 'IN_PROGRESS') return 'tag tag-in-progress';
  return 'tag tag-resolved';
}

function priorityTagClass(priority: TicketPriority) {
  if (priority === 'LOW') return 'tag tag-low';
  if (priority === 'MEDIUM') return 'tag tag-medium';
  return 'tag tag-high';
}

export default function TicketListPage() {
  const [filters, setFilters] = useState<TicketListFilters>(DEFAULT_FILTERS);
  const [searchInput, setSearchInput] = useState(filters.q ?? '');

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['tickets', filters],
    queryFn: () => fetchTickets(filters),
    keepPreviousData: true,
  });

  const onSubmitSearch = (e: FormEvent) => {
    e.preventDefault();
    setFilters((prev) => ({ ...prev, q: searchInput, page: 1 }));
  };

  const handleFilterChange = (patch: Partial<TicketListFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch, page: patch.page ?? prev.page }));
  };

  const hasItems = data && data.items.length > 0;

  return (
    <div className="card" aria-labelledby="tickets-heading">
      <div className="card-header">
        <h1 id="tickets-heading" className="card-title">
          Tickets
        </h1>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          Refresh
        </button>
      </div>

      <form onSubmit={onSubmitSearch} className="tickets-toolbar" aria-label="Tickets filters">
        <div className="field-group" style={{ flex: '1 1 200px' }}>
          <label className="field-label" htmlFor="search">
            Search
          </label>
          <input
            id="search"
            className="field-input"
            type="search"
            placeholder="Search by title or description"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="status">
            Status
          </label>
          <select
            id="status"
            className="field-select"
            value={filters.status}
            onChange={(e) =>
              handleFilterChange({ status: (e.target.value || '') as TicketStatus | '' })
            }
          >
            <option value="">All</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="priority">
            Priority
          </label>
          <select
            id="priority"
            className="field-select"
            value={filters.priority}
            onChange={(e) =>
              handleFilterChange({ priority: (e.target.value || '') as TicketPriority | '' })
            }
          >
            <option value="">All</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="sort">
            Sort by created
          </label>
          <select
            id="sort"
            className="field-select"
            value={filters.sort}
            onChange={(e) =>
              handleFilterChange({
                sort: e.target.value as 'createdAt_asc' | 'createdAt_desc',
              })
            }
          >
            <option value="createdAt_desc">Newest first</option>
            <option value="createdAt_asc">Oldest first</option>
          </select>
        </div>

        <div className="field-group" style={{ alignSelf: 'flex-end' }}>
          <button type="submit" className="btn btn-primary">
            Apply
          </button>
        </div>
      </form>

      {isLoading && <p className="muted">Loading tickets...</p>}
      {isError && (
        <p className="field-error" role="alert">
          Failed to load tickets.
        </p>
      )}

      {!isLoading && !hasItems && !isError && (
        <p className="muted">No tickets found. Try adjusting your filters or create a new ticket.</p>
      )}

      {hasItems && data && (
        <>
          <table className="tickets-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((ticket) => (
                <tr key={ticket.id}>
                  <td>
                    <Link to={`/tickets/${ticket.id}`}>{ticket.title}</Link>
                  </td>
                  <td>
                    <span className={statusTagClass(ticket.status)}>{ticket.status}</span>
                  </td>
                  <td>
                    <span className={priorityTagClass(ticket.priority)}>{ticket.priority}</span>
                  </td>
                  <td className="muted">{formatDate(ticket.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pagination" aria-label="Tickets pagination">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleFilterChange({ page: filters.page - 1 })}
              disabled={filters.page <= 1}
            >
              Previous
            </button>
            <span>
              Page {data.page} of {data.totalPages || 1}
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleFilterChange({ page: filters.page + 1 })}
              disabled={data.page >= data.totalPages}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

