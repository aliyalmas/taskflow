import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Kanban, User, LogOut, CheckSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/board', label: 'Board', icon: Kanban },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-cream text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-sidebar text-cream px-5 py-6 justify-between">
        <div>
          <div className="flex items-center gap-2.5 px-2 mb-8">
            <div className="w-9 h-9 rounded-lg bg-sage flex items-center justify-center text-white">
              <CheckSquare className="w-5 h-5" />
            </div>
            <span className="font-serif text-2xl font-bold tracking-tight text-cream">
              TaskFlow
            </span>
          </div>

          <nav className="space-y-1.5" aria-label="Main navigation">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-sage text-white shadow-sm'
                      : 'text-cream/80 hover:bg-white/10 hover:text-cream'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="border-t border-white/15 pt-4 space-y-3">
          {user && (
            <div className="px-3">
              <p className="text-sm font-medium text-cream truncate">{user.name}</p>
              <p className="text-xs text-cream/65 truncate">{user.email}</p>
            </div>
          )}
          <button
            type="button"
            onClick={() => logout(true)}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-cream/80 hover:bg-white/10 hover:text-cream transition"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-20 bg-sidebar text-cream px-4 py-3 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-sage flex items-center justify-center text-white">
            <CheckSquare className="w-4 h-4" />
          </div>
          <span className="font-serif text-xl font-bold text-cream">TaskFlow</span>
        </div>
        {user && <span className="text-xs text-cream/75 truncate max-w-[140px]">{user.name}</span>}
      </header>

      {/* Main Content */}
      <main className="flex-1 md:pl-64 pb-20 md:pb-8 min-w-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-sidebar text-cream border-t border-white/15 grid grid-cols-4"
      >
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-2.5 text-[11px] font-medium transition ${
                isActive ? 'text-white bg-white/10' : 'text-cream/75 hover:text-cream'
              }`
            }
          >
            <Icon className="w-5 h-5 mb-0.5" />
            <span>{label}</span>
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => logout(true)}
          className="flex flex-col items-center justify-center py-2.5 text-[11px] font-medium text-cream/75 hover:text-cream transition"
        >
          <LogOut className="w-5 h-5 mb-0.5" />
          <span>Log out</span>
        </button>
      </nav>
    </div>
  );
}
