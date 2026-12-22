import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, Plus, Search, SlidersHorizontal, CheckSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/client';
import TaskModal from '../components/TaskModal';
import {
  PRIORITY_CONFIG,
  STATUS_CONFIG,
  formatDueDate,
  getErrorMessage,
  isOverdue,
} from '../utils/taskHelpers';

const COLUMNS = ['todo', 'in-progress', 'done'];

function TaskCardContent({ task }) {
  const overdue = isOverdue(task.dueDate, task.status);
  const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;

  return (
    <div className="space-y-2.5">
      <p className="text-sm font-medium leading-snug text-ink">{task.title}</p>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className={`px-2 py-0.5 rounded-full border font-medium ${priority.badgeClass}`}>
          {priority.label}
        </span>

        {task.dueDate && (
          <span
            className={`inline-flex items-center gap-1 ${
              overdue ? 'text-terracotta font-semibold' : 'text-muted'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            {formatDueDate(task.dueDate)}
          </span>
        )}

        {task.tag && (
          <span className="px-2 py-0.5 rounded-full bg-cream border border-border text-muted">
            #{task.tag}
          </span>
        )}
      </div>
    </div>
  );
}

function SortableTaskCard({ task, onClick }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task._id,
    data: { type: 'task', task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onClick(task)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(task);
        }
      }}
      className={`tf-card p-3.5 cursor-grab active:cursor-grabbing hover:border-sage/60 transition select-none ${
        isDragging ? 'opacity-40' : ''
      }`}
    >
      <TaskCardContent task={task} />
    </div>
  );
}

function KanbanColumn({ status, tasks, onCardClick, onAddTask }) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: { type: 'column', status },
  });
  const cfg = STATUS_CONFIG[status];

  return (
    <section
      ref={setNodeRef}
      aria-label={cfg.label}
      className={`rounded-card border border-border bg-white/60 p-3.5 flex flex-col min-h-[340px] transition ${
        isOver ? 'ring-2 ring-sage/40 bg-white/90' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${cfg.bgClass} border border-border`} />
          <h2 className="font-sans text-sm font-semibold">{cfg.label}</h2>
          <span className="text-xs text-muted bg-cream px-2 py-0.5 rounded-full border border-border">
            {tasks.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onAddTask(status)}
          aria-label={`Add task to ${cfg.label}`}
          className="p-1 rounded-md text-muted hover:text-ink hover:bg-cream transition"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <SortableContext items={tasks.map((t) => t._id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2.5 flex-1">
          {tasks.map((task) => (
            <SortableTaskCard key={task._id} task={task} onClick={onCardClick} />
          ))}
          {tasks.length === 0 && (
            <div className="h-24 rounded-lg border border-dashed border-border flex items-center justify-center text-xs text-muted">
              Drop tasks here
            </div>
          )}
        </div>
      </SortableContext>
    </section>
  );
}

export default function Board() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [sort, setSort] = useState('');

  const [activeTask, setActiveTask] = useState(null);
  const [dragSnapshot, setDragSnapshot] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [defaultStatus, setDefaultStatus] = useState('todo');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (tagFilter.trim()) params.tag = tagFilter.trim();
      if (sort) params.sort = sort;

      const { data } = await api.get('/tasks', { params });
      setTasks(data.tasks || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load tasks'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter, tagFilter, sort]);

  useEffect(() => {
    document.title = 'Board — TaskFlow';
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTasks();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchTasks]);

  const tasksByColumn = useMemo(() => {
    const grouped = { todo: [], 'in-progress': [], done: [] };
    for (const task of tasks) {
      if (grouped[task.status]) {
        grouped[task.status].push(task);
      }
    }
    return grouped;
  }, [tasks]);

  const visibleColumns = statusFilter ? [statusFilter] : COLUMNS;

  function findContainer(id) {
    if (COLUMNS.includes(id)) return id;
    const found = tasks.find((t) => t._id === id);
    return found?.status || null;
  }

  function handleDragStart(event) {
    const dragged = tasks.find((t) => t._id === event.active.id);
    if (dragged) {
      setActiveTask(dragged);
      setDragSnapshot(tasks);
    }
  }

  function handleDragOver(event) {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;
    const activeContainer = findContainer(activeId);
    const overContainer = findContainer(overId);

    if (!activeContainer || !overContainer || activeContainer === overContainer) {
      return;
    }

    setTasks((prev) => {
      const activeIndex = prev.findIndex((t) => t._id === activeId);
      if (activeIndex === -1) return prev;

      const updated = [...prev];
      const moved = { ...updated[activeIndex], status: overContainer };
      updated.splice(activeIndex, 1);

      const overIndex = updated.findIndex((t) => t._id === overId);
      if (overIndex >= 0) {
        updated.splice(overIndex, 0, moved);
      } else {
        updated.push(moved);
      }
      return updated;
    });
  }

  async function handleDragEnd(event) {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) {
      if (dragSnapshot) setTasks(dragSnapshot);
      setDragSnapshot(null);
      return;
    }

    const activeId = active.id;
    const overId = over.id;
    const targetStatus = findContainer(overId) || active.data.current?.task?.status;

    if (!targetStatus) {
      if (dragSnapshot) setTasks(dragSnapshot);
      setDragSnapshot(null);
      return;
    }

    let nextTasks = tasks;
    const activeIndex = tasks.findIndex((t) => t._id === activeId);
    const overIndex = tasks.findIndex((t) => t._id === overId);

    if (activeIndex !== -1 && overIndex !== -1 && activeIndex !== overIndex) {
      nextTasks = arrayMove(tasks, activeIndex, overIndex);
      setTasks(nextTasks);
    }

    const columnTasks = nextTasks.filter((t) => t.status === targetStatus);
    const newOrder = Math.max(
      0,
      columnTasks.findIndex((t) => t._id === activeId)
    );

    const snapshot = dragSnapshot;
    setDragSnapshot(null);

    try {
      await api.patch(`/tasks/${activeId}/move`, {
        status: targetStatus,
        order: newOrder,
      });
    } catch (err) {
      if (snapshot) setTasks(snapshot);
      toast.error(getErrorMessage(err, 'Could not move task'));
    }
  }

  function openNewTask(status = 'todo') {
    setSelectedTask(null);
    setDefaultStatus(status);
    setModalOpen(true);
  }

  function openEditTask(task) {
    setSelectedTask(task);
    setModalOpen(true);
  }

  function handleTaskSaved(savedTask, wasEdit) {
    setTasks((prev) =>
      wasEdit ? prev.map((t) => (t._id === savedTask._id ? savedTask : t)) : [savedTask, ...prev]
    );
  }

  function handleTaskDeleted(deletedId) {
    setTasks((prev) => prev.filter((t) => t._id !== deletedId));
  }

  const hasFilters = Boolean(search || statusFilter || priorityFilter || tagFilter || sort);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">Board</h1>
          <p className="text-sm text-muted mt-1">
            Drag cards to update status, or click any card to edit.
          </p>
        </div>

        <button type="button" onClick={() => openNewTask('todo')} className="tf-btn-primary self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          <span>New task</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="tf-card p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks by title…"
            aria-label="Search tasks"
            className="tf-input pl-9"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="tf-input"
        >
          <option value="">All statuses</option>
          <option value="todo">To do</option>
          <option value="in-progress">In progress</option>
          <option value="done">Done</option>
        </select>

        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="tf-input"
        >
          <option value="">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <div className="flex gap-2">
          <input
            type="text"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            placeholder="Tag…"
            aria-label="Filter by tag"
            className="tf-input min-w-0"
          />
          <select
            aria-label="Sort tasks"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="tf-input min-w-0"
          >
            <option value="">Sort: Default</option>
            <option value="dueDate">Due date</option>
            <option value="priority">Priority</option>
            <option value="createdAt">Newest</option>
          </select>
        </div>
      </div>

      {/* Board Area */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[0, 1, 2].map((col) => (
            <div key={col} className="tf-card p-4 space-y-3 animate-pulse">
              <div className="h-4 w-24 bg-border rounded" />
              <div className="h-20 bg-cream rounded-card" />
              <div className="h-20 bg-cream rounded-card" />
            </div>
          ))}
        </div>
      ) : tasks.length === 0 && !hasFilters ? (
        <div className="tf-card p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-status-done mx-auto flex items-center justify-center text-sage">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="font-serif text-xl font-bold">Your board is empty</h2>
            <p className="text-sm text-muted max-w-sm mx-auto">
              Add your first task to start organizing your workflow across To do, In progress, and Done.
            </p>
          </div>
          <button type="button" onClick={() => openNewTask('todo')} className="tf-btn-primary">
            <Plus className="w-4 h-4" />
            <span>Add your first task</span>
          </button>
        </div>
      ) : tasks.length === 0 && hasFilters ? (
        <div className="tf-card p-8 text-center space-y-3">
          <SlidersHorizontal className="w-8 h-8 text-muted mx-auto" />
          <p className="text-sm font-medium">No tasks match your current filters.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('');
              setPriorityFilter('');
              setTagFilter('');
              setSort('');
            }}
            className="tf-btn-secondary text-xs"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div
            className={`grid grid-cols-1 ${
              visibleColumns.length === 1 ? 'md:grid-cols-1 max-w-md' : 'md:grid-cols-3'
            } gap-4`}
          >
            {visibleColumns.map((colStatus) => (
              <KanbanColumn
                key={colStatus}
                status={colStatus}
                tasks={tasksByColumn[colStatus] || []}
                onCardClick={openEditTask}
                onAddTask={openNewTask}
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask ? (
              <div className="tf-card p-3.5 shadow-lg border-sage rotate-1 w-72">
                <TaskCardContent task={activeTask} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        task={selectedTask}
        defaultStatus={defaultStatus}
        onSaved={handleTaskSaved}
        onDeleted={handleTaskDeleted}
      />
    </div>
  );
}
