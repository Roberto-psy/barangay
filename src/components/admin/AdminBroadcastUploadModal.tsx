import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Upload,
  Megaphone,
  FileText,
  CheckCircle2,
  AlertCircle,
  Hash,
} from 'lucide-react';

interface AdminBroadcastUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminBroadcastUploadModal: React.FC<AdminBroadcastUploadModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { uploadFile, folders } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const broadcastFolder = folders.find((f) => f.category === 'broadcast') || folders[0];

  const [fileName, setFileName] = useState('');
  const [referenceNo, setReferenceNo] = useState('');
  const [remarks, setRemarks] = useState('');
  const [selectedFileObj, setSelectedFileObj] = useState<File | null>(null);
  const [fileDataUrl, setFileDataUrl] = useState<string | undefined>(undefined);
  const [fileSizeStr, setFileSizeStr] = useState<string>('1.4 MB');
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [success, setSuccess] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      const randNum = Math.floor(100 + Math.random() * 900);
      setReferenceNo(`LGU-MC-2026-${randNum}`);
      setFileName('');
      setSelectedFileObj(null);
      setFileDataUrl(undefined);
      setRemarks('');
      setSuccess(false);
      setErrorMessage('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileSelect = (file: File) => {
    setSelectedFileObj(file);
    if (!fileName) {
      setFileName(file.name.replace(/\.[^/.]+$/, ''));
    }
    const kb = file.size / 1024;
    setFileSizeStr(kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.round(kb)} KB`);

    const reader = new FileReader();
    reader.onload = () => setFileDataUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName.trim()) {
      setErrorMessage('Please provide an official directive title.');
      return;
    }

    setIsUploading(true);

    setTimeout(() => {
      const origName = selectedFileObj ? selectedFileObj.name : `${fileName}.pdf`;
      const ext = origName.split('.').pop()?.toLowerCase();
      const fType = ext === 'sheet' || ['xls', 'xlsx', 'csv'].includes(ext || '')
        ? 'sheet'
        : ext === 'doc' || ['doc', 'docx'].includes(ext || '')
        ? 'doc'
        : 'pdf';

      uploadFile({
        folderId: broadcastFolder?.id || 'folder-admin-broadcast',
        fileName: fileName.trim(),
        originalFileName: origName,
        fileType: fType,
        fileSize: selectedFileObj ? fileSizeStr : '1.8 MB',
        fileDataUrl: fileDataUrl,
        referenceNo: referenceNo.trim(),
        remarks: remarks.trim() || 'Official municipal directive and compliance instructions for all barangays.',
      });

      setIsUploading(false);
      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 700);
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-850">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white leading-tight">
                Broadcast Directive / Template to Barangays
              </h3>
              <p className="text-xs text-slate-400">
                Immediately accessible and downloadable by all barangays
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {success && (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Published successfully! All barangays have been notified.</span>
            </div>
          )}

          {/* File Picker */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Select Official File (PDF, Memorandum, Excel Form)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileSelect(e.target.files[0]);
                }
              }}
              className="hidden"
            />

            <div
              onClick={() => fileInputRef.current?.click()}
              className="p-4 border-2 border-dashed border-slate-700 hover:border-purple-500 rounded-lg text-center cursor-pointer bg-slate-950/50 transition-colors"
            >
              {selectedFileObj ? (
                <div className="flex items-center justify-center gap-3 text-left">
                  <div className="w-9 h-9 rounded-lg bg-purple-900/40 text-purple-400 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate max-w-xs">
                      {selectedFileObj.name}
                    </p>
                    <p className="text-[11px] text-slate-400">{fileSizeStr}</p>
                  </div>
                </div>
              ) : (
                <div>
                  <Upload className="w-6 h-6 mx-auto text-purple-400 mb-1.5" />
                  <p className="text-xs font-medium text-slate-300">
                    Click to select memorandum or spreadsheet template
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Directive Title / Document Name <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="e.g. Memorandum Circular No. 2026-05: Clean & Green Campaign"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
              required
            />
          </div>

          {/* Reference No */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-purple-400" />
              <span>Official Circular / Reference Number</span>
            </label>
            <input
              type="text"
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              placeholder="e.g. LGU-MC-2026-05"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
          </div>

          {/* Remarks / Instructions */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Instructions for Barangays
            </label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Please download and fill out this compliance form before the end of the quarter..."
              rows={2}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUploading}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1.5"
            >
              <Megaphone className="w-4 h-4" />
              <span>{isUploading ? 'Publishing...' : 'Broadcast to All Barangays'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
