import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Megaphone,
  Download,
  Eye,
  Search,
  Upload,
} from 'lucide-react';

interface AdminBroadcastViewProps {
  onOpenBroadcastUpload: () => void;
}

export const AdminBroadcastView: React.FC<AdminBroadcastViewProps> = ({
  onOpenBroadcastUpload,
}) => {
  const { files, downloadFile, setPreviewFile, currentUser } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  const isAdmin = currentUser?.role === 'admin';

  const broadcastFiles = files.filter(
    (f) => f.folderId === 'folder-admin-broadcast' || f.uploadedByRole === 'admin'
  );

  const filtered = broadcastFiles.filter((f) =>
    f.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.referenceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.remarks.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header Banner - Floating Glass */}
      <div className="bg-slate-950/50 backdrop-blur-md border border-white/15 rounded-2xl p-5 sm:p-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-300 border border-purple-400/30 flex items-center justify-center shrink-0 shadow-md">
              <Megaphone className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Municipal Directives & Circulars
                </h1>
                <span className="text-[10px] px-2 py-0.5 rounded bg-purple-900/60 text-purple-300 border border-purple-700/50">
                  Official Publications
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                Official Memorandums, Executive Orders, and downloadable templates published by the 
                Municipal Administrator. All barangays can view and download copies at any time.
              </p>
            </div>
          </div>

          {isAdmin && (
            <button
              onClick={onOpenBroadcastUpload}
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-2 transition-colors self-start sm:self-auto"
            >
              <Upload className="w-4 h-4" />
              <span>Publish New Directive</span>
            </button>
          )}
        </div>
      </div>

      {/* Search Bar - Floating Glass */}
      <div className="flex items-center gap-3 bg-slate-950/50 backdrop-blur-md p-3.5 rounded-2xl border border-white/15 shadow-xl">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search memorandums, guidelines, or official circulars..."
            className="w-full bg-slate-950/80 border border-white/20 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-purple-400"
          />
        </div>
      </div>

      {/* Broadcast Cards Grid - Floating Glass */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((file) => (
          <div
            key={file.id}
            className="bg-slate-950/45 backdrop-blur-md border border-white/15 hover:border-purple-400/50 rounded-2xl p-5 flex flex-col justify-between transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800">
                  {file.referenceNo}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {file.fileSize}
                </span>
              </div>

              <h3 className="text-sm font-bold text-white line-clamp-2 leading-snug">
                {file.fileName}
              </h3>

              <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                {file.remarks}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 space-y-1">
                <div className="flex items-center justify-between">
                  <span>Issued By:</span>
                  <span className="font-semibold text-slate-300">{file.uploadedBy}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Date:</span>
                  <span className="font-mono">{file.uploadedAt}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-5 pt-3 border-t border-slate-800 flex items-center gap-2">
              <button
                onClick={() => setPreviewFile(file)}
                className="flex-1 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>

              <button
                onClick={() => downloadFile(file)}
                className="flex-1 py-2 px-3 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 px-4 bg-slate-900 border border-slate-800 rounded-xl">
          <Megaphone className="w-10 h-10 mx-auto text-slate-600 mb-2" />
          <p className="text-sm font-semibold text-slate-300">
            No official directives found
          </p>
          <p className="text-xs text-slate-500 mt-1">
            New directives will appear here when published by the Municipal Administrator.
          </p>
        </div>
      )}
    </div>
  );
};
