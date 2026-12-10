import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  useApp,
  ADMIN_UNIT_KEY,
  getUserUnitKey,
  getDmThreadId,
} from '../../context/AppContext';
import { BARANGAYS_LIST } from '../../data/initialData';
import { ChatMessage } from '../../types';
import {
  MessageSquare,
  Send,
  Search,
  Radio,
  Shield,
  Building2,
  AlertTriangle,
  Paperclip,
  X,
  Download,
  Trash2,
  ChevronLeft,
  FileText,
  Image as ImageIcon,
} from 'lucide-react';

interface ConversationEntry {
  threadId: string;
  title: string;
  subtitle: string;
  isChannel: boolean;
  isAdminUnit: boolean;
  logoUrl?: string;
  lastMessage?: ChatMessage;
  unreadCount: number;
}

export const MessagesView: React.FC = () => {
  const {
    currentUser,
    users,
    messages,
    selectedThreadId,
    setSelectedThreadId,
    sendMessage,
    markThreadAsRead,
    deleteMessage,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'unread'>('all');
  const [draftText, setDraftText] = useState('');
  const [priority, setPriority] = useState<'normal' | 'urgent'>('normal');
  const [attachment, setAttachment] = useState<{
    name: string;
    dataUrl: string;
    type: 'image' | 'file';
  } | null>(null);
  const [attachmentError, setAttachmentError] = useState('');
  const [mobileShowThread, setMobileShowThread] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const myUnitKey = getUserUnitKey(currentUser);
  const isAdmin = currentUser?.role === 'admin';

  // Build unified directory of units (Admin + all registered barangays + all 14 BARANGAYS_LIST)
  const conversations: ConversationEntry[] = useMemo(() => {
    if (!currentUser) return [];

    const unitMap = new Map<
      string,
      { title: string; subtitle: string; isAdminUnit: boolean; logoUrl?: string }
    >();

    if (!isAdmin) {
      const adminUser = users.find((u) => u.role === 'admin');
      unitMap.set(ADMIN_UNIT_KEY, {
        title: ADMIN_UNIT_KEY,
        subtitle: adminUser?.name || 'MDRRMO Operations Center',
        isAdminUnit: true,
        logoUrl: adminUser?.customLogoUrl || '/assets/aistudio/image_9cbb8123.png',
      });
    }

    // Add all standard 14 Lakewood barangays
    BARANGAYS_LIST.forEach((b) => {
      if (b !== myUnitKey) {
        const registered = users.find((u) => u.role === 'barangay' && u.barangay === b);
        unitMap.set(b, {
          title: b,
          subtitle: registered
            ? `${registered.name} · ${registered.position}`
            : 'Barangay Operations Desk',
          isAdminUnit: false,
          logoUrl: registered?.customLogoUrl,
        });
      }
    });

    // Add any custom registered barangays not in BARANGAYS_LIST
    users.forEach((u) => {
      if (u.role === 'barangay' && u.barangay !== myUnitKey && !unitMap.has(u.barangay)) {
        unitMap.set(u.barangay, {
          title: u.barangay,
          subtitle: `${u.name} · ${u.position}`,
          isAdminUnit: false,
          logoUrl: u.customLogoUrl,
        });
      }
    });

    const buildStats = (threadId: string) => {
      const threadMsgs = messages.filter((m) => m.threadId === threadId);
      const lastMessage = threadMsgs[threadMsgs.length - 1];
      const unreadCount = threadMsgs.filter(
        (m) => m.senderId !== currentUser.id && !m.readBy.includes(currentUser.id)
      ).length;
      return { lastMessage, unreadCount };
    };

    const generalStats = buildStats('channel-general');
    const generalChannel: ConversationEntry = {
      threadId: 'channel-general',
      title: 'Municipal Operations Channel',
      subtitle: 'All 14 Barangays & MDRRMO Lakewood',
      isChannel: true,
      isAdminUnit: false,
      logoUrl: '/assets/aistudio/image_9cbb8123.png',
      ...generalStats,
    };

    const dmEntries: ConversationEntry[] = Array.from(unitMap.entries()).map(([unitKey, info]) => {
      const threadId = getDmThreadId(myUnitKey, unitKey);
      const stats = buildStats(threadId);
      return {
        threadId,
        title: info.title,
        subtitle: info.subtitle,
        isChannel: false,
        isAdminUnit: info.isAdminUnit,
        logoUrl: info.logoUrl,
        ...stats,
      };
    });

    // Sort DMs: unread or active conversations first, keeping Admin pinned high for barangays
    dmEntries.sort((a, b) => {
      if (a.isAdminUnit && !b.isAdminUnit) return -1;
      if (!a.isAdminUnit && b.isAdminUnit) return 1;
      if (a.unreadCount !== b.unreadCount) return b.unreadCount - a.unreadCount;
      if (a.lastMessage && !b.lastMessage) return -1;
      if (!a.lastMessage && b.lastMessage) return 1;
      if (a.lastMessage && b.lastMessage) {
        return b.lastMessage.id.localeCompare(a.lastMessage.id);
      }
      return a.title.localeCompare(b.title);
    });

    return [generalChannel, ...dmEntries];
  }, [currentUser, isAdmin, myUnitKey, users, messages]);

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return conversations.filter((c) => {
      if (filterMode === 'unread' && c.unreadCount === 0) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        (c.lastMessage?.text.toLowerCase().includes(q) ?? false)
      );
    });
  }, [conversations, filterMode, searchQuery]);

  const activeConversation =
    conversations.find((c) => c.threadId === selectedThreadId) || conversations[0];

  const activeMessages = useMemo(() => {
    if (!activeConversation) return [];
    return messages.filter((m) => m.threadId === activeConversation.threadId);
  }, [messages, activeConversation]);

  // Mark active thread as read whenever viewed or new message arrives in it
  useEffect(() => {
    if (activeConversation && activeConversation.unreadCount > 0) {
      markThreadAsRead(activeConversation.threadId);
    }
  }, [activeConversation, activeMessages.length, markThreadAsRead]);

  // Scroll to newest message when thread or messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.threadId, activeMessages.length]);

  const handleSelectThread = (threadId: string) => {
    setSelectedThreadId(threadId);
    setMobileShowThread(true);
    markThreadAsRead(threadId);
  };

  const handleAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAttachmentError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setAttachmentError('Attachment must be 2 MB or smaller.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const isImg = file.type.startsWith('image/');
      setAttachment({
        name: file.name,
        dataUrl,
        type: isImg ? 'image' : 'file',
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeConversation) return;
    if (!draftText.trim() && !attachment) return;

    const recipientLabel = activeConversation.isChannel
      ? 'All Barangays & MDRRMO'
      : activeConversation.title;

    sendMessage({
      threadId: activeConversation.threadId,
      recipientLabel,
      text: draftText,
      priority,
      attachmentName: attachment?.name,
      attachmentDataUrl: attachment?.dataUrl,
      attachmentType: attachment?.type,
    });

    setDraftText('');
    setPriority('normal');
    setAttachment(null);
    setAttachmentError('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const downloadAttachment = (msg: ChatMessage) => {
    if (!msg.attachmentDataUrl) return;
    const link = document.createElement('a');
    link.href = msg.attachmentDataUrl;
    link.download = msg.attachmentName || 'attachment';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/50 backdrop-blur-md border border-white/15 rounded-2xl px-5 py-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-white tracking-tight">
              Barangay & MDRRMO Messaging
            </h1>
            <p className="text-xs text-slate-300">
              Direct coordination between MDRRMO Lakewood and all 14 Barangay Operations Desks
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-300 font-mono tabular-nums">
          <span>{conversations.length} channels</span>
          <span aria-hidden="true">·</span>
          <span className={totalUnread > 0 ? 'text-emerald-300 font-semibold' : 'text-slate-400'}>
            {totalUnread} unread
          </span>
        </div>
      </div>

      {/* Main Split Messaging Workspace */}
      <div className="bg-slate-950/55 backdrop-blur-md border border-white/15 rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12 h-[calc(100vh-14.5rem)] min-h-[520px]">
        {/* Left Pane: Conversation Directory */}
        <div
          className={`lg:col-span-4 xl:col-span-4 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col min-h-0 ${
            mobileShowThread ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Search & Filter */}
          <div className="p-3.5 border-b border-white/10 space-y-2.5 bg-slate-950/40 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search barangay, official, or message..."
                className="w-full bg-slate-900/90 border border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-900/80 rounded-lg border border-white/10">
              <button
                onClick={() => setFilterMode('all')}
                className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  filterMode === 'all'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                All Conversations
              </button>
              <button
                onClick={() => setFilterMode('unread')}
                className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  filterMode === 'unread'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Unread ({totalUnread})
              </button>
            </div>
          </div>

          {/* Threads List */}
          <div className="flex-1 overflow-y-auto divide-y divide-white/5">
            {filteredConversations.map((conv) => {
              const isSelected = activeConversation?.threadId === conv.threadId;

              return (
                <button
                  key={conv.threadId}
                  onClick={() => handleSelectThread(conv.threadId)}
                  className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors ${
                    isSelected
                      ? 'bg-emerald-500/15 border-r-2 border-emerald-400'
                      : 'hover:bg-white/5'
                  }`}
                >
                  {/* Avatar / Icon */}
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      conv.isChannel
                        ? 'bg-teal-500/20 border-teal-400/40 text-teal-300'
                        : conv.isAdminUnit
                        ? 'bg-amber-500/20 border-amber-400/40 text-amber-300'
                        : 'bg-slate-900 border-white/15 text-emerald-300'
                    }`}
                  >
                    {conv.isChannel ? (
                      <Radio className="w-5 h-5" />
                    ) : conv.logoUrl ? (
                      <img
                        src={conv.logoUrl}
                        alt={conv.title}
                        className="w-8 h-8 object-contain rounded-lg"
                      />
                    ) : conv.isAdminUnit ? (
                      <Shield className="w-5 h-5" />
                    ) : (
                      <Building2 className="w-4 h-4" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-xs font-bold truncate ${
                          isSelected ? 'text-emerald-300' : 'text-white'
                        }`}
                      >
                        {conv.title}
                      </p>
                      {conv.lastMessage && (
                        <span className="text-[10px] text-slate-400 font-mono tabular-nums shrink-0">
                          {conv.lastMessage.timestamp.split(' ').slice(-2).join(' ')}
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      {conv.subtitle}
                    </p>

                    <div className="flex items-center justify-between gap-2 mt-1.5">
                      <p className="text-[11px] text-slate-300 truncate">
                        {conv.lastMessage ? (
                          <>
                            <span className="text-slate-400 font-medium">
                              {conv.lastMessage.senderId === currentUser?.id
                                ? 'You: '
                                : `${conv.lastMessage.senderName.split(' ')[0]}: `}
                            </span>
                            {conv.lastMessage.text ||
                              (conv.lastMessage.attachmentName
                                ? `Sent ${conv.lastMessage.attachmentName}`
                                : '')}
                          </>
                        ) : (
                          <span className="text-slate-500 italic">No messages yet</span>
                        )}
                      </p>

                      {conv.unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 min-w-[18px] text-center rounded-md bg-emerald-500 text-slate-950 font-mono tabular-nums text-[10px] font-bold shrink-0">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}

            {filteredConversations.length === 0 && (
              <div className="text-center py-12 px-4">
                <MessageSquare className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                <p className="text-xs font-semibold text-slate-300">
                  No matching conversations
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Try clearing your search or switching back to All Conversations.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Pane: Active Message Thread */}
        <div
          className={`lg:col-span-8 xl:col-span-8 flex flex-col min-h-0 ${
            mobileShowThread ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {activeConversation ? (
            <>
              {/* Thread Header */}
              <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 bg-slate-950/60 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    onClick={() => setMobileShowThread(false)}
                    className="lg:hidden p-1.5 rounded-lg bg-slate-900 border border-white/15 text-slate-200 hover:text-white"
                    aria-label="Back to conversations"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                      activeConversation.isChannel
                        ? 'bg-teal-500/20 border-teal-400/40 text-teal-300'
                        : activeConversation.isAdminUnit
                        ? 'bg-amber-500/20 border-amber-400/40 text-amber-300'
                        : 'bg-slate-900 border-white/15 text-emerald-300'
                    }`}
                  >
                    {activeConversation.isChannel ? (
                      <Radio className="w-4 h-4" />
                    ) : activeConversation.isAdminUnit ? (
                      <Shield className="w-4 h-4" />
                    ) : (
                      <Building2 className="w-4 h-4" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-white truncate">
                      {activeConversation.title}
                    </h2>
                    <div className="flex items-center gap-2 text-[11px] text-slate-300 truncate">
                      <span className="truncate">{activeConversation.subtitle}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-slate-400 shrink-0">
                        {activeMessages.length}{' '}
                        {activeMessages.length === 1 ? 'message' : 'messages'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Messages Feed */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
                {activeMessages.map((msg) => {
                  const isMine = msg.senderId === currentUser?.id;
                  const canDelete = isMine || isAdmin;
                  const isUrgent = msg.priority === 'urgent';

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      {/* Clean unboxed sender metadata */}
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-300 mb-1 px-1">
                        <span className="font-semibold text-white">
                          {isMine ? 'You' : msg.senderName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-400">
                          {msg.senderRole === 'admin' ? 'MDRRMO Admin' : msg.senderBarangay}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-slate-400">
                          {msg.timestamp}
                        </span>
                      </div>

                      <div
                        className={`group relative max-w-[85%] sm:max-w-[72%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-md border ${
                          isMine
                            ? 'bg-emerald-600/25 border-emerald-400/40 text-white'
                            : isUrgent
                            ? 'bg-amber-950/70 border-amber-400/50 text-amber-50'
                            : 'bg-slate-900/85 border-white/15 text-slate-100'
                        }`}
                      >
                        {isUrgent && (
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300 mb-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>Urgent Message</span>
                          </div>
                        )}

                        {msg.text && (
                          <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                        )}

                        {msg.attachmentDataUrl && (
                          <div className="mt-2.5 pt-2.5 border-t border-white/10">
                            {msg.attachmentType === 'image' ? (
                              <div className="space-y-1.5">
                                <img
                                  src={msg.attachmentDataUrl}
                                  alt={msg.attachmentName || 'Attachment'}
                                  className="max-h-52 rounded-lg object-contain border border-white/15 bg-slate-950/60"
                                />
                                <button
                                  type="button"
                                  onClick={() => downloadAttachment(msg)}
                                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 hover:text-emerald-200"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>Download {msg.attachmentName}</span>
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => downloadAttachment(msg)}
                                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950/70 hover:bg-slate-950 border border-white/15 text-[11px] font-semibold text-emerald-300 transition-colors"
                              >
                                <FileText className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate max-w-[200px]">
                                  {msg.attachmentName}
                                </span>
                                <Download className="w-3.5 h-3.5 shrink-0" />
                              </button>
                            )}
                          </div>
                        )}

                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => deleteMessage(msg.id)}
                            className={`absolute top-2 ${
                              isMine ? '-left-8' : '-right-8'
                            } opacity-0 group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-900/90 transition-opacity`}
                            title="Delete message"
                            aria-label="Delete message"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {activeMessages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                    <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-white/15 flex items-center justify-center text-emerald-400 mb-3">
                      <MessageSquare className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-bold text-white">
                      Start a conversation with {activeConversation.title}
                    </p>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm">
                      Send direct updates, weather observations, document follow-ups, or file attachments below.
                    </p>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Message Composer */}
              <form
                onSubmit={handleSend}
                className="p-3.5 sm:p-4 border-t border-white/10 bg-slate-950/65 space-y-2.5 shrink-0"
              >
                {attachmentError && (
                  <p className="text-xs text-rose-400 font-medium">{attachmentError}</p>
                )}

                {attachment && (
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs text-slate-200">
                    <div className="flex items-center gap-2 min-w-0">
                      {attachment.type === 'image' ? (
                        <ImageIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                      <span className="truncate font-medium">{attachment.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAttachment(null)}
                      className="p-1 text-slate-400 hover:text-white"
                      aria-label="Remove attachment"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="flex items-end gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleAttachmentChange}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-300 hover:text-white transition-colors shrink-0"
                    title="Attach image or document (max 2 MB)"
                    aria-label="Attach file"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setPriority((prev) => (prev === 'normal' ? 'urgent' : 'normal'))
                    }
                    className={`px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                      priority === 'urgent'
                        ? 'bg-amber-500/25 border-amber-400/50 text-amber-300'
                        : 'bg-slate-900 hover:bg-slate-800 border-white/15 text-slate-300 hover:text-white'
                    }`}
                    title="Toggle Urgent priority"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">
                      {priority === 'urgent' ? 'Urgent' : 'Normal'}
                    </span>
                  </button>

                  <textarea
                    rows={1}
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={`Message ${activeConversation.title}...`}
                    className="flex-1 bg-slate-900/90 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-400 resize-none max-h-28"
                  />

                  <button
                    type="submit"
                    disabled={!draftText.trim() && !attachment}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 shadow-md"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </div>
              </form>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
