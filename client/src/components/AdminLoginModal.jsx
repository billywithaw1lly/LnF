import React, { useState } from 'react';
import { account } from '../lib/appwrite';

const AdminLoginModal = ({ onClose, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await account.createEmailPasswordSession(email, password);
      const user = await account.get();
      // Only allow users with label 'admin'
      if (!user.labels?.includes('admin')) {
        await account.deleteSession('current');
        setError('You do not have admin access.');
        setLoading(false);
        return;
      }
      onLoginSuccess(user);
      onClose();
    } catch (err) {
      setError('Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-sm p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-black text-charcoal-900">Admin Login</h2>
          <button onClick={onClose} className="text-oak-400 hover:text-charcoal-700 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-black uppercase tracking-widest text-charcoal-500 mb-1.5 ml-1">
              Email
            </label>
            <input
              type="email" required placeholder="admin@example.com"
              className="w-full bg-almond-50 border border-oak-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-baltic-400 transition-all"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase tracking-widest text-charcoal-500 mb-1.5 ml-1">
              Password
            </label>
            <input
              type="password" required placeholder="••••••••"
              className="w-full bg-almond-50 border border-oak-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-baltic-400 transition-all"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <p className="text-red-600 text-xs font-bold flex items-center gap-1 ml-1">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </p>
          )}

          <button
            type="submit" disabled={loading}
            className="w-full bg-charcoal-900 hover:bg-charcoal-800 disabled:bg-oak-200 text-white font-black py-4 rounded-2xl transition-all active:scale-95 uppercase tracking-widest text-xs mt-2"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLoginModal;