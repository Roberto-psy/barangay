import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Users,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Search,
  Shield,
  Building,
  UserCheck,
  Phone,
  Mail,
} from 'lucide-react';

interface AccountManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AccountManagerModal: React.FC<AccountManagerModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { users, currentUser, deleteUserAccount } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [accountToDelete, setAccountToDelete] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  const isAdmin = currentUser?.role === 'admin';

  const filteredUsers = users.filter((u) => {
    const term = searchTerm.toLowerCase();
    return (
      u.name.toLowerCase().includes(term) ||
      u.username.toLowerCase().includes(term) ||
      u.barangay.toLowerCase().includes(term) ||
      u.position.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term)
    );
  });

  const handleDeleteConfirm = () => {
    if (!accountToDelete) return;
    const res = deleteUserAccount(accountToDelete);
    if (res.success) {
      setFeedback({
        type: 'success',
        text: 'Barangay account has been deleted successfully from the municipal registry.',
      });
      setAccountToDelete(null);
    } else {
      setFeedback({
        type: 'error',
        text: res.message || 'Unable to delete account.',
      });
    }
  };

  const pendingDeleteUser = users.find((u) => u.id === accountToDelete);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-850">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shadow-xs">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white leading-tight">
                  Barangay Account Management Console
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono border border-amber-500/30">
                  MDRRMO Admin Only
                </span>
              </div>
              <p className="text-xs text-slate-400">
                View all registered barangay accounts, verify credentials, and delete unauthorized or inactive accounts
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`mx-6 mt-4 p-3 rounded-xl text-xs font-medium flex items-center justify-between ${
              feedback.type === 'success'
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
            <button
              onClick={() => setFeedback(null)}
              className="text-xs underline hover:text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Search & Statistics Bar */}
        <div className="p-6 pb-2">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by Barangay name, username, official name, or email..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400 px-2 font-mono">
              <span>Total Accounts:</span>
              <span className="font-bold text-white bg-slate-800 px-2 py-0.5 rounded">
                {users.length}
              </span>
            </div>
          </div>
        </div>

        {/* Table of Accounts */}
        <div className="p-6 pt-2">
          <div className="rounded-xl border border-slate-800 overflow-hidden bg-slate-950/40">
            <div className="overflow-x-auto max-h-[50vh]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900/90 text-slate-400 border-b border-slate-800 font-semibold select-none sticky top-0 z-10">
                    <th className="py-3 px-4 min-w-[200px]">Barangay & Officer</th>
                    <th className="py-3 px-4 min-w-[140px]">Login Username</th>
                    <th className="py-3 px-4 min-w-[120px]">Role / Access</th>
                    <th className="py-3 px-4 min-w-[150px]">Contact Info</th>
                    <th className="py-3 px-4 min-w-[100px] text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredUsers.map((user) => {
                    const isMasterAdmin =
                      user.username === 'MDRRMO LAKEWOOD' || user.id === 'user-admin' || user.role === 'admin';
                    const isSelf = user.id === currentUser?.id;

                    return (
                      <tr key={user.id} className="hover:bg-slate-850/60 transition-colors">
                        {/* Barangay & Officer */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700">
                              {user.customLogoUrl ? (
                                <img
                                  src={user.customLogoUrl}
                                  alt="Logo"
                                  className="w-full h-full object-contain p-0.5 rounded-lg"
                                />
                              ) : user.role === 'admin' ? (
                                <Shield className="w-4 h-4 text-amber-400" />
                              ) : (
                                <Building className="w-4 h-4 text-emerald-400" />
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-white">{user.barangay}</p>
                              <p className="text-[11px] text-slate-400">
                                {user.name} · <span className="italic">{user.position}</span>
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Login Username */}
                        <td className="py-3 px-4">
                          <span className="font-mono bg-slate-900 px-2 py-1 rounded border border-slate-700 text-slate-200">
                            {user.username}
                          </span>
                        </td>

                        {/* Role / Access */}
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              user.role === 'admin'
                                ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            }`}
                          >
                            {user.role === 'admin' ? 'Administrator' : 'Barangay User'}
                          </span>
                        </td>

                        {/* Contact Info */}
                        <td className="py-3 px-4 text-slate-400 text-[11px]">
                          {user.email && (
                            <p className="flex items-center gap-1 truncate">
                              <Mail className="w-3 h-3 text-slate-500 shrink-0" />
                              <span>{user.email}</span>
                            </p>
                          )}
                          {user.contactNumber && (
                            <p className="flex items-center gap-1 mt-0.5 text-slate-300">
                              <Phone className="w-3 h-3 text-slate-500 shrink-0" />
                              <span>{user.contactNumber}</span>
                            </p>
                          )}
                        </td>

                        {/* Delete Action */}
                        <td className="py-3 px-4 text-right">
                          {isMasterAdmin ? (
                            <span className="text-[10px] text-slate-500 font-mono italic">
                              Protected Admin
                            </span>
                          ) : (
                            <button
                              onClick={() => setAccountToDelete(user.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 text-xs font-semibold flex items-center gap-1.5 ml-auto transition-colors shadow-xs"
                              title="Delete Barangay Account"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredUsers.length === 0 && (
              <div className="py-8 text-center text-xs text-slate-400">
                No accounts match your search query "{searchTerm}".
              </div>
            )}
          </div>
        </div>

        {/* Delete Confirmation Modal Overlay */}
        {accountToDelete && pendingDeleteUser && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
            <div className="relative w-full max-w-md bg-slate-900 border border-rose-500/40 rounded-2xl p-6 shadow-2xl text-left">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6" />
              </div>

              <h4 className="text-base font-bold text-white">
                Delete Barangay Account?
              </h4>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Are you sure you want to delete the account for{' '}
                <strong className="text-white">{pendingDeleteUser.name}</strong> from{' '}
                <strong className="text-white">{pendingDeleteUser.barangay}</strong> (Username:{' '}
                <span className="font-mono text-amber-300">@{pendingDeleteUser.username}</span>)?
              </p>
              <p className="text-[11px] text-rose-300 mt-2 font-medium">
                Warning: The user will no longer be able to log in with these credentials.
              </p>

              <div className="mt-6 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setAccountToDelete(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteConfirm}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold shadow-md flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Yes, Delete Account</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-850 flex items-center justify-between text-xs text-slate-400">
          <span>Official Municipal Administration Registry · Lakewood, Zamboanga del Sur</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-semibold transition-colors"
          >
            Close Console
          </button>
        </div>
      </div>
    </div>
  );
};
