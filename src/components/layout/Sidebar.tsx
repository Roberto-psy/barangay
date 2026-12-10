import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  FolderClosed,
  TableProperties,
  Megaphone,
  FolderPlus,
  Files,
  Send,
  Building,
  Shield,
  X,
  Upload,
  KeyRound,
  Palette,
  Users,
  MessageSquare,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenUpload: () => void;
  onOpenFolderManager: () => void;
  onOpenBroadcastUpload: () => void;
  onOpenProfile: () => void;
  onOpenCustomization?: () => void;
  onOpenAccountManager?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  onOpenUpload,
  onOpenFolderManager,
  onOpenBroadcastUpload,
  onOpenProfile,
  onOpenCustomization,
  onOpenAccountManager,
}) => {
  const {
    activeTab,
    setActiveTab,
    currentUser,
    setSelectedFolderId,
    folders,
    files,
    unreadMessageCount,
  } = useApp();

  const isAdmin = currentUser?.role === 'admin';

  const handleNav = (tab: string, folderId: string | null = null) => {
    setActiveTab(tab);
    setSelectedFolderId(folderId);
    onClose();
  };

  const uploadableFolders = folders.filter((f) => f.category === 'uploadable');
  const broadcastFolder = folders.find((f) => f.category === 'broadcast');
  const sitrepFolder = folders.find((f) => f.category === 'collaborative_sheet');

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel - Fixed Desktop Panel with Independent Internal Scrolling */}
      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-40 w-64 h-full shrink-0 bg-slate-900/95 lg:bg-slate-900/85 backdrop-blur-md border-r border-slate-800/80 text-slate-300 flex flex-col overflow-hidden transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Mobile Header with ONLY the MDRRMO Logo */}
        <div className="flex items-center justify-between p-4 border-b border-white/10 lg:hidden">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/image_9cbb8123.png"
              alt="MDRRMO Badge"
              className="w-8 h-8 object-contain filter drop-shadow-sm"
            />
            <span className="font-extrabold text-white text-sm tracking-tight drop-shadow-xs">BarangayConnect</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Active Account Card with Barangay Seal */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 p-0.5 flex items-center justify-center shrink-0">
              {currentUser?.customLogoUrl ? (
                <img
                  src={currentUser.customLogoUrl}
                  alt="Barangay Logo"
                  className="w-full h-full object-contain rounded-lg"
                />
              ) : isAdmin ? (
                <img
                  src="/assets/aistudio/image_9cbb8123.png"
                  alt="MDRRMO Logo"
                  className="w-full h-full object-contain"
                />
              ) : (
                <img
                  src="/assets/aistudio/image_121e7270.png"
                  alt="Barangay Seal"
                  className="w-full h-full object-contain"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">
                {currentUser ? currentUser.username : 'Guest User'}
              </p>
              <p className="text-[11px] text-emerald-400 truncate font-medium">
                {currentUser?.barangay || 'Select Barangay'}
              </p>
            </div>
          </div>

          {/* Quick Customization Button for Barangay */}
          <button
            onClick={() => {
              onClose();
              if (onOpenCustomization) onOpenCustomization();
            }}
            className="w-full mt-3 flex items-center justify-center gap-1.5 px-2.5 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-lg text-[11px] font-semibold transition-colors"
          >
            <Palette className="w-3.5 h-3.5 text-indigo-400" />
            <span>Customize Logo & Background</span>
          </button>

          {/* Quick Upload Button */}
          <button
            onClick={onOpenUpload}
            className="w-full mt-2 flex items-center justify-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Document</span>
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          
          {/* Main Navigation */}
          <div>
            <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Main Navigation
            </div>
            <nav className="space-y-1">
              <button
                onClick={() => handleNav('dashboard')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeTab === 'dashboard'
                    ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Overview Dashboard</span>
              </button>

              <button
                onClick={() => handleNav('folders')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeTab === 'folders'
                    ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <FolderClosed className="w-4 h-4" />
                  <span>Document Folders</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                  {folders.length}
                </span>
              </button>

              {/* SITREP Climate Collaborative Sheet Tab */}
              <button
                onClick={() => handleNav('setrip', sitrepFolder?.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeTab === 'setrip'
                    ? 'bg-teal-600/20 text-teal-300 border border-teal-500/40'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <TableProperties className="w-4 h-4 text-teal-400" />
                  <span>SITREP Climate Matrix</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-teal-900/60 text-teal-300 border border-teal-700/50">
                  Live 24/7
                </span>
              </button>

              {/* Admin Broadcast / Downloadable Folder */}
              <button
                onClick={() => handleNav('admin_broadcast', broadcastFolder?.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeTab === 'admin_broadcast'
                    ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Megaphone className="w-4 h-4 text-purple-400" />
                  <span>Municipal Directives</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-900/60 text-purple-300">
                  Advisories
                </span>
              </button>

              {/* Direct & Group Messaging */}
              <button
                onClick={() => handleNav('messages')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeTab === 'messages'
                    ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-4 h-4 text-emerald-400" />
                  <span>Messages</span>
                </div>
                {unreadMessageCount > 0 ? (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-bold font-mono tabular-nums">
                    {unreadMessageCount}
                  </span>
                ) : (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    Chat
                  </span>
                )}
              </button>
            </nav>
          </div>

          {/* Quick Folders Submenu */}
          <div>
            <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Required Folders</span>
              <span className="text-[10px] text-slate-400 font-mono">
                {isAdmin
                  ? `${files.length} total files`
                  : `${files.filter((f) => f.barangay === currentUser?.barangay || (currentUser?.name && f.uploadedBy.includes(currentUser.name))).length} files`}
              </span>
            </div>
            <div className="space-y-0.5">
              {uploadableFolders.map((f) => {
                const count = isAdmin
                  ? files.filter((file) => file.folderId === f.id).length
                  : files.filter(
                      (file) =>
                        file.folderId === f.id &&
                        (file.barangay === currentUser?.barangay ||
                          (currentUser?.name && file.uploadedBy.includes(currentUser.name)))
                    ).length;
                return (
                  <button
                    key={f.id}
                    onClick={() => handleNav('folder_view', f.id)}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-xs text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-md transition-colors text-left"
                  >
                    <span className="truncate pr-2">{f.name}</span>
                    <span className="text-[10px] text-slate-300 font-mono shrink-0 px-1.5 py-0.5 rounded bg-slate-800/80">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Admin or Barangay Tools Section */}
          <div className="pt-2 border-t border-slate-800">
            {isAdmin ? (
              <>
                <div className="px-3 pb-2 text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-3 h-3 text-amber-400" />
                  <span>MDRRMO Admin Tools</span>
                </div>
                <div className="space-y-1">
                  <button
                    onClick={() => handleNav('admin_uploads')}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      activeTab === 'admin_uploads'
                        ? 'bg-amber-600/20 text-amber-300 border border-amber-500/30'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Files className="w-4 h-4 text-amber-400" />
                    <span>All Barangay Submissions</span>
                  </button>

                  <button
                    onClick={onOpenFolderManager}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                  >
                    <FolderPlus className="w-4 h-4 text-amber-400" />
                    <span>Add / Manage Folders</span>
                  </button>

                  <button
                    onClick={onOpenBroadcastUpload}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                  >
                    <Send className="w-4 h-4 text-amber-400" />
                    <span>Publish Advisory / Form</span>
                  </button>

                  <button
                    onClick={onOpenProfile}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-amber-300 hover:bg-slate-800 transition-colors"
                  >
                    <KeyRound className="w-4 h-4 text-amber-400" />
                    <span>Edit Username & Password</span>
                  </button>

                  {onOpenAccountManager && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenAccountManager();
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-rose-300 hover:bg-slate-800 transition-colors"
                    >
                      <Users className="w-4 h-4 text-rose-400" />
                      <span>Manage / Delete Accounts</span>
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="px-3 pb-2 text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-3 h-3 text-emerald-400" />
                  <span>Barangay Admin Tools</span>
                </div>
                <div className="space-y-1">
                  <button
                    onClick={() => handleNav('admin_uploads')}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      activeTab === 'admin_uploads'
                        ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Files className="w-4 h-4 text-emerald-400" />
                    <span>Barangay Submissions</span>
                  </button>

                  <button
                    onClick={onOpenProfile}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-emerald-300 hover:bg-slate-800 transition-colors"
                  >
                    <KeyRound className="w-4 h-4 text-emerald-400" />
                    <span>Edit Username & Password</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-slate-800 text-[11px] text-slate-400 text-center">
          <p className="font-medium text-slate-400">Municipality of Lakewood</p>
          <p className="text-[10px]">MDRRMO Disaster Portal</p>
        </div>
      </aside>
    </>
  );
};
