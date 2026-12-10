import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Folder } from '../../types';
import {
  X,
  FolderPlus,
  FolderClosed,
  Trash2,
  Edit2,
  Check,
} from 'lucide-react';

interface FolderManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FolderManagerModal: React.FC<FolderManagerModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { folders, createFolder, updateFolder, deleteFolder, files } = useApp();

  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderDesc, setNewFolderDesc] = useState('');
  const [newFolderCategory, setNewFolderCategory] = useState<Folder['category']>('uploadable');
  const [newFolderIcon, setNewFolderIcon] = useState('FolderClosed');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    createFolder({
      name: newFolderName.trim(),
      description: newFolderDesc.trim() || 'Folder for official barangay document records.',
      category: newFolderCategory,
      iconName: newFolderIcon,
      color: 'emerald',
      allowedTypes: ['pdf', 'doc', 'sheet', 'image'],
    });

    setNewFolderName('');
    setNewFolderDesc('');
  };

  const startEdit = (f: Folder) => {
    setEditingId(f.id);
    setEditName(f.name);
    setEditDesc(f.description);
  };

  const saveEdit = (id: string) => {
    updateFolder(id, { name: editName, description: editDesc });
    setEditingId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-850">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <FolderPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white leading-tight">
                Folder Management Console
              </h3>
              <p className="text-xs text-slate-400">
                Create and organize uploadable folders accessible to all barangays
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

        {/* Content Body */}
        <div className="p-6 space-y-6">
          
          {/* Create New Folder Form */}
          <form onSubmit={handleCreate} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
              <FolderPlus className="w-4 h-4" />
              <span>Create New Document Folder</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Folder Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="e.g. Senior Citizen & PWD Records"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Folder Category
                </label>
                <select
                  value={newFolderCategory}
                  onChange={(e) => setNewFolderCategory(e.target.value as Folder['category'])}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="uploadable">Uploadable by all Barangays</option>
                  <option value="broadcast">Admin Directives / Circulars Only</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Icon
                </label>
                <select
                  value={newFolderIcon}
                  onChange={(e) => setNewFolderIcon(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="FolderClosed">Standard Folder</option>
                  <option value="ShieldCheck">Shield / Security</option>
                  <option value="FileCheck2">Certificate / Check</option>
                  <option value="Banknote">Financial / Budget</option>
                  <option value="AlertTriangle">Emergency / DRRM</option>
                  <option value="TrendingUp">Accomplishment / Graph</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={newFolderDesc}
                  onChange={(e) => setNewFolderDesc(e.target.value)}
                  placeholder="What files should be uploaded here..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="pt-1 flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1.5"
              >
                <FolderPlus className="w-4 h-4" />
                <span>Add Folder</span>
              </button>
            </div>
          </form>

          {/* List of Existing Folders */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Active Folders ({folders.length})
            </h4>

            <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-950/60 overflow-hidden">
              {folders.map((f) => {
                const count = files.filter((file) => file.folderId === f.id).length;
                const isEditing = editingId === f.id;

                return (
                  <div key={f.id} className="p-3.5 flex items-center justify-between gap-3">
                    {isEditing ? (
                      <div className="flex-1 space-y-2">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300"
                        />
                      </div>
                    ) : (
                      <div className="flex items-start gap-3 min-w-0">
                        <FolderClosed className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">
                            {f.name}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {f.description}
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500 font-mono">
                            <span>{count} files</span>
                            <span>·</span>
                            <span>{f.category}</span>
                            {f.isSystemDefault && (
                              <>
                                <span>·</span>
                                <span className="text-amber-400">System Default</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isEditing ? (
                        <button
                          onClick={() => saveEdit(f.id)}
                          className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-500"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => startEdit(f)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                          title="Edit Folder"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}

                      {!f.isSystemDefault && (
                        <button
                          onClick={() => deleteFolder(f.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800"
                          title="Delete Folder"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
