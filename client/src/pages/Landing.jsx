import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckSquare, Sparkles, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/taskHelpers';

const PREVIEW_COLUMNS = [
  {
    title: 'To do',
    dotClass: 'bg-status-todo border border-border',
    cards: [
      { title: 'Submit quarterly expense report', priority: 'High', priorityClass: 'bg-[#F5DDD4] text-[#8E472B]', due: 'Overdue', overdue: true, tag: 'work' },
      { title: 'Plan weekend grocery list', priority: 'Low', priorityClass: 'bg-[#E3EAE0] text-[#455640]', due: 'Dec 24', overdue: false, tag: 'personal' },
    ],
  },
  {
    title: 'In progress',
    dotClass: 'bg-status-progress border border-border',
    cards: [
      { title: 'Review API security checklist', priority: 'High', priorityClass: 'bg-[#F5DDD4] text-[#8E472B]', due: 'Dec 23', overdue: false, tag: 'engineering' },
      { title: 'Draft React Kanban layout', priority: 'Medium', priorityClass: 'bg-[#F7E6C4] text-[#7D5718]', due: 'Dec 25', overdue: false, tag: 'design' },
    ],
  },
  {
    title: 'Done',
    dotClass: 'bg-status-done border border-border',
    cards: [
      { title: 'Set up MongoDB database', priority: 'Medium', priorityClass: 'bg-[#F7E6C4] text-[#7D5718]', due: 'Dec 18', overdue: false, tag: 'engineering' },
    ],
  },
];

export default function Landing() {
  const { isAuthenticated, demoLogin } = useAuth();
  const navigate = useNavigate();
  const [demoLoading, setDemoLoading] = useState(false);

  useEffect(() => {
    document.title = 'TaskFlow — Plan your work, track your progress';
    api.get('/health').catch(() => {});
  }, []);

  async function handleDemo() {
    setDemoLoading(true);
    try {
      await demoLogin();
      toast.success('Welcome to the TaskFlow demo!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not start demo'));
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream text-ink">
      <header className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-sidebar flex items-center justify-center text-cream">
            <CheckSquare className="w-5 h-5" />
          </div>
          <span className="font-serif text-2xl font-bold tracking-tight">TaskFlow</span>
        </Link>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link to="/dashboard" className="tf-btn-primary">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-muted hover:text-ink px-3 py-2">
                Log in
              </Link>
              <Link to="/register" className="tf-btn-primary">
                Get started
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="max-w-2xl mx-auto text-center space-y-5">
          <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight leading-tight text-ink">
            Plan your work, track your progress
          </h1>
          <p className="text-base sm:text-lg text-muted leading-relaxed">
            A calm, focused personal task manager with a drag-and-drop Kanban board,
            due-date tracking, and clear daily insights.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link to="/register" className="tf-btn-primary w-full sm:w-auto px-6 py-3 text-base">
              <span>Get started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleDemo}
              disabled={demoLoading}
              className="tf-btn-secondary w-full sm:w-auto px-6 py-3 text-base"
            >
              <Sparkles className="w-4 h-4 text-sage" />
              <span>{demoLoading ? 'Loading demo…' : 'Try the demo'}</span>
            </button>
          </div>
        </div>

        {/* Board Preview */}
        <section aria-label="Board preview" className="mt-14 tf-card p-4 sm:p-6 bg-white/80">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-border">
            <span className="font-serif text-lg font-semibold">Board preview</span>
            <span className="text-xs text-muted">Drag cards across columns</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PREVIEW_COLUMNS.map((col) => (
              <div key={col.title} className="rounded-card bg-cream/70 border border-border p-3.5 space-y-3">
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${col.dotClass}`} />
                  <h2 className="font-sans text-sm font-semibold">{col.title}</h2>
                </div>
                <div className="space-y-2.5">
                  {col.cards.map((card) => (
                    <div key={card.title} className="tf-card p-3.5 space-y-2.5">
                      <p className="text-sm font-medium leading-snug">{card.title}</p>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className={`px-2 py-0.5 rounded-full font-medium ${card.priorityClass}`}>
                          {card.priority}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 ${
                            card.overdue ? 'text-terracotta font-semibold' : 'text-muted'
                          }`}
                        >
                          <Calendar className="w-3 h-3" />
                          {card.due}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-cream border border-border text-muted">
                          #{card.tag}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-6 text-center text-sm text-muted">
        <a
          href="https://aliya-almas.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-ink underline underline-offset-4 transition"
        >
          Built by Aliya Almas
        </a>
      </footer>
    </div>
  );
}
