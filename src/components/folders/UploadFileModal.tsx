import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { BARANGAYS_LIST } from '../../data/initialData';
import {
  X,
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  FolderClosed,
  Tag,
  Hash,
  Send,
  Building2,
  Image as ImageIcon,
  Video as VideoIcon,
} from 'lucide-react';

interface UploadFileModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultFolderId?: string | null;
  defaultTargetBarangay?: string | null;
}

export const UploadFileModal: React.FC<UploadFileModalProps> = ({
  isOpen,
  onClose,
  defaultFolderId,
  defaultTargetBarangay,
}) => {
  const { folders, uploadFile, currentUser } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isAdmin = currentUser?.role === 'admin';

  // Available uploadable folders
  const uploadableFolders = folders.filter((f) => f.category !== 'collaborative_sheet');

  const [selectedFolder, setSelectedFolder] = useState<string>(
    defaultFolderId || uploadableFolders[0]?.id || ''
  );
  const [targetBarangay, setTargetBarangay] = useState<string>(
    defaultTargetBarangay || 'All Barangays'
  );
  const [fileName, setFileName] = useState('');
  const [referenceNo, setReferenceNo] = useState('');
  const [remarks, setRemarks] = useState('');
  const [selectedFileObj, setSelectedFileObj] = useState<File | null>(null);
  const [fileDataUrl, setFileDataUrl] = useState<string | undefined>(undefined);
  const [fileSizeStr, setFileSizeStr] = useState<string>('0 KB');
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  React.useEffect(() => {
    if (defaultFolderId) {
      setSelectedFolder(defaultFolderId);
    }
  }, [defaultFolderId]);

  React.useEffect(() => {
    if (defaultTargetBarangay) {
      setTargetBarangay(defaultTargetBarangay);
    }
  }, [defaultTargetBarangay]);

  React.useEffect(() => {
    if (isOpen) {
      const brgyCode = isAdmin
        ? 'MDRRMO'
        : currentUser?.barangay
        ? currentUser.barangay.replace('Barangay ', '').substring(0, 3).toUpperCase()
        : 'DOC';
      const randNum = Math.floor(1000 + Math.random() * 9000);
      setReferenceNo(`${brgyCode}-2026-${randNum}`);
      setUploadSuccess(false);
      setErrorMessage('');
      if (defaultTargetBarangay) {
        setTargetBarangay(defaultTargetBarangay);
      }
    }
  }, [isOpen, currentUser, isAdmin, defaultTargetBarangay]);

  if (!isOpen) return null;

  const handleFileSelect = (file: File) => {
    setSelectedFileObj(file);
    if (!fileName) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      setFileName(cleanName);
    }

    const kb = file.size / 1024;
    if (kb > 1024) {
      setFileSizeStr(`${(kb / 1024).toFixed(1)} MB`);
    } else {
      setFileSizeStr(`${Math.round(kb)} KB`);
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFileDataUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const determineFileType = (name: string): 'pdf' | 'doc' | 'sheet' | 'image' | 'video' | 'other' => {
    const ext = name.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return 'pdf';
    if (['doc', 'docx'].includes(ext || '')) return 'doc';
    if (['xls', 'xlsx', 'csv'].includes(ext || '')) return 'sheet';
    if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'].includes(ext || '')) return 'image';
    if (['mp4', 'webm', 'mov', 'avi', 'mkv', 'm4v'].includes(ext || '')) return 'video';
    return 'other';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!fileName.trim()) {
      setErrorMessage('Please provide a Document Name / File Title.');
      return;
    }

    if (!selectedFolder) {
      setErrorMessage('Please select a destination folder.');
      return;
    }

    setIsUploading(true);

    setTimeout(() => {
      const origName = selectedFileObj ? selectedFileObj.name : `${fileName}.pdf`;
      const fType = determineFileType(origName);

      uploadFile({
        folderId: selectedFolder,
        fileName: fileName.trim(),
        originalFileName: origName,
        fileType: fType,
        fileSize: selectedFileObj ? fileSizeStr : '1.2 MB',
        fileDataUrl: fileDataUrl,
        referenceNo: referenceNo.trim(),
        remarks: remarks.trim(),
        targetBarangay: isAdmin ? targetBarangay : undefined,
      });

      setIsUploading(false);
      setUploadSuccess(true);

      setTimeout(() => {
        setFileName('');
        setSelectedFileObj(null);
        setFileDataUrl(undefined);
        setRemarks('');
        onClose();
      }, 700);
    }, 400);
  };

  const targetFolderObj = folders.find((f) => f.id === selectedFolder);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden my-6">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-850">
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
              isAdmin
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                : 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
            }`}>
              {isAdmin ? <Send className="w-5 h-5" /> : <Upload className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-white leading-tight">
                {isAdmin ? 'Admin Send Document to Barangay' : 'Upload New Document'}
              </h3>
              <p className="text-xs text-slate-400">
                {isAdmin
                  ? 'Send official directives, files, or responses to barangays'
                  : 'Select target folder and specify the custom document title'}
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

          {uploadSuccess && (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {isAdmin ? 'Document successfully sent to barangay!' : 'Document uploaded successfully!'}
              </span>
            </div>
          )}

          {/* Folder Selector */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
              <FolderClosed className="w-3.5 h-3.5 text-emerald-400" />
              <span>Destination Folder</span>
            </label>
            <select
              value={selectedFolder}
              onChange={(e) => setSelectedFolder(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              {uploadableFolders.map((f) => (
                <option key={f.id} value={f.id}>
                  📁 {f.name}
                </option>
              ))}
            </select>
            {targetFolderObj && (
              <p className="text-[11px] text-slate-400 mt-1 italic">
                {targetFolderObj.description}
              </p>
            )}
          </div>

          {/* Admin Recipient / Target Barangay Selector */}
          {isAdmin && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-blue-400" />
                <span>Recipient / Target Barangay</span>
              </label>
              <select
                value={targetBarangay}
                onChange={(e) => setTargetBarangay(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="All Barangays">All 14 Barangays (Municipal Directive / Broadcast)</option>
                {BARANGAYS_LIST.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-400 mt-1 italic">
                Send to a specific barangay or broadcast municipal-wide.
              </p>
            </div>
          )}

          {/* File Picker / Dropzone */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center justify-between">
              <span>Choose Document, Image, or Video File</span>
              <span className="text-[10px] text-emerald-400 font-semibold">PDF · DOC · XLS · JPG · PNG · MP4</span>
            </label>
            <input
              ref={fileInputRef}
              type="file"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileSelect(e.target.files[0]);
                }
              }}
              accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.png,.jpg,.jpeg,.webp,.gif,.mp4,.webm,.mov,.avi,.mkv"
              className="hidden"
            />

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`p-4 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-emerald-500 bg-emerald-950/20'
                  : 'border-slate-700 hover:border-slate-500 bg-slate-950/50'
              }`}
            >
              {selectedFileObj ? (
                <div className="flex items-center justify-center gap-3 text-left">
                  {selectedFileObj.type.startsWith('image/') && fileDataUrl ? (
                    <img
                      src={fileDataUrl}
                      alt="Preview"
                      className="w-12 h-12 rounded-lg object-cover border border-emerald-500/40 shrink-0"
                    />
                  ) : selectedFileObj.type.startsWith('video/') ? (
                    <div className="w-12 h-12 rounded-lg bg-pink-900/40 text-pink-400 border border-pink-500/30 flex items-center justify-center shrink-0">
                      <VideoIcon className="w-6 h-6" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-emerald-900/40 text-emerald-400 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate max-w-xs">
                      {selectedFileObj.name}
                    </p>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                      <span className="font-mono">{fileSizeStr}</span>
                      <span>·</span>
                      <span className="uppercase text-[10px] text-emerald-400 font-bold">
                        {determineFileType(selectedFileObj.name)}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFileObj(null);
                      setFileDataUrl(undefined);
                    }}
                    className="p-1 text-slate-400 hover:text-rose-400 ml-auto"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-center gap-2 mb-1.5 text-slate-400">
                    <Upload className="w-6 h-6 text-emerald-400" />
                    <ImageIcon className="w-5 h-5 text-purple-400" />
                    <VideoIcon className="w-5 h-5 text-pink-400" />
                  </div>
                  <p className="text-xs font-medium text-slate-300">
                    Drag and drop file here, or{' '}
                    <span className="text-emerald-400 underline font-semibold">browse computer</span>
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Supports Official Documents (PDF, Word, Excel), Photos/Scans (JPG, PNG), and Field Videos (MP4, WebM)
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Mandatory Custom File Name */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-emerald-400" />
              <span>Document Name / File Title <span className="text-rose-400">*</span></span>
            </label>
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="e.g. Barangay Clearance - Juan Dela Cruz (Tricycle Permit)"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              required
            />
            <p className="text-[10px] text-slate-400 mt-1">
              Provide a clear title for indexing and retrieval by municipal administrators.
            </p>
          </div>

          {/* Reference Control Number */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-slate-400" />
              <span>Reference / Control Number</span>
            </label>
            <input
              type="text"
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              placeholder="e.g. POB-CLR-2026-001"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Remarks / Notes */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Description / Notes
            </label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Specify purpose, payment receipt number, or audit notes..."
              rows={2}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Submit Action */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUploading}
              className={`px-4 py-2 ${
                isAdmin
                  ? 'bg-blue-600 hover:bg-blue-500'
                  : 'bg-emerald-600 hover:bg-emerald-500'
              } disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-2`}
            >
              {isAdmin ? <Send className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
              <span>
                {isUploading
                  ? isAdmin ? 'Sending Document...' : 'Uploading Document...'
                  : isAdmin ? 'Send Document to Barangay' : 'Upload Document'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
