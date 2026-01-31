import { api } from '../../api/client';
import { Comment, PaginatedResult, Ticket, TicketPriority, TicketStatus } from './types';

export interface TicketListFilters {
  q?: string;
  status?: TicketStatus | '';
  priority?: TicketPriority | '';
  sort?: 'createdAt_desc' | 'createdAt_asc';
  page: number;
  limit: number;
}

export async function fetchTickets(filters: TicketListFilters) {
  const params: any = {
    page: filters.page,
    limit: filters.limit,
    sort: filters.sort ?? 'createdAt_desc',
  };
  if (filters.q) params.q = filters.q;
  if (filters.status) params.status = filters.status;
  if (filters.priority) params.priority = filters.priority;

  const res = await api.get<PaginatedResult<Ticket>>('/tickets', { params });
  return res.data;
}

export async function fetchTicket(id: string) {
  const res = await api.get<Ticket>(`/tickets/${id}`);
  return res.data;
}

export async function createTicket(input: {
  title: string;
  description: string;
  priority: TicketPriority;
}) {
  const res = await api.post<Ticket>('/tickets', {
    ...input,
  });
  return res.data;
}

export async function updateTicketStatus(id: string, status: TicketStatus) {
  const res = await api.patch<Ticket>(`/tickets/${id}`, { status });
  return res.data;
}

export async function fetchComments(ticketId: string, page: number, limit: number) {
  const res = await api.get<PaginatedResult<Comment>>(`/tickets/${ticketId}/comments`, {
    params: { page, limit },
  });
  return res.data;
}

export async function createComment(ticketId: string, input: { authorName: string; message: string }) {
  const res = await api.post<Comment>(`/tickets/${ticketId}/comments`, input);
  return res.data;
}

