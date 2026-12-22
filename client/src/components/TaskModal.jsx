import { useEffect, useId, useRef, useState } from 'react';
import { X, Trash2, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/client';
import { getErrorMessage, toDateInputValue } from '../utils/taskHelpers';

const INITIAL_FORM = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
  tag: '',
};

export default function TaskModal({ isOpen, onClose, task, defaultStatus = 'todo', onSaved, onDeleted }) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const isEditing = Boolean(task?._id);

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setConfirmDelete(false);
    setErrors({});
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'todo',
        priority: task.priority || 'medium',
        dueDate: toDateInputValue(task.dueDate),
        tag: task.tag || '',
      });
    } else {
      setForm({
        ...INITIAL_FORM,
        status: defaultStatus,
      });
    }
  }, [isOpen, task, defaultStatus]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  function validate() {
    const nextErrors = {};
    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      nextErrors.title = 'Title is required';
    } else if (trimmedTitle.length > 100) {
      nextErrors.title = 'Title must be at most 100 characters';
    }
    if (form.description.length > 1000) {
      nextErrors.description = 'Description must be at most 1000 characters';
    }
    if (form.tag.trim().length > 30) {
      nextErrors.tag = 'Tag must be at most 30 characters';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        status: form.status,
        priority: form.priority,
        dueDate: form.dueDate ? new Date(`${form.dueDate}T12:00:00`).toISOString() : null,
        tag: form.tag.trim(),
      };

      if (isEditing) {
        const { data } = await api.put(`/tasks/${task._id}`, payload);
        toast.success('Task updated');
        onSaved?.(data.task, true);
      } else {
        const { data } = await api.post('/tasks', payload);
        toast.success('Task created');
        onSaved?.(data.task, false);
      }
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save task'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!task?._id) return;
    setSubmitting(true);
    try {
      await api.delete(`/tasks/${task._id}`);
      toast.success('Task deleted');
      onDeleted?.(task._id);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete task'));
    } finally {
      setSubmitting(false);
    }
  }

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="backdrop:bg-ink/40 backdrop:backdrop-blur-[1px] bg-transparent p-4 m-auto max-w-lg w-full"
    >
      <div className="tf-card p-5 sm:p-6 w-full text-ink max-h-[90dvh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 id={titleId} className="font-serif text-xl font-bold">
            {isEditing ? 'Edit task' : 'New task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-cream transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="task-title" className="block text-sm font-medium mb-1">
              Title <span className="text-terracotta">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              maxLength={100}
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g., Finalize quarterly roadmap"
              className="tf-input"
              autoFocus
            />
            {errors.title && <p className="text-xs text-terracotta mt-1">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="task-description" className="block text-sm font-medium mb-1">
              Description
            </label>
            <textarea
              id="task-description"
              rows={3}
              maxLength={1000}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Add helpful context or notes…"
              className="tf-input resize-none"
            />
            {errors.description && (
              <p className="text-xs text-terracotta mt-1">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="task-status" className="block text-sm font-medium mb-1">
                Status
              </label>
              <select
                id="task-status"
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                className="tf-input"
              >
                <option value="todo">To do</option>
                <option value="in-progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div>
              <label htmlFor="task-priority" className="block text-sm font-medium mb-1">
                Priority
              </label>
              <select
                id="task-priority"
                value={form.priority}
                onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                className="tf-input"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="task-dueDate" className="block text-sm font-medium mb-1">
                Due date
              </label>
              <input
                id="task-dueDate"
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                className="tf-input"
              />
            </div>

            <div>
              <label htmlFor="task-tag" className="block text-sm font-medium mb-1">
                Tag
              </label>
              <input
                id="task-tag"
                type="text"
                maxLength={30}
                value={form.tag}
                onChange={(e) => setForm((f) => ({ ...f, tag: e.target.value }))}
                placeholder="e.g., work, design"
                className="tf-input"
              />
              {errors.tag && <p className="text-xs text-terracotta mt-1">{errors.tag}</p>}
            </div>
          </div>

          {confirmDelete ? (
            <div className="rounded-lg border border-terracotta/40 bg-[#F5DDD4]/40 p-3.5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-medium text-terracotta">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Delete this task permanently?</span>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  disabled={submitting}
                  className="tf-btn-secondary py-1.5 px-3 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-terracotta px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Deleting…' : 'Confirm delete'}</span>
                </button>
              </div>
            </div>
          ) : null}

          <div className="flex items-center justify-between pt-2 border-t border-border">
            {isEditing ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-terracotta hover:underline disabled:opacity-60"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2.5">
              <button type="button" onClick={onClose} className="tf-btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="tf-btn-primary">
                {submitting ? 'Saving…' : isEditing ? 'Save changes' : 'Create task'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </dialog>
  );
}
