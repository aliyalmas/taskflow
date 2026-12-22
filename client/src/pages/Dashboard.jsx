import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Calendar, AlertCircle, CheckCircle2 } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import TaskModal from '../components/TaskModal';
import {
  STATUS_CONFIG,
  PRIORITY_CONFIG,
  formatDueDate,
  getErrorMessage,
  getGreeting,
  isOverdue,
} from '../utils/taskHelpers';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [dueSoonTasks, setDueSoonTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, tasksRes] = await Promise.all([
        api.get('/tasks/stats'),
        api.get('/tasks', { params: { sort: 'dueDate' } }),
      ]);
      setStats(statsRes.data);
      const openWithDue = (tasksRes.data.tasks || [])
        .filter((t) => t.status !== 'done' && t.dueDate)
        .slice(0, 6);
      setDueSoonTasks(openWithDue);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load dashboard'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Dashboard — TaskFlow';
    fetchDashboard();
  }, [fetchDashboard]);

  const chartData = useMemo(() => {
    if (!stats?.counts) return [];
    return [
      { name: 'To do', value: stats.counts.todo || 0, color: STATUS_CONFIG.todo.hex },
      { name: 'In progress', value: stats.counts['in-progress'] || 0, color: STATUS_CONFIG['in-progress'].hex },
      { name: 'Done', value: stats.counts.done || 0, color: STATUS_CONFIG.done.hex },
    ].filter((d) => d.value > 0);
  }, [stats]);

  const statCards = [
    { label: 'Total', value: stats?.total ?? 0, accent: 'bg-ink/15' },
    { label: 'To do', value: stats?.counts?.todo ?? 0, accent: 'bg-status-todo' },
    { label: 'In progress', value: stats?.counts?.['in-progress'] ?? 0, accent: 'bg-status-progress' },
    { label: 'Done', value: stats?.counts?.done ?? 0, accent: 'bg-status-done' },
  ];

  function openNewTask() {
    setSelectedTask(null);
    setModalOpen(true);
  }

  function openEditTask(task) {
    setSelectedTask(task);
    setModalOpen(true);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">
            {getGreeting()}, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="text-sm text-muted mt-1">
            Here&apos;s an overview of your tasks and upcoming deadlines.
          </p>
        </div>

        <button type="button" onClick={openNewTask} className="tf-btn-primary self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          <span>New task</span>
        </button>
      </div>

      {/* Stat Cards */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="tf-card p-5 animate-pulse space-y-3">
              <div className="h-3 w-16 bg-border rounded" />
              <div className="h-8 w-12 bg-border rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <div key={card.label} className="tf-card p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted">{card.label}</span>
                <span className={`w-3 h-3 rounded-full ${card.accent}`} />
              </div>
              <p className="font-serif text-3xl font-bold mt-2">{card.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Main Content Grid */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="tf-card p-6 h-80 animate-pulse bg-white/70" />
          <div className="tf-card p-6 h-80 animate-pulse bg-white/70" />
        </div>
      ) : stats?.total === 0 ? (
        <div className="tf-card p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-status-done mx-auto flex items-center justify-center text-sage">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="font-serif text-xl font-bold">No tasks yet</h2>
            <p className="text-sm text-muted max-w-sm mx-auto">
              Create your first task to start tracking progress on your dashboard and Kanban board.
            </p>
          </div>
          <button type="button" onClick={openNewTask} className="tf-btn-primary">
            <Plus className="w-4 h-4" />
            <span>Add your first task</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Donut Chart */}
          <section className="tf-card p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-xl font-bold">Tasks by status</h2>
              {stats?.overdue > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-terracotta bg-[#F5DDD4]/60 px-2.5 py-1 rounded-full">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {stats.overdue} overdue
                </span>
              )}
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={86}
                    paddingAngle={3}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  >
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E6DCCF',
                      borderRadius: '10px',
                      fontSize: '13px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-xs text-muted">
              {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                <div key={key} className="flex items-center gap-1.5">
                  <span className={`w-3 h-3 rounded-full ${cfg.bgClass} border border-border`} />
                  <span>
                    {cfg.label} ({stats?.counts?.[key] ?? 0})
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Due Soon List */}
          <section className="tf-card p-6 flex flex-col">
            <h2 className="font-serif text-xl font-bold mb-4">Due soon</h2>

            {dueSoonTasks.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-8 text-sm text-muted">
                <Calendar className="w-8 h-8 mb-2 text-muted/60" />
                <p>No upcoming due dates right now.</p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {dueSoonTasks.map((task) => {
                  const overdue = isOverdue(task.dueDate, task.status);
                  const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;
                  return (
                    <li key={task._id}>
                      <button
                        type="button"
                        onClick={() => openEditTask(task)}
                        className="w-full py-3 px-2 -mx-2 rounded-lg flex items-center justify-between gap-3 text-left hover:bg-cream/80 transition"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{task.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${priority.badgeClass}`}
                            >
                              {priority.label}
                            </span>
                            {task.tag && (
                              <span className="text-xs text-muted truncate">#{task.tag}</span>
                            )}
                          </div>
                        </div>
                        <span
                          className={`text-xs shrink-0 inline-flex items-center gap-1 ${
                            overdue ? 'text-terracotta font-semibold' : 'text-muted'
                          }`}
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          {overdue ? `Overdue (${formatDueDate(task.dueDate)})` : formatDueDate(task.dueDate)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        task={selectedTask}
        onSaved={fetchDashboard}
        onDeleted={fetchDashboard}
      />
    </div>
  );
}
