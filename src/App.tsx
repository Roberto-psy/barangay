import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { OverviewDashboard } from './components/dashboard/OverviewDashboard';
import { FolderExplorer } from './components/folders/FolderExplorer';
import { SitrepSpreadsheetView } from './components/spreadsheet/SitrepSpreadsheetView';
import { AdminBroadcastView } from './components/broadcast/AdminBroadcastView';
import { AllUploadsView } from './components/admin/AllUploadsView';
import { MessagesView } from './components/messages/MessagesView';
import { UploadFileModal } from './components/folders/UploadFileModal';
import { AuthModal } from './components/auth/AuthModal';
import { AuthScreen } from './components/auth/AuthScreen';
import { FolderManagerModal } from './components/admin/FolderManagerModal';
import { AdminBroadcastUploadModal } from './components/admin/AdminBroadcastUploadModal';
import { AdminProfileModal } from './components/admin/AdminProfileModal';
import { BarangayCustomizationModal } from './components/modals/BarangayCustomizationModal';
import { AccountManagerModal } from './components/admin/AccountManagerModal';
import { FilePreviewModal } from './components/common/FilePreviewModal';
import { NotificationDrawer } from './components/notifications/NotificationDrawer';

const MainLayout: React.FC = () => {
  const { currentUser, activeTab, selectedFolderId } = useApp();

  // Modal Visibility States
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadTargetFolderId, setUploadTargetFolderId] = useState<string | null>(null);
  const [uploadTargetBarangay, setUploadTargetBarangay] = useState<string | null>(null);
  const [isFolderManagerOpen, setIsFolderManagerOpen] = useState(false);
  const [isBroadcastUploadOpen, setIsBroadcastUploadOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isCustomizationModalOpen, setIsCustomizationModalOpen] = useState(false);
  const [isAccountManagerOpen, setIsAccountManagerOpen] = useState(false);

  // If not logged in, render the AuthScreen interface FIRST as requested!
  if (!currentUser) {
    return <AuthScreen />;
  }

  const handleOpenUpload = (folderId?: string, targetBarangay?: string) => {
    setUploadTargetFolderId(folderId || selectedFolderId || null);
    setUploadTargetBarangay(targetBarangay || null);
    setIsUploadModalOpen(true);
  };

  return (
    <div className="h-screen max-h-screen overflow-hidden relative text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* Vivid, Crystal Clear Lake Lakewood Landscape Background (Or Custom Barangay Background) */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src={currentUser?.customBgUrl || '/assets/aistudio/image_9b65d8f0.png'}
          alt="Lakewood Landscape"
          className="w-full h-full object-cover object-center transition-all duration-500"
        />
        {/* Minimal soft glass wash to keep the lake vividly visible while floating all UI elements */}
        <div className="absolute inset-0 bg-slate-950/30 backdrop-blur-[0.5px]" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col h-full max-h-screen overflow-hidden">
        {/* Top Navbar (Fixed at top, never moves) */}
        <div className="shrink-0 z-20">
          <Navbar
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onOpenNotifications={() => setIsNotificationsOpen(true)}
            onOpenProfile={() => setIsProfileModalOpen(true)}
            onOpenCustomization={() => setIsCustomizationModalOpen(true)}
            onOpenAccountManager={() => setIsAccountManagerOpen(true)}
          />
        </div>

        <div className="flex-1 flex overflow-hidden min-h-0">
          {/* Responsive Sidebar (Desktop Fixed Panel with Independent Scroll & Mobile Drawer) */}
          <Sidebar
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            onOpenUpload={() => handleOpenUpload()}
            onOpenFolderManager={() => setIsFolderManagerOpen(true)}
            onOpenBroadcastUpload={() => setIsBroadcastUploadOpen(true)}
            onOpenProfile={() => setIsProfileModalOpen(true)}
            onOpenCustomization={() => setIsCustomizationModalOpen(true)}
            onOpenAccountManager={() => setIsAccountManagerOpen(true)}
          />

          {/* Main Viewport Content (Scrolls independently without moving sidebar) */}
          <main className="flex-1 overflow-y-auto min-h-0 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-8">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'dashboard' && (
              <OverviewDashboard
                onOpenUpload={handleOpenUpload}
                onOpenFolderManager={() => setIsFolderManagerOpen(true)}
                onOpenBroadcastUpload={() => setIsBroadcastUploadOpen(true)}
                onOpenCustomization={() => setIsCustomizationModalOpen(true)}
                onOpenAccountManager={() => setIsAccountManagerOpen(true)}
              />
            )}

            {(activeTab === 'folders' || activeTab === 'folder_view') && (
              <FolderExplorer onOpenUpload={handleOpenUpload} />
            )}

            {activeTab === 'setrip' && <SitrepSpreadsheetView />}

            {activeTab === 'admin_broadcast' && (
              <AdminBroadcastView
                onOpenBroadcastUpload={() => setIsBroadcastUploadOpen(true)}
              />
            )}

            {activeTab === 'admin_uploads' && <AllUploadsView />}

            {activeTab === 'messages' && <MessagesView />}
          </div>
        </main>
      </div>

      {/* Smartphone Bottom Navigation Bar */}
      <MobileNav
        onOpenUpload={() => handleOpenUpload()}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
      />

      {/* Modals & Drawers */}
      <UploadFileModal
        isOpen={isUploadModalOpen}
        onClose={() => {
          setIsUploadModalOpen(false);
          setUploadTargetBarangay(null);
        }}
        defaultFolderId={uploadTargetFolderId}
        defaultTargetBarangay={uploadTargetBarangay}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <FolderManagerModal
        isOpen={isFolderManagerOpen}
        onClose={() => setIsFolderManagerOpen(false)}
      />

      <AdminBroadcastUploadModal
        isOpen={isBroadcastUploadOpen}
        onClose={() => setIsBroadcastUploadOpen(false)}
      />

      <AdminProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />

      <BarangayCustomizationModal
        isOpen={isCustomizationModalOpen}
        onClose={() => setIsCustomizationModalOpen(false)}
      />

      <AccountManagerModal
        isOpen={isAccountManagerOpen}
        onClose={() => setIsAccountManagerOpen(false)}
      />

      <FilePreviewModal />

      <NotificationDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
