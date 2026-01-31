import { FormEvent, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createTicket } from './api';
import { TicketPriority } from './types';

interface FormErrors {
  title?: string;
  description?: string;
  priority?: string;
  api?: string;
}

export default function CreateTicketPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('MEDIUM');
  const [errors, setErrors] = useState<FormErrors>({});

  const mutation = useMutation({
    mutationFn: () =>
      createTicket({
        title: title.trim(),
        description: description.trim(),
        priority,
      }),
    onSuccess: (ticket) => {
      navigate(`/tickets/${ticket.id}`);
    },
    onError: () => {
      setErrors((prev) => ({ ...prev, api: 'Failed to create ticket. Please try again.' }));
    },
  });

  const validate = () => {
    const errs: FormErrors = {};
    if (title.trim().length < 5 || title.trim().length > 80) {
      errs.title = 'Title must be between 5 and 80 characters.';
    }
    if (description.trim().length < 20 || description.trim().length > 2000) {
      errs.description = 'Description must be between 20 and 2000 characters.';
    }
    if (!priority) {
      errs.priority = 'Priority is required.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    mutation.mutate();
  };

  return (
    <div className="card">
      <div className="card-header">
        <h1 className="card-title">Create ticket</h1>
      </div>

      <form onSubmit={handleSubmit} className="stack" aria-label="Create ticket form">
        <div className="field-group">
          <label className="field-label" htmlFor="title">
            Title
          </label>
          <input
            id="title"
            className="field-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? 'title-error' : undefined}
          />
          {errors.title && (
            <span id="title-error" className="field-error" role="alert">
              {errors.title}
            </span>
          )}
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            className="field-textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            aria-invalid={!!errors.description}
            aria-describedby={errors.description ? 'description-error' : undefined}
          />
          {errors.description && (
            <span id="description-error" className="field-error" role="alert">
              {errors.description}
            </span>
          )}
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="priority">
            Priority
          </label>
          <select
            id="priority"
            className="field-select"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TicketPriority)}
            aria-invalid={!!errors.priority}
            aria-describedby={errors.priority ? 'priority-error' : undefined}
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
          {errors.priority && (
            <span id="priority-error" className="field-error" role="alert">
              {errors.priority}
            </span>
          )}
        </div>

        {errors.api && (
          <span className="field-error" role="alert">
            {errors.api}
          </span>
        )}

        <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
          {mutation.isPending ? 'Creating...' : 'Create ticket'}
        </button>
      </form>
    </div>
  );
}

