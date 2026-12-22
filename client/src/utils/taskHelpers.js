export const STATUS_CONFIG = {
  todo: {
    label: 'To do',
    bgClass: 'bg-status-todo',
    textClass: 'text-ink',
    hex: '#E8DFD3',
  },
  'in-progress': {
    label: 'In progress',
    bgClass: 'bg-status-progress',
    textClass: 'text-ink',
    hex: '#F2D9A6',
  },
  done: {
    label: 'Done',
    bgClass: 'bg-status-done',
    textClass: 'text-ink',
    hex: '#D9E0CF',
  },
};

export const PRIORITY_CONFIG = {
  low: {
    label: 'Low',
    badgeClass: 'bg-[#E3EAE0] text-[#455640] border-[#CBD6C6]',
  },
  medium: {
    label: 'Medium',
    badgeClass: 'bg-[#F7E6C4] text-[#7D5718] border-[#E8D0A0]',
  },
  high: {
    label: 'High',
    badgeClass: 'bg-[#F5DDD4] text-[#8E472B] border-[#E4BFB1]',
  },
};

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function isOverdue(dueDate, status) {
  if (!dueDate || status === 'done') return false;
  return new Date(dueDate) < new Date();
}

export function formatDueDate(dueDate) {
  if (!dueDate) return '';
  const date = new Date(dueDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function toDateInputValue(dueDate) {
  if (!dueDate) return '';
  const date = new Date(dueDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function getErrorMessage(err, fallback = 'Something went wrong') {
  return err?.response?.data?.message || err?.message || fallback;
}
