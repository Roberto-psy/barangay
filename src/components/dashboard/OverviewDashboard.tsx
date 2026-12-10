import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  FolderClosed,
  Upload,
  Download,
  Eye,
  ShieldCheck,
  FileCheck2,
  TrendingUp,
  Banknote,
  AlertTriangle,
  Megaphone,
  TableProperties,
  ArrowRight,
  Building2,
  Clock,
  Plus,
  UserCheck,
  CloudRain,
  FolderPlus,
  Building,
  Palette,
  Users,
  MessageSquare,
} from 'lucide-react';
import { Folder } from '../../types';

interface OverviewDashboardProps {
  onOpenUpload: (folderId?: string) => void;
  onOpenFolderManager: () => void;
  onOpenBroadcastUpload: () => void;
  onOpenCustomization?: () => void;
  onOpenAccountManager?: () => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  onOpenUpload,
  onOpenFolderManager,
  onOpenBroadcastUpload,
  onOpenCustomization,
  onOpenAccountManager,
}) => {
  const {
    currentUser,
    folders,
    files,
    sitrep,
    unreadMessageCount,
    setActiveTab,
    setSelectedFolderId,
    downloadFile,
    setPreviewFile,
  } = useApp();

  const isAdmin = currentUser?.role === 'admin';
  const myBarangay = currentUser?.barangay;

  const myBarangayFiles = files.filter(
    (f) => f.barangay === myBarangay || (isAdmin && f.uploadedByRole === 'admin')
  );

  const getFolderIcon = (iconName: string, folderName?: string) => {
    if (folderName?.includes('BDRRM')) return <ShieldCheck className="w-5 h-5 text-blue-400" />;
    if (folderName?.includes('Incident')) return <AlertTriangle className="w-5 h-5 text-rose-400" />;
    if (folderName?.includes('Certification')) return <FileCheck2 className="w-5 h-5 text-emerald-400" />;
    if (folderName?.includes('Utilization')) return <Banknote className="w-5 h-5 text-amber-400" />;
    if (folderName?.includes('AIP')) return <TrendingUp className="w-5 h-5 text-indigo-400" />;
    if (folderName?.includes('BDP')) return <Building className="w-5 h-5 text-purple-400" />;

    switch (iconName) {
      case 'ShieldCheck':
        return <ShieldCheck className="w-5 h-5 text-emerald-400" />;
      case 'FileCheck2':
        return <FileCheck2 className="w-5 h-5 text-blue-400" />;
      case 'TrendingUp':
        return <TrendingUp className="w-5 h-5 text-indigo-400" />;
      case 'Banknote':
        return <Banknote className="w-5 h-5 text-amber-400" />;
      case 'AlertTriangle':
        return <AlertTriangle className="w-5 h-5 text-rose-400" />;
      case 'Megaphone':
        return <Megaphone className="w-5 h-5 text-purple-400" />;
      case 'TableProperties':
        return <TableProperties className="w-5 h-5 text-teal-400" />;
      default:
        return <FolderClosed className="w-5 h-5 text-slate-300" />;
    }
  };

  const handleOpenFolder = (folder: Folder) => {
    if (folder.category === 'collaborative_sheet') {
      setActiveTab('setrip');
    } else if (folder.category === 'broadcast') {
      setActiveTab('admin_broadcast');
      setSelectedFolderId(folder.id);
    } else {
      setSelectedFolderId(folder.id);
      setActiveTab('folder_view');
    }
  };

  const activeSitrepLogs = sitrep.rows.length;
  const criticalWeatherCount = sitrep.rows.filter(
    (r) => r.severityLevel === 'Heavy / Critical' || r.waterLevelStatus === 'Critical / Overflow'
  ).length;

  const currentLogo =
    currentUser?.customLogoUrl ||
    (isAdmin ? '/assets/aistudio/image_9cbb8123.png' : '/assets/aistudio/image_121e7270.png');

  return (
    <div className="space-y-6">
      
      {/* Floating Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-slate-950/45 backdrop-blur-md shadow-2xl transition-all">
        <div className="relative z-10 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            {/* Top Badge with Barangay Official Seal / MDRRMO Badge */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <div className="flex items-center gap-2.5 px-3 py-1.5 bg-slate-950/70 backdrop-blur-md rounded-full border border-white/20 shadow-lg">
                <img
                  src={currentLogo}
                  alt="Official Seal"
                  className="w-8 h-8 object-contain filter drop-shadow-md rounded-full bg-slate-900/50 p-0.5 border border-white/25"
                />
                <span className="text-xs font-bold text-amber-300 tracking-wide uppercase">
                  {isAdmin ? 'MDRRMO LAKEWOOD' : currentUser?.barangay}
                </span>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 text-xs font-semibold backdrop-blur-xs shadow-xs">
                <Building2 className="w-3.5 h-3.5" />
                <span>
                  {isAdmin ? 'Central Disaster Command Operations' : 'Barangay Information & Document Portal'}
                </span>
              </div>
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-tight drop-shadow-md">
              Welcome, {currentUser?.username || 'Barangay Officer'}!
            </h1>

            <p className="text-xs sm:text-sm text-slate-100 mt-2 leading-relaxed drop-shadow-sm font-medium">
              Official disaster management & document submission system for the <strong className="text-white">Municipality of Lakewood</strong>. 
              Manage mandatory barangay folders: 
              <span className="text-emerald-300 font-bold"> Barangay Certification, Incident Report, BDRRM PLAN, Barangay Utilization, Barangay AIP, BDP</span>, 
              and the real-time collaborative Climate & Disaster SITREP matrix.
            </p>

            {/* Floating Action CTAs */}
            <div className="flex flex-wrap items-center gap-2.5 mt-6">
              <button
                onClick={() => onOpenUpload()}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-950/40 hover:shadow-emerald-500/25 flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-95 backdrop-blur-xs"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Document</span>
              </button>

              <button
                onClick={() => setActiveTab('setrip')}
                className="px-4 py-2.5 rounded-xl bg-teal-500/30 hover:bg-teal-500/40 text-teal-200 border border-teal-400/40 text-xs font-bold shadow-lg flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-95 backdrop-blur-xs"
              >
                <CloudRain className="w-4 h-4 text-teal-300" />
                <span>SITREP Climate Matrix</span>
              </button>

              <button
                onClick={() => setActiveTab('messages')}
                className="px-4 py-2.5 rounded-xl bg-sky-500/30 hover:bg-sky-500/40 text-sky-100 border border-sky-400/40 text-xs font-bold shadow-lg flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-95 backdrop-blur-xs"
              >
                <MessageSquare className="w-4 h-4 text-sky-300" />
                <span>Messages</span>
                {unreadMessageCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-mono tabular-nums text-[10px] font-bold">
                    {unreadMessageCount}
                  </span>
                )}
              </button>

              {onOpenCustomization && (
                <button
                  onClick={onOpenCustomization}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/40 text-indigo-200 border border-indigo-400/40 text-xs font-bold shadow-lg flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-95 backdrop-blur-xs"
                  title="Change your Barangay Seal and Dashboard Background"
                >
                  <Palette className="w-4 h-4 text-indigo-300" />
                  <span>Customize Logo & Background</span>
                </button>
              )}

              {isAdmin && (
                <button
                  onClick={onOpenFolderManager}
                  className="px-4 py-2.5 rounded-xl bg-amber-500/30 hover:bg-amber-500/40 text-amber-200 border border-amber-400/40 text-xs font-bold shadow-lg flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-95 backdrop-blur-xs"
                >
                  <FolderPlus className="w-4 h-4 text-amber-300" />
                  <span>Add / Manage Folders</span>
                </button>
              )}

              {isAdmin && onOpenAccountManager && (
                <button
                  onClick={onOpenAccountManager}
                  className="px-4 py-2.5 rounded-xl bg-rose-600/30 hover:bg-rose-600/40 text-rose-200 border border-rose-400/40 text-xs font-bold shadow-lg flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-95 backdrop-blur-xs"
                  title="Manage and Delete Barangay Accounts"
                >
                  <Users className="w-4 h-4 text-rose-300" />
                  <span>Manage Barangay Accounts</span>
                </button>
              )}
            </div>
          </div>

          {/* User Account Info Floating Glass Card */}
          <div className="bg-slate-950/60 border border-white/20 rounded-2xl p-5 backdrop-blur-md min-w-[230px] self-start md:self-auto shadow-2xl">
            <div className="flex items-center gap-3 mb-2">
              <img
                src={currentLogo}
                alt="Account Seal"
                className="w-10 h-10 object-contain rounded-xl bg-slate-900/60 p-1 border border-white/20 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[10px] text-slate-300 uppercase tracking-wider font-bold">
                  Active User Account
                </p>
                <p className="text-sm font-extrabold text-white truncate drop-shadow-xs">
                  {currentUser?.username}
                </p>
              </div>
            </div>
            <p className="text-xs text-emerald-300 font-semibold truncate">
              {currentUser?.position}
            </p>
            <div className="mt-3 pt-3 border-t border-white/10 text-xs text-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-1.5 truncate">
                <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">{currentUser?.barangay}</span>
              </div>
            </div>
            {onOpenCustomization && (
              <button
                onClick={onOpenCustomization}
                className="mt-3 w-full py-1 px-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-indigo-300 hover:text-white flex items-center justify-center gap-1.5 transition-colors"
              >
                <Palette className="w-3 h-3 text-indigo-400" />
                <span>Change Logo / Background</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Metric KPI Cards - Floating Glass */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Total Uploaded Files */}
        <div className="p-4 rounded-2xl bg-slate-950/45 backdrop-blur-md border border-white/15 hover:border-white/30 shadow-xl hover:bg-slate-950/60 transition-all">
          <p className="text-xs text-slate-300 font-medium">Total Uploaded Documents</p>
          <p className="text-2xl font-extrabold text-white font-mono tabular-nums mt-1 drop-shadow-sm">
            {files.length}
          </p>
          <p className="text-[11px] text-slate-300 mt-0.5">
            Across all 14 Lakewood barangays
          </p>
        </div>

        {/* My Barangay Files */}
        <div className="p-4 rounded-2xl bg-slate-950/45 backdrop-blur-md border border-white/15 hover:border-white/30 shadow-xl hover:bg-slate-950/60 transition-all">
          <p className="text-xs text-slate-300 font-medium">My Barangay Submissions</p>
          <p className="text-2xl font-extrabold text-emerald-300 font-mono tabular-nums mt-1 drop-shadow-sm">
            {myBarangayFiles.length}
          </p>
          <p className="text-[11px] text-slate-300 mt-0.5">
            {currentUser?.barangay || 'Total files'}
          </p>
        </div>

        {/* SITREP Climate Logs */}
        <div className="p-4 rounded-2xl bg-slate-950/45 backdrop-blur-md border border-white/15 hover:border-white/30 shadow-xl hover:bg-slate-950/60 transition-all">
          <p className="text-xs text-slate-300 font-medium">SITREP Climate Reports</p>
          <p className="text-2xl font-extrabold text-teal-300 font-mono tabular-nums mt-1 drop-shadow-sm">
            {activeSitrepLogs}
          </p>
          <p className="text-[11px] text-slate-300 mt-0.5">
            {criticalWeatherCount} under Critical/Heavy alert
          </p>
        </div>

        {/* Municipal Directives */}
        <div className="p-4 rounded-2xl bg-slate-950/45 backdrop-blur-md border border-white/15 hover:border-white/30 shadow-xl hover:bg-slate-950/60 transition-all">
          <p className="text-xs text-slate-300 font-medium">MDRRMO Advisories</p>
          <p className="text-2xl font-extrabold text-purple-300 font-mono tabular-nums mt-1 drop-shadow-sm">
            {files.filter((f) => f.folderId === 'folder-admin-broadcast').length}
          </p>
          <p className="text-[11px] text-slate-300 mt-0.5">
            Downloadable guidelines & circulars
          </p>
        </div>
      </div>

      {/* Main Section: Required Dashboard Folders */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight flex items-center gap-2 drop-shadow-sm">
              <FolderClosed className="w-5 h-5 text-emerald-400" />
              <span>Official Barangay Folders</span>
            </h2>
            <p className="text-xs text-slate-200 drop-shadow-xs">
              Upload and manage certifications, incident reports, BDRRM plans, financial utilization, AIP, and BDP.
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={onOpenFolderManager}
              className="text-xs text-amber-300 hover:text-amber-200 font-bold flex items-center gap-1.5 self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-amber-500/25 border border-amber-400/40 backdrop-blur-md shadow-md hover:scale-105 transition-all"
            >
              <FolderPlus className="w-3.5 h-3.5 text-amber-300" />
              <span>Add / Manage Folders</span>
            </button>
          )}
        </div>

        {/* Folder Grid - Floating Glass */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {folders.map((folder) => {
            const folderFileCount = isAdmin
              ? files.filter((f) => f.folderId === folder.id).length
              : files.filter(
                  (f) =>
                    f.folderId === folder.id &&
                    (f.barangay === currentUser?.barangay ||
                      (currentUser?.name && f.uploadedBy.includes(currentUser.name)))
                ).length;
            const isCollab = folder.category === 'collaborative_sheet';
            const isBroadcast = folder.category === 'broadcast';

            return (
              <div
                key={folder.id}
                className="bg-slate-950/45 hover:bg-slate-950/65 backdrop-blur-md border border-white/15 hover:border-emerald-400/50 rounded-2xl p-5 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-xs border border-white/20 flex items-center justify-center shadow-xs">
                      {getFolderIcon(folder.iconName, folder.name)}
                    </div>
                    <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-slate-950/80 text-slate-200 border border-white/15">
                      {isCollab
                        ? 'Live Matrix'
                        : isAdmin
                        ? `${folderFileCount} ${folderFileCount === 1 ? 'file' : 'files'}`
                        : `${folderFileCount} ${folderFileCount === 1 ? 'file' : 'files'}`}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors drop-shadow-xs">
                    {folder.name}
                  </h3>

                  <p className="text-xs text-slate-200 mt-2 line-clamp-2 leading-relaxed font-normal">
                    {folder.description}
                  </p>
                </div>

                {/* Folder Actions: Admin only clicks Open Folder; Barangay user has Open + Upload */}
                <div className="mt-5 pt-4 border-t border-white/10">
                  {isAdmin ? (
                    <button
                      onClick={() => handleOpenFolder(folder)}
                      className="w-full py-2.5 px-3 bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 hover:text-white border border-emerald-500/30 hover:border-emerald-400/50 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm active:scale-95"
                    >
                      <span>{isCollab ? 'Open SITREP Matrix' : 'Open Folder'}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenFolder(folder)}
                        className="flex-1 py-2 px-3 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                      >
                        <span>{isCollab ? 'Open SITREP Matrix' : 'Open Folder'}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                      </button>

                      {!isCollab && !isBroadcast && (
                        <button
                          onClick={() => onOpenUpload(folder.id)}
                          className="py-2 px-3 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-400/40 text-xs font-bold rounded-xl transition-all flex items-center gap-1 shadow-sm active:scale-95"
                          title="Upload document to this folder"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Files Feed - Floating Glass */}
      <div className="bg-slate-950/45 backdrop-blur-md border border-white/15 rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2 drop-shadow-xs">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>Recent Document Submissions</span>
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Latest certifications, incident reports, and compliance plans submitted by Lakewood barangays
            </p>
          </div>

          <button
            onClick={() => setActiveTab('folders')}
            className="text-xs text-emerald-300 hover:text-emerald-200 font-bold drop-shadow-xs"
          >
            View All →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950/60 text-slate-300 border-b border-white/10 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Document Title</th>
                <th className="py-3 px-4">Barangay</th>
                <th className="py-3 px-4">Folder</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {(isAdmin
                ? files
                : files.filter(
                    (f) =>
                      f.barangay === currentUser?.barangay ||
                      f.barangay === 'All Barangays' ||
                      f.status === 'Official Directive' ||
                      (currentUser?.name && f.uploadedBy.includes(currentUser.name))
                  )
              ).slice(0, 6).map((file) => {
                const targetFolder = folders.find((f) => f.id === file.folderId);

                return (
                  <tr key={file.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-bold text-white hover:text-emerald-300 transition-colors drop-shadow-xs">
                        {file.fileName}
                      </p>
                      <p className="text-[11px] text-slate-300 font-mono">{file.referenceNo}</p>
                    </td>

                    <td className="py-3 px-4 text-slate-200 font-medium">
                      {file.barangay}
                    </td>

                    <td className="py-3 px-4 text-slate-300">
                      {targetFolder?.name || 'Document'}
                    </td>

                    <td className="py-3 px-4 text-slate-300 font-mono text-[11px]">
                      {file.uploadedAt}
                    </td>

                    {/* Status & Barangay (tapad sa official directive) */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            file.status === 'Approved'
                              ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                              : file.status === 'Official Directive'
                              ? 'bg-purple-500/25 text-purple-300 border border-purple-400/40'
                              : 'bg-amber-500/25 text-amber-300 border border-amber-400/40'
                          }`}
                        >
                          {file.status}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-200 px-1.5 py-0.5 rounded bg-slate-900/80 border border-white/15 font-mono">
                          {file.barangay}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setPreviewFile(file)}
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white transition-colors"
                          title="Preview"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => downloadFile(file)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center gap-1 transition-all shadow-md active:scale-95"
                          title="Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
