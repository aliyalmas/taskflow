import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckSquare, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/taskHelpers';

export default function Register() {
  useEffect(() => {
    document.title = 'Sign up — TaskFlow';
  }, []);
  const { register, demoLogin } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  function validate() {
    const next = {};
    const trimmedName = name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 50) {
      next.name = 'Name must be between 2 and 50 characters';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address';
    }
    if (password.length < 8) {
      next.password = 'Password must be at least 8 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      toast.success('Account created!');
      navigate('/dashboard');
    } catch (err) {
      const msg = getErrorMessage(err, 'Could not create account');
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemo() {
    setDemoLoading(true);
    try {
      await demoLogin();
      toast.success('Signed in as Demo User');
      navigate('/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not start demo'));
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-cream px-4 py-10">
      <Link to="/" className="flex items-center gap-2.5 mb-8">
        <div className="w-9 h-9 rounded-lg bg-sidebar flex items-center justify-center text-cream">
          <CheckSquare className="w-5 h-5" />
        </div>
        <span className="font-serif text-2xl font-bold tracking-tight">TaskFlow</span>
      </Link>

      <div className="tf-card w-full max-w-md p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="font-serif text-2xl font-bold">Create your account</h1>
          <p className="text-sm text-muted mt-1">Start organizing your tasks in seconds.</p>
        </div>

        {serverError && (
          <div className="rounded-lg border border-terracotta/40 bg-[#F5DDD4]/50 px-3.5 py-2.5 text-sm text-[#8E472B]">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="register-name" className="block text-sm font-medium mb-1">
              Name
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
              className="tf-input"
            />
            {errors.name && <p className="text-xs text-terracotta mt-1">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="register-email" className="block text-sm font-medium mb-1">
              Email
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="tf-input"
            />
            {errors.email && <p className="text-xs text-terracotta mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="register-password" className="block text-sm font-medium mb-1">
              Password
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="tf-input"
            />
            {errors.password && <p className="text-xs text-terracotta mt-1">{errors.password}</p>}
          </div>

          <button type="submit" disabled={submitting} className="tf-btn-primary w-full">
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-border" />
          <span className="mx-3 text-xs text-muted uppercase">or</span>
          <div className="flex-grow border-t border-border" />
        </div>

        <button
          type="button"
          onClick={handleDemo}
          disabled={demoLoading}
          className="tf-btn-secondary w-full"
        >
          <Sparkles className="w-4 h-4 text-sage" />
          <span>{demoLoading ? 'Loading demo…' : 'Try the demo'}</span>
        </button>

        <p className="text-center text-sm text-muted">
          Already have an account?{' '}
          <Link to="/login" className="text-sage font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
