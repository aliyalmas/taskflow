import { useEffect, useState } from 'react';
import { LogOut, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/taskHelpers';

export default function Profile() {
  useEffect(() => {
    document.title = 'Profile — TaskFlow';
  }, []);
  const { user, updateUser, logout } = useAuth();
  const isDemo = user?.email === 'demo@taskflow.app';

  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function validate() {
    const next = {};
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 50) {
      next.name = 'Name must be between 2 and 50 characters';
    }
    if (password && password.length < 8) {
      next.password = 'New password must be at least 8 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = { name: name.trim() };
      if (password && !isDemo) {
        payload.password = password;
      }

      const { data } = await api.put('/auth/me', payload);
      updateUser(data.user);
      setPassword('');
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update profile'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">Profile</h1>
        <p className="text-sm text-muted mt-1">Manage your account details.</p>
      </div>

      <div className="tf-card p-6 space-y-5">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium mb-1">
              Email
            </label>
            <input
              id="profile-email"
              type="email"
              value={user?.email || ''}
              disabled
              className="tf-input bg-cream/70 text-muted cursor-not-allowed"
            />
          </div>

          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium mb-1">
              Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="tf-input"
            />
            {errors.name && <p className="text-xs text-terracotta mt-1">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="profile-password" className="block text-sm font-medium mb-1">
              New password
            </label>
            <input
              id="profile-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isDemo}
              placeholder={
                isDemo ? 'Demo account password cannot be changed' : 'Leave blank to keep current password'
              }
              className={`tf-input ${isDemo ? 'bg-cream/70 text-muted cursor-not-allowed' : ''}`}
            />
            {errors.password && <p className="text-xs text-terracotta mt-1">{errors.password}</p>}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-border">
            <button type="submit" disabled={saving} className="tf-btn-primary">
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving…' : 'Save changes'}</span>
            </button>

            <button
              type="button"
              onClick={() => logout(true)}
              className="tf-btn-secondary text-terracotta border-terracotta/40 hover:bg-[#F5DDD4]/40"
            >
              <LogOut className="w-4 h-4" />
              <span>Log out</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
