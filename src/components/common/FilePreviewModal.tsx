import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Download,
  Printer,
  Shield,
  Trash2,
  Image as ImageIcon,
  Video as VideoIcon,
  Film,
} from 'lucide-react';

export const FilePreviewModal: React.FC = () => {
  const { previewFile, setPreviewFile, downloadFile, deleteFile, currentUser, folders } = useApp();

  if (!previewFile) return null;

  const targetFolder = folders.find((f) => f.id === previewFile.folderId);
  const canDelete =
    currentUser?.role === 'admin' ||
    currentUser?.barangay === previewFile.barangay ||
    (currentUser?.name && previewFile.uploadedBy.includes(currentUser.name));

  const handlePrint = () => {
    window.print();
  };

  const handleDelete = () => {
    if (
      window.confirm(
        `Are you sure you want to delete "${previewFile.fileName}"? This cannot be undone.`
      )
    ) {
      deleteFile(previewFile.id);
      setPreviewFile(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto print:p-0 print:bg-white">
      <div className="relative w-full max-w-2xl bg-white text-slate-900 rounded-2xl shadow-2xl overflow-hidden my-6 border border-slate-300 print:border-none print:shadow-none">
        
        {/* Top Control Bar (Hidden when printing) */}
        <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between border-b border-slate-800 print:hidden">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold tracking-tight">
              Official Barangay Document & Media Archive
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => downloadFile(previewFile)}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
            <button
              onClick={handlePrint}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              title="Print Document"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPreviewFile(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Media Preview Box (For Images & Videos) */}
        {previewFile.fileType === 'image' && previewFile.fileDataUrl && (
          <div className="p-4 bg-slate-950 border-b border-slate-200 text-center">
            <div className="flex items-center justify-center gap-2 mb-2 text-slate-400 text-xs font-medium">
              <ImageIcon className="w-4 h-4 text-purple-400" />
              <span>Attached High-Resolution Photo / Document Scan</span>
            </div>
            <img
              src={previewFile.fileDataUrl}
              alt={previewFile.fileName}
              className="max-h-[380px] max-w-full mx-auto object-contain rounded-xl border border-white/20 shadow-lg"
            />
          </div>
        )}

        {previewFile.fileType === 'video' && (
          <div className="p-4 bg-slate-950 border-b border-slate-200 text-center">
            <div className="flex items-center justify-center gap-2 mb-2 text-slate-400 text-xs font-medium">
              <Film className="w-4 h-4 text-pink-400" />
              <span>Field Incident / Climate Video Footage</span>
            </div>
            {previewFile.fileDataUrl ? (
              <video
                controls
                src={previewFile.fileDataUrl}
                className="w-full max-h-[380px] rounded-xl bg-black border border-white/20 shadow-lg"
              >
                Your browser does not support HTML5 video streaming.
              </video>
            ) : (
              <div className="py-12 px-4 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
                <VideoIcon className="w-10 h-10 mx-auto text-pink-400 mb-2" />
                <p className="text-sm font-semibold">{previewFile.fileName}</p>
                <p className="text-xs text-slate-500 mt-1">
                  Video file ({previewFile.fileSize}) recorded and archived by {previewFile.barangay}.
                </p>
                <button
                  onClick={() => downloadFile(previewFile)}
                  className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Video</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Document Body (Official LGU Style) */}
        <div className="p-8 sm:p-10 space-y-6 bg-[#fcfcfc]">
          
          {/* Official Letterhead */}
          <div className="text-center border-b border-slate-300 pb-6 relative">
            <div className="flex items-center justify-center mb-3">
              <img
                src="/assets/aistudio/image_9cbb8123.png"
                alt="MDRRMO Lakewood Badge"
                className="w-18 h-18 object-contain filter drop-shadow-md"
              />
            </div>
            <p className="text-xs tracking-widest uppercase text-slate-500 font-semibold">
              Republic of the Philippines · Province of Zamboanga del Sur
            </p>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight uppercase mt-0.5">
              MDRRMO LAKEWOOD · {previewFile.barangay}
            </h2>
            <p className="text-xs text-slate-600 font-medium">
              Barangay Disaster Risk Reduction & Management / Official Information System
            </p>
          </div>

          {/* Document Reference Stamp */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs border border-slate-200 bg-slate-50 rounded-lg p-3 font-mono">
            <div>
              <span className="text-slate-500">CONTROL NO: </span>
              <span className="font-bold text-slate-900">{previewFile.referenceNo}</span>
            </div>
            <div>
              <span className="text-slate-500">DATE: </span>
              <span className="font-bold text-slate-900">{previewFile.uploadedAt}</span>
            </div>
            <div>
              <span className="text-slate-500">STATUS: </span>
              <span className="font-bold text-emerald-700">{previewFile.status}</span>
            </div>
          </div>

          {/* Main Title */}
          <div className="text-center py-2">
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 uppercase tracking-tight">
              {previewFile.fileName}
            </h3>
            <p className="text-xs text-slate-500 mt-1 font-mono">
              Folder: {targetFolder?.name || 'Documents'} · Type: <span className="uppercase font-bold text-emerald-700">{previewFile.fileType}</span> · Original File: {previewFile.originalFileName}
            </p>
          </div>

          {/* Body Content / Remarks */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed shadow-2xs">
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                Details & Document Description
              </h4>
              <p className="text-slate-800 whitespace-pre-wrap">
                {previewFile.remarks ||
                  'This record is officially registered in the BarangayConnect Portal for municipal compliance, climate auditing, and public records.'}
              </p>
            </div>

            {previewFile.adminFeedback && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                <span className="font-bold uppercase tracking-wider block text-[10px] text-amber-700 mb-0.5">
                  Administrative Review & Notes:
                </span>
                <p>{previewFile.adminFeedback}</p>
              </div>
            )}
          </div>

          {/* Signatures / Uploader Block */}
          <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-300 text-xs">
            <div>
              <p className="text-[11px] text-slate-500 uppercase font-semibold">Prepared & Uploaded By:</p>
              <p className="font-bold text-slate-900 mt-4 underline text-sm">
                {previewFile.uploadedBy}
              </p>
              <p className="text-slate-600">{previewFile.barangay}</p>
            </div>

            <div className="text-right">
              <p className="text-[11px] text-slate-500 uppercase font-semibold">System Verification:</p>
              <p className="font-bold text-slate-900 mt-4 text-sm font-mono">
                BARANGAYCONNECT-VERIFIED
              </p>
              <p className="text-slate-500 text-[11px]">Municipal Document Archive</p>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="bg-slate-100 border-t border-slate-300 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 print:hidden">
          <div className="flex items-center gap-3">
            <span>Size: {previewFile.fileSize}</span>
            {canDelete && (
              <button
                onClick={handleDelete}
                className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                title="Delete this uploaded file"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete File</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPreviewFile(null)}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-lg transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => downloadFile(previewFile)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Record</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

