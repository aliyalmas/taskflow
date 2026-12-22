/**
 * Return a Date shifted by the given number of days from today.
 */
function daysFromToday(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date;
}

/**
 * Generate 8 sample tasks for the demo user with dates relative to today
 * (including 1 overdue task).
 */
export function buildDemoTasks(ownerId) {
  return [
    {
      title: 'Submit quarterly expense report',
      description: 'Upload receipts and finalize Q4 expense sheet before finance cutoff.',
      status: 'todo',
      priority: 'high',
      dueDate: daysFromToday(-2), // overdue
      tag: 'work',
      order: 0,
      owner: ownerId,
    },
    {
      title: 'Review API security checklist',
      description: 'Audit rate limiting, CORS origins, and JWT expiration settings.',
      status: 'in-progress',
      priority: 'high',
      dueDate: daysFromToday(1),
      tag: 'engineering',
      order: 0,
      owner: ownerId,
    },
    {
      title: 'Plan weekend grocery list',
      description: 'Pick up fresh vegetables, coffee beans, and oat milk.',
      status: 'todo',
      priority: 'low',
      dueDate: daysFromToday(2),
      tag: 'personal',
      order: 1,
      owner: ownerId,
    },
    {
      title: 'Draft React Kanban board layout',
      description: 'Sketch column components for todo, in-progress, and done states.',
      status: 'in-progress',
      priority: 'medium',
      dueDate: daysFromToday(3),
      tag: 'design',
      order: 1,
      owner: ownerId,
    },
    {
      title: 'Book annual dental checkup',
      description: 'Call clinic to confirm morning slot next week.',
      status: 'todo',
      priority: 'medium',
      dueDate: daysFromToday(5),
      tag: 'health',
      order: 2,
      owner: ownerId,
    },
    {
      title: 'Prepare sprint demo slides',
      description: 'Summarize completed backend endpoints and upcoming frontend milestones.',
      status: 'todo',
      priority: 'high',
      dueDate: daysFromToday(7),
      tag: 'work',
      order: 3,
      owner: ownerId,
    },
    {
      title: 'Set up MongoDB local database',
      description: 'Configure connection string and verify Mongoose indexes.',
      status: 'done',
      priority: 'medium',
      dueDate: daysFromToday(-4),
      tag: 'engineering',
      order: 0,
      owner: ownerId,
    },
    {
      title: 'Clean up workspace desk',
      description: 'Organize cables and archive old notebooks.',
      status: 'done',
      priority: 'low',
      dueDate: daysFromToday(-1),
      tag: 'personal',
      order: 1,
      owner: ownerId,
    },
  ];
}
