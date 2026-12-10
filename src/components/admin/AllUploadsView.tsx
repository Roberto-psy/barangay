import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BARANGAYS_LIST } from '../../data/initialData';
import { BarangayFile } from '../../types';
import {
  Files,
  Search,
  Filter,
  Download,
  Eye,
  Trash2,
  FileText,
  FileSpreadsheet,
  FileCheck2,
  Image as ImageIcon,
  Video as VideoIcon,
  Shield,
} from 'lucide-react';

export const AllUploadsView: React.FC = () => {
  const {
    files,
    folders,
    currentUser,
    downloadFile,
    setPreviewFile,
    updateFileStatus,
    deleteFile,
  } = useApp();

  const isAdmin = currentUser?.role === 'admin';

  const [searchTerm, setSearchTerm] = useState('');
  const [filterBarangay, setFilterBarangay] = useState('ALL');
  const [filterFolder, setFilterFolder] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [feedbackNote, setFeedbackNote] = useState<{ [fileId: string]: string }>({});
  const [editingFeedbackId, setEditingFeedbackId] = useState<string | null>(null);

  // Isolate files: Admin sees all; Barangay user ONLY sees their own barangay submissions
  const baseFiles = isAdmin
    ? files
    : files.filter(
        (f) =>
          f.barangay === currentUser?.barangay ||
          (currentUser?.name && f.uploadedBy.includes(currentUser.name))
      );

  const filtered = baseFiles.filter((f) => {
    const matchesSearch =
      f.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.referenceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.uploadedBy.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesBarangay =
      !isAdmin || filterBarangay === 'ALL' || f.barangay === filterBarangay;

    const matchesFolder =
      filterFolder === 'ALL' || f.folderId === filterFolder;

    const matchesStatus =
      filterStatus === 'ALL' || f.status === filterStatus;

    return matchesSearch && matchesBarangay && matchesFolder && matchesStatus;
  });

  const handleStatusChange = (
    fileId: string,
    status: BarangayFile['status'],
    note?: string
  ) => {
    updateFileStatus(fileId, status, note);
    setEditingFeedbackId(null);
  };

  const handleDownloadAllFiltered = () => {
    filtered.slice(0, 5).forEach((file, index) => {
      setTimeout(() => {
        downloadFile(file);
      }, index * 300);
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner - Floating Glass */}
      <div className="bg-slate-950/50 backdrop-blur-md border border-white/15 rounded-2xl p-5 sm:p-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className={`w-12 h-12 rounded-2xl ${isAdmin ? 'bg-amber-500/20 text-amber-300 border-amber-400/30' : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'} border flex items-center justify-center shrink-0 shadow-md`}>
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                {isAdmin
                  ? 'Master Repository: All Barangay Submissions'
                  : `Barangay Submissions Archive: ${currentUser?.barangay}`}
              </h1>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                {isAdmin
                  ? 'Municipal Administrator console: Inspect all submitted documents across barangays, provide review feedback, update approval status, and download records.'
                  : `All documents, images, reports, and records submitted by ${currentUser?.barangay}. Track review status and download files.`}
              </p>
            </div>
          </div>

          <button
            onClick={handleDownloadAllFiltered}
            disabled={filtered.length === 0}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            title="Download visible filtered files"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Download Filtered Files</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar - Floating Glass */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${isAdmin ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-3 bg-slate-950/50 backdrop-blur-md p-4 rounded-2xl border border-white/15 shadow-xl`}>
        
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search title, reference, or uploader..."
            className="w-full bg-slate-950/80 border border-white/20 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
          />
        </div>

        {/* Filter by Barangay (Only for Admin) */}
        {isAdmin && (
          <select
            value={filterBarangay}
            onChange={(e) => setFilterBarangay(e.target.value)}
            className="bg-slate-950/80 text-xs text-slate-200 border border-white/20 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
          >
            <option value="ALL">All Barangays</option>
            {BARANGAYS_LIST.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        )}

        {/* Filter by Folder */}
        <select
          value={filterFolder}
          onChange={(e) => setFilterFolder(e.target.value)}
          className="bg-slate-950/80 text-xs text-slate-200 border border-white/20 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
        >
          <option value="ALL">All Folders</option>
          {folders
            .filter((f) => f.category !== 'collaborative_sheet')
            .map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
        </select>

        {/* Filter by Status */}
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="bg-slate-950/80 text-xs text-slate-200 border border-white/20 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-amber-400"
        >
          <option value="ALL">All Statuses</option>
          <option value="Approved">Approved</option>
          <option value="Pending Review">Pending Review</option>
          <option value="Needs Revision">Needs Revision</option>
          <option value="Official Directive">Official Directive</option>
        </select>
      </div>

      {/* Files Table - Floating Glass */}
      <div className="bg-slate-950/50 backdrop-blur-md border border-white/15 rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-5 py-3 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white">Central Document Registry</span>
            <span>·</span>
            <span>{filtered.length} documents</span>
          </div>
          <span className="text-[11px] text-slate-500">
            Select status below to update approval state
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950/90 text-slate-400 border-b border-slate-800 font-semibold select-none">
                <th className="py-3 px-4 min-w-[260px]">Document Title / Reference</th>
                <th className="py-3 px-4 min-w-[150px]">Barangay & Official</th>
                <th className="py-3 px-4 min-w-[140px]">Category / Folder</th>
                <th className="py-3 px-4 min-w-[130px]">Upload Date</th>
                <th className="py-3 px-4 min-w-[160px]">Review Status</th>
                <th className="py-3 px-4 min-w-[140px] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((file) => {
                const targetFolder = folders.find((f) => f.id === file.folderId);
                const isEditingThisFeedback = editingFeedbackId === file.id;

                return (
                  <tr key={file.id} className="hover:bg-slate-850/60 transition-colors">
                    
                    {/* File Title */}
                    <td className="py-3 px-4">
                      <div className="flex items-start gap-2.5">
                        {file.fileType === 'image' ? (
                          <ImageIcon className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                        ) : file.fileType === 'video' ? (
                          <VideoIcon className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                        ) : file.fileType === 'sheet' ? (
                          <FileSpreadsheet className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                        ) : file.fileType === 'doc' ? (
                          <FileCheck2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                        ) : (
                          <FileText className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className="font-semibold text-slate-200 hover:text-emerald-400 transition-colors">
                            {file.fileName}
                          </p>
                          <p className="text-[11px] text-slate-400 font-mono">
                            {file.referenceNo} · {file.fileSize}
                          </p>
                          {file.adminFeedback && (
                            <p className="text-[10px] text-amber-300 mt-1 bg-amber-950/40 border border-amber-900/60 rounded px-2 py-0.5">
                              Admin Feedback: {file.adminFeedback}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Barangay */}
                    <td className="py-3 px-4">
                      <p className="font-semibold text-white">{file.barangay}</p>
                      <p className="text-[11px] text-slate-400">{file.uploadedBy}</p>
                    </td>

                    {/* Folder */}
                    <td className="py-3 px-4 text-slate-300">
                      {targetFolder?.name || 'Document'}
                    </td>

                    {/* Date */}
                    <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                      {file.uploadedAt}
                    </td>

                    {/* Status & Review Controls */}
                    <td className="py-3 px-4">
                      {isAdmin ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <select
                              value={file.status}
                              onChange={(e) =>
                                handleStatusChange(
                                  file.id,
                                  e.target.value as BarangayFile['status'],
                                  feedbackNote[file.id]
                                )
                              }
                              className="bg-slate-950 text-xs text-slate-200 border border-slate-700 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-amber-500"
                            >
                              <option value="Approved">Approved</option>
                              <option value="Pending Review">Pending Review</option>
                              <option value="Needs Revision">Needs Revision</option>
                              <option value="Official Directive">Official Directive</option>
                            </select>
                            <span className="text-[10px] font-semibold text-slate-300 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700/60 font-mono">
                              {file.barangay}
                            </span>
                          </div>

                          <button
                            onClick={() =>
                              setEditingFeedbackId(isEditingThisFeedback ? null : file.id)
                            }
                            className="block text-[10px] text-amber-400 hover:underline"
                          >
                            {isEditingThisFeedback ? 'Close note' : '+ Add feedback note'}
                          </button>

                          {isEditingThisFeedback && (
                            <div className="mt-1 flex items-center gap-1">
                              <input
                                type="text"
                                placeholder="Type review note..."
                                value={feedbackNote[file.id] || ''}
                                onChange={(e) =>
                                  setFeedbackNote({
                                    ...feedbackNote,
                                    [file.id]: e.target.value,
                                  })
                                }
                                className="bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-[11px] text-white flex-1"
                              />
                              <button
                                onClick={() =>
                                  handleStatusChange(
                                    file.id,
                                    file.status,
                                    feedbackNote[file.id]
                                  )
                                }
                                className="px-2 py-0.5 bg-amber-600 text-white rounded text-[10px] font-semibold"
                              >
                                Save
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                                file.status === 'Approved'
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                  : file.status === 'Official Directive'
                                  ? 'bg-purple-950 text-purple-300 border border-purple-800'
                                  : file.status === 'Pending Review'
                                  ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                  : 'bg-rose-950 text-rose-300 border border-rose-800'
                              }`}
                            >
                              {file.status}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-300 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700/60 font-mono">
                              {file.barangay}
                            </span>
                          </div>
                          {file.adminFeedback && (
                            <p className="text-[10px] text-amber-300 italic bg-amber-950/40 p-1 rounded border border-amber-800/40">
                              Note: {file.adminFeedback}
                            </p>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setPreviewFile(file)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                          title="Preview"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => downloadFile(file)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] flex items-center gap-1 shadow-xs"
                          title="Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </button>

                        <button
                          onClick={() => deleteFile(file.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 px-4">
            <Files className="w-10 h-10 mx-auto text-slate-600 mb-2" />
            <p className="text-sm font-semibold text-slate-300">
              No files match your filter
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
