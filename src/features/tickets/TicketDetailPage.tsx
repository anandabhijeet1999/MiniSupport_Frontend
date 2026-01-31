import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import {
  createComment,
  fetchComments,
  fetchTicket,
  updateTicketStatus,
} from './api';
import { Comment, TicketPriority, TicketStatus } from './types';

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

const COMMENTS_PAGE_SIZE = 5;

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [commentsPage, setCommentsPage] = useState(1);
  const [authorName, setAuthorName] = useState('');
  const [message, setMessage] = useState('');
  const [formErrors, setFormErrors] = useState<{ authorName?: string; message?: string }>({});

  if (!id) {
    navigate('/');
    return null;
  }

  const ticketQuery = useQuery({
    queryKey: ['ticket', id],
    queryFn: () => fetchTicket(id),
  });

  const commentsQuery = useQuery({
    queryKey: ['ticketComments', id, commentsPage],
    queryFn: () => fetchComments(id, commentsPage, COMMENTS_PAGE_SIZE),
    keepPreviousData: true,
  });

  const updateStatusMutation = useMutation({
    mutationFn: (status: TicketStatus) => updateTicketStatus(id, status),
    onSuccess: (updated) => {
      queryClient.setQueryData(['ticket', id], updated);
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: (input: { authorName: string; message: string }) =>
      createComment(id, input),
    onSuccess: (comment: Comment) => {
      setAuthorName('');
      setMessage('');
      setFormErrors({});
      queryClient.invalidateQueries({ queryKey: ['ticketComments', id] });
    },
  });

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as TicketStatus;
    if (!ticketQuery.data || ticketQuery.data.status === newStatus) return;
    updateStatusMutation.mutate(newStatus);
  };

  const validateCommentForm = () => {
    const errors: { authorName?: string; message?: string } = {};
    if (!authorName.trim()) {
      errors.authorName = 'Author name is required';
    }
    if (!message.trim()) {
      errors.message = 'Message is required';
    } else if (message.length > 500) {
      errors.message = 'Message must be at most 500 characters';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitComment = (e: FormEvent) => {
    e.preventDefault();
    if (!validateCommentForm()) return;
    addCommentMutation.mutate({ authorName: authorName.trim(), message: message.trim() });
  };

  return (
    <div className="stack">
      <div className="card">
        {ticketQuery.isLoading && <p className="muted">Loading ticket...</p>}
        {ticketQuery.isError && (
          <p className="field-error" role="alert">
            Failed to load ticket.
          </p>
        )}
        {ticketQuery.data && (
          <>
            <div className="card-header">
              <div>
                <h1 className="card-title">{ticketQuery.data.title}</h1>
                <p className="muted">
                  Created {formatDate(ticketQuery.data.createdAt)} · Last updated{' '}
                  {formatDate(ticketQuery.data.updatedAt)}
                </p>
              </div>
            </div>

            <div className="stack">
              <div className="stack-row">
                <span className={statusTagClass(ticketQuery.data.status)}>
                  {ticketQuery.data.status}
                </span>
                <span className={priorityTagClass(ticketQuery.data.priority)}>
                  {ticketQuery.data.priority} priority
                </span>
              </div>

              <section aria-labelledby="ticket-description-heading">
                <h2 id="ticket-description-heading" className="field-label">
                  Description
                </h2>
                <p>{ticketQuery.data.description}</p>
              </section>

              <section aria-labelledby="ticket-status-heading">
                <h2 id="ticket-status-heading" className="field-label">
                  Update status
                </h2>
                <div className="stack-row">
                  <select
                    aria-label="Ticket status"
                    className="field-select"
                    value={ticketQuery.data.status}
                    onChange={handleStatusChange}
                    disabled={updateStatusMutation.isPending}
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                  {updateStatusMutation.isPending && (
                    <span className="muted">Updating status...</span>
                  )}
                  {updateStatusMutation.isError && (
                    <span className="field-error" role="alert">
                      Failed to update status.
                    </span>
                  )}
                </div>
              </section>
            </div>
          </>
        )}
      </div>

      <div className="card">
        <section aria-labelledby="comments-heading" className="stack">
          <div className="card-header">
            <h2 id="comments-heading" className="card-title">
              Comments
            </h2>
          </div>

          {commentsQuery.isLoading && <p className="muted">Loading comments...</p>}
          {commentsQuery.isError && (
            <p className="field-error" role="alert">
              Failed to load comments.
            </p>
          )}

          {commentsQuery.data && commentsQuery.data.items.length === 0 && (
            <p className="muted">No comments yet. Be the first to comment.</p>
          )}

          {commentsQuery.data && commentsQuery.data.items.length > 0 && (
            <>
              <div aria-label="Comments list">
                {commentsQuery.data.items.map((comment: Comment) => (
                  <article key={comment.id} className="comment">
                    <div className="comment-author">{comment.authorName}</div>
                    <div className="comment-meta">
                      {formatDate(comment.createdAt)}
                    </div>
                    <div className="comment-message">{comment.message}</div>
                  </article>
                ))}
              </div>
              <div className="pagination" aria-label="Comments pagination">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setCommentsPage((p) => Math.max(1, p - 1))}
                  disabled={commentsPage <= 1}
                >
                  Previous
                </button>
                <span>
                  Page {commentsQuery.data.page} of {commentsQuery.data.totalPages || 1}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() =>
                    setCommentsPage((p) =>
                      commentsQuery.data && p < commentsQuery.data.totalPages ? p + 1 : p,
                    )
                  }
                  disabled={
                    !commentsQuery.data ||
                    commentsQuery.data.page >= commentsQuery.data.totalPages
                  }
                >
                  Next
                </button>
              </div>
            </>
          )}
        </section>
      </div>

      <div className="card">
        <section aria-labelledby="add-comment-heading">
          <h2 id="add-comment-heading" className="card-title">
            Add a comment
          </h2>
          <form onSubmit={handleSubmitComment} className="stack">
            <div className="field-group">
              <label className="field-label" htmlFor="authorName">
                Your name
              </label>
              <input
                id="authorName"
                className="field-input"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
              />
              {formErrors.authorName && (
                <span className="field-error" role="alert">
                  {formErrors.authorName}
                </span>
              )}
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="message">
                Message
              </label>
              <textarea
                id="message"
                className="field-textarea"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              {formErrors.message && (
                <span className="field-error" role="alert">
                  {formErrors.message}
                </span>
              )}
            </div>

            {addCommentMutation.isError && (
              <span className="field-error" role="alert">
                Failed to add comment.
              </span>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={addCommentMutation.isPending}
            >
              {addCommentMutation.isPending ? 'Submitting...' : 'Submit comment'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

