import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Bell,
  CheckCheck,
  Upload,
  TableProperties,
  Megaphone,
  Clock,
  MessageSquare,
} from 'lucide-react';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setActiveTab,
    setSelectedFolderId,
    setSelectedThreadId,
    setPreviewFile,
    files,
  } = useApp();

  if (!isOpen) return null;

  const handleNotificationClick = (n: (typeof notifications)[0]) => {
    markNotificationRead(n.id);

    if (n.type === 'message') {
      if (n.targetThreadId) {
        setSelectedThreadId(n.targetThreadId);
      }
      setActiveTab('messages');
    } else if (n.type === 'sheet_update') {
      setActiveTab('setrip');
    } else if (n.targetFolderId === 'folder-admin-broadcast') {
      setActiveTab('admin_broadcast');
      setSelectedFolderId('folder-admin-broadcast');
    } else if (n.targetFolderId) {
      setSelectedFolderId(n.targetFolderId);
      setActiveTab('folder_view');
    }

    if (n.targetFileId) {
      const foundFile = files.find((f) => f.id === n.targetFileId);
      if (foundFile) {
        setPreviewFile(foundFile);
      }
    }

    onClose();
  };

  const getNotifIcon = (type: string) => {
    switch (type) {
      case 'message':
        return <MessageSquare className="w-4 h-4 text-sky-400" />;
      case 'sheet_update':
        return <TableProperties className="w-4 h-4 text-teal-400" />;
      case 'broadcast':
        return <Megaphone className="w-4 h-4 text-purple-400" />;
      case 'upload':
        return <Upload className="w-4 h-4 text-emerald-400" />;
      default:
        return <Bell className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-sm sm:max-w-md bg-slate-900 border-l border-slate-800 text-slate-200 flex flex-col shadow-2xl">
          
          {/* Drawer Header */}
          <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Notifications & Alerts</h3>
                <p className="text-[11px] text-slate-400">
                  {notifications.filter((n) => !n.read).length} unread
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={markAllNotificationsRead}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
                title="Mark all as read"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark All Read</span>
              </button>
              <button
                onClick={onClose}
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-800/80 p-2">
            {notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => handleNotificationClick(n)}
                className={`p-3.5 rounded-lg cursor-pointer transition-colors relative flex items-start gap-3 ${
                  n.read ? 'hover:bg-slate-850/60 opacity-80' : 'bg-slate-850/80 hover:bg-slate-800'
                }`}
              >
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-700/80 shrink-0 mt-0.5">
                  {getNotifIcon(n.type)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-xs font-bold truncate ${n.read ? 'text-slate-300' : 'text-white'}`}>
                      {n.title}
                    </p>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                    )}
                  </div>

                  <p className="text-xs text-slate-400 mt-1 leading-snug">
                    {n.message}
                  </p>

                  <div className="flex items-center gap-2 mt-2 text-[10px] text-slate-500 font-mono">
                    <Clock className="w-3 h-3" />
                    <span>{n.timestamp}</span>
                    {n.barangay && (
                      <>
                        <span>·</span>
                        <span className="text-emerald-400 font-medium">{n.barangay}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {notifications.length === 0 && (
              <div className="text-center py-16 px-4">
                <Bell className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                <p className="text-xs font-semibold text-slate-300">
                  No notifications yet
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Updates on document uploads and SETRIP spreadsheet edits will appear here.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
