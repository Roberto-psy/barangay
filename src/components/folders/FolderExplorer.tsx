import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BARANGAYS_LIST } from '../../data/initialData';
import {
  FolderClosed,
  Upload,
  Download,
  Eye,
  Search,
  Filter,
  FileText,
  FileSpreadsheet,
  FileCheck2,
  Trash2,
  Send,
  Image as ImageIcon,
  Video as VideoIcon,
} from 'lucide-react';

interface FolderExplorerProps {
  onOpenUpload: (folderId: string, targetBarangay?: string) => void;
}

export const FolderExplorer: React.FC<FolderExplorerProps> = ({ onOpenUpload }) => {
  const {
    folders,
    files,
    selectedFolderId,
    setSelectedFolderId,
    currentUser,
    downloadFile,
    setPreviewFile,
    deleteFile,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterBarangay, setFilterBarangay] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const isAdmin = currentUser?.role === 'admin';

  // Current folder
  const currentFolder = folders.find((f) => f.id === selectedFolderId) || folders[0];

  // Files in current folder: All barangay files visible for downloading; deletion restricted to owner & admin
  const folderFiles = files.filter((file) => file.folderId === currentFolder?.id);

  // Filtered files
  const filteredFiles = folderFiles.filter((file) => {
    const matchesSearch =
      file.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      file.referenceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      file.barangay.toLowerCase().includes(searchTerm.toLowerCase()) ||
      file.uploadedBy.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesBarangay =
      filterBarangay === 'ALL' || file.barangay === filterBarangay;

    const matchesStatus =
      statusFilter === 'ALL' || file.status === statusFilter;

    return matchesSearch && matchesBarangay && matchesStatus;
  });

  const getFileIcon = (fileType: string) => {
    switch (fileType) {
      case 'pdf':
        return <FileText className="w-5 h-5 text-rose-400" />;
      case 'sheet':
        return <FileSpreadsheet className="w-5 h-5 text-emerald-400" />;
      case 'doc':
        return <FileCheck2 className="w-5 h-5 text-blue-400" />;
      case 'image':
        return <ImageIcon className="w-5 h-5 text-purple-400" />;
      case 'video':
        return <VideoIcon className="w-5 h-5 text-pink-400" />;
      default:
        return <FileText className="w-5 h-5 text-amber-400" />;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Folder Header - Floating Glass */}
      <div className="bg-slate-950/50 backdrop-blur-md border border-white/15 rounded-2xl p-5 sm:p-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center justify-center shrink-0 shadow-md">
              <FolderClosed className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  {currentFolder?.name}
                </h1>
                {currentFolder?.isSystemDefault && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                    Official Folder
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                {currentFolder?.description}
              </p>
            </div>
          </div>

          {/* Quick Action: Barangay user uploads document */}
          {!isAdmin && currentFolder?.category !== 'collaborative_sheet' && (
            <button
              onClick={() => onOpenUpload(currentFolder.id)}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center justify-center gap-2 transition-colors self-start sm:self-auto"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Document Here</span>
            </button>
          )}
        </div>

        {/* Folder Switcher Quick Tabs: Count shows only barangay's files if user, or all if admin */}
        <div className="flex items-center gap-2 overflow-x-auto pt-5 mt-5 border-t border-slate-800 scrollbar-none">
          <span className="text-xs text-slate-400 font-medium shrink-0">Other Folders:</span>
          {folders
            .filter((f) => f.category !== 'collaborative_sheet')
            .map((f) => {
              const count = isAdmin
                ? files.filter((file) => file.folderId === f.id).length
                : files.filter(
                    (file) =>
                      file.folderId === f.id &&
                      (file.barangay === currentUser?.barangay ||
                        (currentUser?.name && file.uploadedBy.includes(currentUser.name)))
                  ).length;
              const isActive = f.id === currentFolder?.id;

              return (
                <button
                  key={f.id}
                  onClick={() => setSelectedFolderId(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-2 ${
                    isActive
                      ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  <span>{f.name}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                    {count}
                  </span>
                </button>
              );
            })}
        </div>
      </div>

      {/* Filter and Search Bar - Floating Glass */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-950/50 backdrop-blur-md p-3.5 rounded-2xl border border-white/15 shadow-xl">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by document title, reference no., or uploader..."
            className="w-full bg-slate-950/80 border border-white/20 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
          />
        </div>

        {/* Filter by Barangay (Available to all users to filter and download files from any barangay) */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-300 shrink-0" />
          <select
            value={filterBarangay}
            onChange={(e) => setFilterBarangay(e.target.value)}
            className="bg-slate-950/80 text-xs text-slate-200 border border-white/20 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-400"
          >
            <option value="ALL">All Barangays</option>
            {BARANGAYS_LIST.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        {/* Filter by Status */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-950/80 text-xs text-slate-200 border border-white/20 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-400"
        >
          <option value="ALL">All Statuses</option>
          <option value="Approved">Approved</option>
          <option value="Pending Review">Pending Review</option>
          <option value="Official Directive">Official Directive</option>
        </select>
      </div>

      {/* Files List Table - Floating Glass */}
      <div className="bg-slate-950/50 backdrop-blur-md border border-white/15 rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-5 py-3 border-b border-slate-800 bg-slate-950/70 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white">Uploaded Records</span>
            <span>·</span>
            <span className="text-emerald-300 font-mono">
              {filterBarangay === 'ALL'
                ? `${filteredFiles.length} ${filteredFiles.length === 1 ? 'file' : 'files'} available`
                : `${filteredFiles.length} files from ${filterBarangay}`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline text-[11px] text-slate-400">
              Click Download to save file directly to your device
            </span>
            {isAdmin && currentFolder?.category !== 'collaborative_sheet' && (
              <button
                onClick={() => onOpenUpload(currentFolder.id)}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors"
                title="Send official file, directive, or template to barangays in this folder"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send File to Barangay</span>
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950/90 text-slate-400 border-b border-slate-800 font-semibold select-none">
                <th className="py-3 px-4 min-w-[280px]">Document Title / File Name</th>
                <th className="py-3 px-4 min-w-[150px]">Barangay & Uploader</th>
                <th className="py-3 px-4 min-w-[130px]">Reference No.</th>
                <th className="py-3 px-4 min-w-[110px]">File Size</th>
                <th className="py-3 px-4 min-w-[130px]">Upload Date</th>
                <th className="py-3 px-4 min-w-[120px]">Status</th>
                <th className="py-3 px-4 min-w-[170px] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredFiles.map((file) => (
                <tr key={file.id} className="hover:bg-slate-850/60 transition-colors">
                  
                  {/* Title & Original Name */}
                  <td className="py-3 px-4">
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5">{getFileIcon(file.fileType)}</div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-200 hover:text-emerald-400 transition-colors">
                          {file.fileName}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {file.originalFileName}
                        </p>
                        {file.remarks && (
                          <p className="text-[10px] text-slate-400 mt-0.5 italic">
                            {file.remarks}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Barangay & Uploader */}
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-200">{file.barangay}</p>
                    <p className="text-[11px] text-slate-400">{file.uploadedBy}</p>
                  </td>

                  {/* Reference No */}
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-300">
                    {file.referenceNo}
                  </td>

                  {/* File Size */}
                  <td className="py-3 px-4 font-mono text-slate-400">
                    {file.fileSize}
                  </td>

                  {/* Date */}
                  <td className="py-3 px-4 text-slate-400 text-[11px]">
                    {file.uploadedAt}
                  </td>

                  {/* Status & Barangay (tapad sa official directive ang barangay nga naka save) */}
                  <td className="py-3 px-4">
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
                  </td>

                  {/* Actions: Download, Preview, Admin Send File to this Barangay, Delete */}
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setPreviewFile(file)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                        title="Preview Document Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => downloadFile(file)}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] flex items-center gap-1 transition-colors shadow-xs"
                        title="Download Document File"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>

                      {isAdmin && currentFolder?.category !== 'collaborative_sheet' && (
                        <button
                          onClick={() => onOpenUpload(currentFolder.id, file.barangay)}
                          className="px-2.5 py-1.5 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 font-semibold text-[11px] flex items-center gap-1 transition-colors"
                          title={`Send official document or reply to ${file.barangay}`}
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span className="hidden xl:inline">Send File</span>
                        </button>
                      )}

                      {(isAdmin || currentUser?.barangay === file.barangay || (currentUser?.name && file.uploadedBy.includes(currentUser.name))) && (
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete file "${file.fileName}"? This cannot be undone.`)) {
                              deleteFile(file.id);
                            }
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Delete Uploaded File"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredFiles.length === 0 && (
          <div className="text-center py-12 px-4">
            <FolderClosed className="w-10 h-10 mx-auto text-slate-600 mb-2" />
            <p className="text-sm font-semibold text-slate-300">
              No files found in this folder
            </p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Click "Upload Document Here" to add the first file for your barangay.
            </p>
            <button
              onClick={() => onOpenUpload(currentFolder.id)}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-xs"
            >
              <Upload className="w-4 h-4" />
              <span>Upload First Document</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
