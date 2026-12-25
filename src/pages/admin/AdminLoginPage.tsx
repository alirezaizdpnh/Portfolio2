import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { USE_MOCK_API } from '../../services/api';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState(USE_MOCK_API ? 'admin@portfolio.com' : '');
  const [password, setPassword] = useState(USE_MOCK_API ? 'admin123' : '');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-6">
      <div className="w-full max-w-sm bg-white border border-neutral-200 rounded-xl p-7 shadow-xs space-y-6">
        <div className="space-y-1.5 text-center">
          <div className="w-10 h-10 rounded-lg bg-neutral-900 text-white flex items-center justify-center mx-auto mb-3">
            <Lock className="w-4 h-4" />
          </div>
          <h1 className="text-lg font-semibold text-neutral-900">Portfolio CMS</h1>
          <p className="text-xs text-neutral-500">Sign in to manage case studies and assets</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-700">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@portfolio.com"
              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-700">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
            />
          </div>

          {error && (
            <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 text-sm font-medium rounded-md bg-neutral-900 text-white hover:bg-neutral-800 disabled:opacity-50 transition-colors"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {USE_MOCK_API && (
          <div className="text-[11px] text-neutral-500 bg-neutral-100 rounded-md p-2.5 text-center">
            Local Mock Mode active — Default: <strong>admin@portfolio.com</strong> /{' '}
            <strong>admin123</strong>
          </div>
        )}
      </div>
    </div>
  );
};
