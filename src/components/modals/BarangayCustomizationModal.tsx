import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Palette,
  Image as ImageIcon,
  CheckCircle2,
  RotateCcw,
  Upload,
  Sparkles,
  Shield,
  Layers,
} from 'lucide-react';

interface BarangayCustomizationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_LOGOS = [
  {
    name: 'Official Municipality of Lakewood Seal',
    url: '/assets/aistudio/image_121e7270.png',
    tag: 'Municipal Seal',
  },
  {
    name: 'MDRRMO Lakewood Shield Badge',
    url: '/assets/aistudio/image_9cbb8123.png',
    tag: 'MDRRMO Shield',
  },
  {
    name: 'Lakewood Eco-Tourism & DRRMO Crest',
    url: '/assets/aistudio/image_4e4f34c3.png',
    tag: 'Dual Crest',
  },
];

const PRESET_BACKGROUNDS = [
  {
    name: 'Lake Lakewood Landscape (Default)',
    url: '/assets/aistudio/image_9b65d8f0.png',
    description: 'Scenic aerial view of Lake Lakewood and lakeshore community',
  },
  {
    name: 'Lakewood Waterfront & Foothills',
    url: '/assets/aistudio/image_121e7270.png',
    description: 'Green mountain ridge with clear lake waters',
  },
];

export const BarangayCustomizationModal: React.FC<BarangayCustomizationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { currentUser, updateUserBranding } = useApp();
  const logoInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  const [activeSubTab, setActiveSubTab] = useState<'logo' | 'background'>('logo');
  const [selectedLogoUrl, setSelectedLogoUrl] = useState<string>('');
  const [selectedBgUrl, setSelectedBgUrl] = useState<string>('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  React.useEffect(() => {
    if (isOpen && currentUser) {
      setSelectedLogoUrl(
        currentUser.customLogoUrl ||
          (currentUser.role === 'admin'
            ? '/assets/aistudio/image_9cbb8123.png'
            : '/assets/aistudio/image_121e7270.png')
      );
      setSelectedBgUrl(currentUser.customBgUrl || '/assets/aistudio/image_9b65d8f0.png');
      setSaveSuccess(false);
    }
  }, [isOpen, currentUser]);

  if (!isOpen || !currentUser) return null;

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedLogoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedBgUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    updateUserBranding(currentUser.id, {
      customLogoUrl: selectedLogoUrl,
      customBgUrl: selectedBgUrl,
    });
    setSaveSuccess(true);
    setTimeout(() => {
      onClose();
    }, 900);
  };

  const handleResetDefaults = () => {
    const defaultLogo =
      currentUser.role === 'admin'
        ? '/assets/aistudio/image_9cbb8123.png'
        : '/assets/aistudio/image_121e7270.png';
    const defaultBg = '/assets/aistudio/image_9b65d8f0.png';

    setSelectedLogoUrl(defaultLogo);
    setSelectedBgUrl(defaultBg);
    updateUserBranding(currentUser.id, {
      customLogoUrl: defaultLogo,
      customBgUrl: defaultBg,
    });
    setSaveSuccess(true);
    setTimeout(() => {
      onClose();
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-850">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center shadow-xs">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white leading-tight">
                Dashboard & Barangay Customization
              </h3>
              <p className="text-xs text-slate-400">
                Change your official Barangay Logo and custom dashboard background
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-800 bg-slate-900/50 px-5 pt-3 gap-2">
          <button
            onClick={() => setActiveSubTab('logo')}
            className={`pb-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors ${
              activeSubTab === 'logo'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Barangay Official Logo</span>
          </button>
          <button
            onClick={() => setActiveSubTab('background')}
            className={`pb-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors ${
              activeSubTab === 'background'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Dashboard Background Image</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {saveSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Customizations saved successfully! Your dashboard has updated.</span>
            </div>
          )}

          {/* TAB 1: LOGO CUSTOMIZATION */}
          {activeSubTab === 'logo' && (
            <div className="space-y-6">
              {/* Current Preview */}
              <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row items-center gap-6">
                <div className="relative w-24 h-24 rounded-2xl bg-slate-900 border-2 border-indigo-500/50 p-2 flex items-center justify-center shrink-0 shadow-lg">
                  <img
                    src={selectedLogoUrl}
                    alt="Active Logo Preview"
                    className="w-full h-full object-contain filter drop-shadow-md"
                  />
                  <span className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full bg-indigo-600 text-[10px] font-bold text-white uppercase shadow-sm">
                    Active
                  </span>
                </div>
                <div className="text-center sm:text-left flex-1">
                  <h4 className="text-sm font-bold text-white">
                    {currentUser.barangay} Official Seal
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    This logo appears in your dashboard header, official certifications, report cards, and top navigation.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <button
                      onClick={() => logoInputRef.current?.click()}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Your Barangay Seal (PNG / JPG)</span>
                    </button>
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Preset Seals */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Or Pick an Official Municipal Preset Seal:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {PRESET_LOGOS.map((preset) => (
                    <div
                      key={preset.url}
                      onClick={() => setSelectedLogoUrl(preset.url)}
                      className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
                        selectedLogoUrl === preset.url
                          ? 'border-indigo-500 bg-indigo-950/30 ring-1 ring-indigo-500'
                          : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                      }`}
                    >
                      <div className="w-16 h-16 mx-auto mb-2 flex items-center justify-center">
                        <img
                          src={preset.url}
                          alt={preset.name}
                          className="max-w-full max-h-full object-contain drop-shadow-sm"
                        />
                      </div>
                      <p className="text-xs font-semibold text-slate-200 truncate">
                        {preset.name}
                      </p>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {preset.tag}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: BACKGROUND CUSTOMIZATION */}
          {activeSubTab === 'background' && (
            <div className="space-y-6">
              {/* Current Preview */}
              <div className="rounded-2xl border border-slate-800 overflow-hidden bg-slate-950">
                <div className="relative h-44 w-full">
                  <img
                    src={selectedBgUrl}
                    alt="Active Background Preview"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[0.5px]" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                    <div>
                      <span className="px-2 py-0.5 rounded bg-black/60 text-[10px] font-mono border border-white/20">
                        Live Preview
                      </span>
                      <p className="text-sm font-bold text-white drop-shadow-md mt-1">
                        Dashboard Background Preview
                      </p>
                    </div>
                    <button
                      onClick={() => bgInputRef.current?.click()}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-md"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Custom Photo</span>
                    </button>
                    <input
                      ref={bgInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleBgUpload}
                      className="hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Presets */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Select Scenic Lakewood Preset Background:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PRESET_BACKGROUNDS.map((preset) => (
                    <div
                      key={preset.url}
                      onClick={() => setSelectedBgUrl(preset.url)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center gap-3 ${
                        selectedBgUrl === preset.url
                          ? 'border-emerald-500 bg-emerald-950/30 ring-1 ring-emerald-500'
                          : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                      }`}
                    >
                      <img
                        src={preset.url}
                        alt={preset.name}
                        className="w-16 h-12 object-cover rounded-lg border border-white/10 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-200 truncate">
                          {preset.name}
                        </p>
                        <p className="text-[11px] text-slate-400 line-clamp-1">
                          {preset.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-850 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-2 text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Official Lakewood Defaults</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Apply & Save Customization</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
