import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  FolderClosed,
  TableProperties,
  Upload,
  Bell,
} from 'lucide-react';

interface MobileNavProps {
  onOpenUpload: () => void;
  onOpenNotifications: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  onOpenUpload,
  onOpenNotifications,
}) => {
  const { activeTab, setActiveTab, unreadCount } = useApp();

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-slate-900/95 backdrop-blur-md border-t border-slate-800/80 px-3 py-2 flex items-center justify-around shadow-2xl">
      <button
        onClick={() => setActiveTab('dashboard')}
        className={`flex flex-col items-center gap-1 text-[11px] font-medium transition-colors ${
          activeTab === 'dashboard' ? 'text-emerald-400' : 'text-slate-400 hover:text-white'
        }`}
      >
        <LayoutDashboard className="w-5 h-5" />
        <span>Dashboard</span>
      </button>

      <button
        onClick={() => setActiveTab('folders')}
        className={`flex flex-col items-center gap-1 text-[11px] font-medium transition-colors ${
          activeTab === 'folders' || activeTab === 'folder_view'
            ? 'text-emerald-400'
            : 'text-slate-400 hover:text-white'
        }`}
      >
        <FolderClosed className="w-5 h-5" />
        <span>Folders</span>
      </button>

      {/* Floating Center Upload Action */}
      <button
        onClick={onOpenUpload}
        className="flex flex-col items-center justify-center -mt-5 w-12 h-12 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg border-2 border-slate-900 transition-transform active:scale-95"
        title="Upload Document"
      >
        <Upload className="w-5 h-5" />
      </button>

      <button
        onClick={() => setActiveTab('setrip')}
        className={`flex flex-col items-center gap-1 text-[11px] font-medium transition-colors ${
          activeTab === 'setrip' ? 'text-teal-400' : 'text-slate-400 hover:text-white'
        }`}
      >
        <TableProperties className="w-5 h-5" />
        <span>SETRIP</span>
      </button>

      <button
        onClick={onOpenNotifications}
        className="relative flex flex-col items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-white transition-colors"
      >
        <Bell className="w-5 h-5" />
        <span>Alerts</span>
        {unreadCount > 0 && (
          <span className="absolute -top-1 right-2 w-4 h-4 bg-amber-500 text-slate-950 font-bold rounded-full text-[9px] flex items-center justify-center font-mono">
            {unreadCount}
          </span>
        )}
      </button>
    </div>
  );
};
