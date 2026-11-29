import React, { useCallback, useEffect, useState } from 'react';
import {
  FolderKanban,
  Inbox,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext.tsx';
import type {
  ChatMessage,
  ChatThread,
  CollectionKey,
  CustomerRequest,
  EmailInquiry,
  RequestStatus,
  SilhouetteType,
} from '../types.ts';

const STATUS_OPTIONS: RequestStatus[] = [
  'New Request',
  'Under Review',
  'Quotation Sent',
  'Confirmed',
  'Completed',
];

export const AdminDashboard: React.FC = () => {
  const { categories, products, refreshCatalog, formatPrice, showToast } = useApp();

  // Bearer token held strictly in JS/React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<{
    configuredViaEnv: boolean;
    initialized: boolean;
  } | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<'requests' | 'chats' | 'inquiries' | 'catalog'>(
    'requests'
  );
  const [requests, setRequests] = useState<CustomerRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<CustomerRequest | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [adminNotesDraft, setAdminNotesDraft] = useState('');

  const [threads, setThreads] = useState<Array<{ thread: ChatThread; messages: ChatMessage[] }>>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [chatReply, setChatReply] = useState('');

  const [inquiries, setInquiries] = useState<EmailInquiry[]>([]);

  // New Product Form
  const [newProd, setNewProd] = useState({
    name: '',
    collection: 'men' as CollectionKey,
    subcategorySlug: 'mens-hoodies',
    priceUsd: '52.00',
    silhouette: 'hoodie' as SilhouetteType,
    material: '420gsm Organic Cotton Fleece',
    description: '',
    minQuantity: '1',
    isBestseller: false,
  });

  // New Category Form
  const [newCat, setNewCat] = useState({
    title: '',
    slug: '',
    collectionKey: 'men' as CollectionKey,
    description: '',
  });

  useEffect(() => {
    fetch('/api/admin/auth-status')
      .then((r) => r.json())
      .then((d) => setAuthStatus(d))
      .catch(() => setAuthStatus({ configuredViaEnv: false, initialized: true }));
  }, []);

  const loadAdminData = useCallback(async (authToken: string) => {
    const headers = { Authorization: `Bearer ${authToken}` };
    try {
      const [reqRes, chatRes, inqRes] = await Promise.all([
        fetch('/api/admin/requests', { headers }),
        fetch('/api/admin/chats', { headers }),
        fetch('/api/admin/inquiries', { headers }),
      ]);
      if (reqRes.status === 401) {
        setToken(null);
        return;
      }
      const reqData = await reqRes.json();
      const chatData = await chatRes.json();
      const inqData = await inqRes.json();
      setRequests(reqData.requests || []);
      setThreads(chatData.threads || []);
      setInquiries(inqData.inquiries || []);
    } catch {
      showToast('Failed to load admin records');
    }
  }, [showToast]);

  useEffect(() => {
    if (token) {
      loadAdminData(token);
    }
  }, [token, loadAdminData]);

  const handleLoginOrBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!authStatus?.initialized && password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const endpoint = authStatus?.initialized ? '/api/admin/login' : '/api/admin/bootstrap';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      setToken(data.token);
      setPassword('');
      setConfirmPassword('');
      setAuthStatus((prev) => (prev ? { ...prev, initialized: true } : prev));
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUpdateRequest = async (id: number, status: RequestStatus, adminNotes: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/requests/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status, adminNotes }),
    });
    if (res.ok) {
      const data = await res.json();
      setRequests((prev) => prev.map((r) => (r.id === id ? data.request : r)));
      setSelectedRequest(data.request);
      showToast('Request updated');
    }
  };

  const handleSendAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !activeThreadId || !chatReply.trim()) return;
    const res = await fetch(`/api/admin/chats/${activeThreadId}/reply`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ messageText: chatReply }),
    });
    if (res.ok) {
      setChatReply('');
      loadAdminData(token);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: newProd.name,
        collection: newProd.collection,
        subcategorySlug: newProd.subcategorySlug,
        priceUsd: Number(newProd.priceUsd),
        silhouette: newProd.silhouette,
        material: newProd.material,
        description: newProd.description,
        minQuantity: Number(newProd.minQuantity) || 1,
        isBestseller: newProd.isBestseller,
        colors: [
          { name: 'Jet Black', hex: '#18181B' },
          { name: 'Forest Green', hex: '#0D4A36' },
          { name: 'Warm Cream', hex: '#F3DEC5' },
        ],
      }),
    });
    if (res.ok) {
      showToast('Product added to catalog');
      setNewProd({ ...newProd, name: '', description: '' });
      refreshCatalog();
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!token) return;
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      showToast('Product removed');
      refreshCatalog();
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newCat.title) return;
    const slug =
      newCat.slug.trim() ||
      newCat.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: newCat.title,
        slug,
        collectionKey: newCat.collectionKey,
        description: newCat.description || `${newCat.title} collection`,
      }),
    });
    if (res.ok) {
      showToast('Category added');
      setNewCat({ title: '', slug: '', collectionKey: 'men', description: '' });
      refreshCatalog();
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!token) return;
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      showToast('Category deleted');
      refreshCatalog();
    }
  };

  // Auth Gate
  if (!token) {
    const needsSetup = authStatus && !authStatus.initialized;
    return (
      <div className="min-h-[75vh] bg-[#FAFAFA] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-neutral-200 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-950 text-white flex items-center justify-center">
              <Lock className="w-5 h-5 text-[#F7C4CE]" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-neutral-950">
                {needsSetup ? 'Claim Urban Wuaze Admin' : 'Urban Wuaze Admin Sign In'}
              </h1>
              <p className="text-xs text-neutral-500">
                {needsSetup
                  ? 'First-run setup: set your admin password to unlock catalog & request tools.'
                  : 'Enter your staff password to manage requests, chats, and catalog.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleLoginOrBootstrap} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                {needsSetup ? 'Create Admin Password (min 8 characters)' : 'Admin Password'}
              </label>
              <input
                type="password"
                required
                minLength={needsSetup ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
              />
            </div>

            {needsSetup && (
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>
            )}

            {authError && <p className="text-xs font-semibold text-rose-600">{authError}</p>}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold cursor-pointer"
            >
              {authLoading
                ? 'Verifying...'
                : needsSetup
                ? 'Claim Admin Access'
                : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredRequests =
    statusFilter === 'ALL' ? requests : requests.filter((r) => r.status === statusFilter);
  const activeThread = threads.find((t) => t.thread.threadId === activeThreadId) || threads[0];

  return (
    <div className="bg-[#FAFAFA] min-h-screen py-8">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-6">
        {/* Top Bar */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-neutral-950">Urban Wuaze Admin Console</h1>
            <p className="text-xs text-neutral-500">
              Manage customer product requests, live website chats, email inquiries, and catalog.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadAdminData(token)}
              className="px-4 py-2 rounded-lg border border-neutral-200 text-xs font-semibold hover:bg-neutral-50 cursor-pointer"
            >
              Refresh Data
            </button>
            <button
              type="button"
              onClick={() => setToken(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-neutral-950 text-white text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'requests', label: `Customer Requests (${requests.length})`, icon: Inbox },
            { id: 'chats', label: `Website Chatbox (${threads.length})`, icon: MessageSquare },
            { id: 'inquiries', label: `Email Inquiries (${inquiries.length})`, icon: Mail },
            { id: 'catalog', label: `Catalog & Categories (${products.length})`, icon: FolderKanban },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-neutral-950 text-white'
                    : 'bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: CUSTOMER REQUESTS */}
        {activeTab === 'requests' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-neutral-200 overflow-hidden">
              <div className="p-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-neutral-950">Submitted Requests</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-neutral-200 text-xs font-medium"
                >
                  <option value="ALL">All Statuses</option>
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="divide-y divide-neutral-100 max-h-[640px] overflow-y-auto">
                {filteredRequests.length === 0 ? (
                  <p className="p-8 text-center text-xs text-neutral-500">
                    No customer requests found.
                  </p>
                ) : (
                  filteredRequests.map((req) => (
                    <button
                      key={req.id}
                      type="button"
                      onClick={() => {
                        setSelectedRequest(req);
                        setAdminNotesDraft(req.adminNotes || '');
                      }}
                      className={`w-full p-4 text-left hover:bg-neutral-50 flex items-center justify-between gap-4 cursor-pointer ${
                        selectedRequest?.id === req.id ? 'bg-neutral-50' : ''
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold font-mono-num text-neutral-950">
                            {req.trackingCode}
                          </span>
                          <span className="text-xs font-semibold text-neutral-700 truncate">
                            · {req.fullName}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500 mt-0.5 truncate">
                          {req.organization || req.email} · {req.items.length} line item(s)
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-900 text-[11px] font-bold shrink-0">
                        {req.status}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Request Detail Inspector */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-neutral-200 p-5 space-y-4">
              {!selectedRequest ? (
                <p className="py-16 text-center text-xs text-neutral-500">
                  Select a request on the left to inspect products, uploaded artwork, and update
                  status.
                </p>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-neutral-100">
                    <div>
                      <p className="text-xs font-mono-num font-bold text-neutral-500">
                        {selectedRequest.trackingCode}
                      </p>
                      <h2 className="text-lg font-extrabold text-neutral-950">
                        {selectedRequest.fullName}
                      </h2>
                      <p className="text-xs text-neutral-600">
                        {selectedRequest.email}
                        {selectedRequest.phone ? ` · ${selectedRequest.phone}` : ''}
                      </p>
                      {selectedRequest.organization && (
                        <p className="text-xs font-semibold text-neutral-800 mt-0.5">
                          Org: {selectedRequest.organization}
                        </p>
                      )}
                    </div>
                    <a
                      href={`mailto:${selectedRequest.email}?subject=${encodeURIComponent(
                        `Urban Wuaze Quote Update (${selectedRequest.trackingCode})`
                      )}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-950 text-white text-xs font-semibold"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      Email
                    </a>
                  </div>

                  {/* Items */}
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-neutral-950">Requested Items</p>
                    {selectedRequest.items.map((it, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-[#FAFAFA] border border-neutral-200 text-xs"
                      >
                        <p className="font-bold text-neutral-950">
                          {it.quantity}× {it.productName}
                        </p>
                        <p className="text-neutral-600">
                          Color: {it.colorName} · Size: {it.size}
                          {it.customMethod ? ` · ${it.customMethod}` : ''}
                        </p>
                        {it.notes && <p className="text-neutral-500 mt-1">Note: {it.notes}</p>}
                      </div>
                    ))}
                  </div>

                  {selectedRequest.attachmentUrls.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-neutral-950 mb-1.5">
                        Uploaded Reference Images
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {selectedRequest.attachmentUrls.map((url) => (
                          <a
                            key={url}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="block w-16 h-16 rounded-lg overflow-hidden border border-neutral-200"
                          >
                            <img src={url} alt="Attachment" className="w-full h-full object-cover" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {(selectedRequest.customizationNotes || selectedRequest.message) && (
                    <div className="text-xs text-neutral-700 bg-neutral-50 p-3 rounded-xl space-y-1">
                      {selectedRequest.customizationNotes && (
                        <p>
                          <strong>Customization:</strong> {selectedRequest.customizationNotes}
                        </p>
                      )}
                      {selectedRequest.message && (
                        <p>
                          <strong>Message:</strong> {selectedRequest.message}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="space-y-3 pt-2 border-t border-neutral-100">
                    <div>
                      <label className="block text-xs font-bold text-neutral-950 mb-1">
                        Update Status
                      </label>
                      <select
                        value={selectedRequest.status}
                        onChange={(e) =>
                          handleUpdateRequest(
                            selectedRequest.id,
                            e.target.value as RequestStatus,
                            adminNotesDraft
                          )
                        }
                        className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs font-semibold"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-950 mb-1">
                        Internal Admin Notes
                      </label>
                      <textarea
                        rows={2}
                        value={adminNotesDraft}
                        onChange={(e) => setAdminNotesDraft(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateRequest(
                          selectedRequest.id,
                          selectedRequest.status,
                          adminNotesDraft
                        )
                      }
                      className="w-full py-2.5 rounded-full bg-neutral-950 text-white text-xs font-bold cursor-pointer"
                    >
                      Save Admin Notes
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: WEBSITE CHATBOX INBOX */}
        {activeTab === 'chats' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white rounded-2xl border border-neutral-200 overflow-hidden min-h-[480px]">
            <div className="lg:col-span-4 border-r border-neutral-200 divide-y divide-neutral-100">
              {threads.length === 0 ? (
                <p className="p-8 text-center text-xs text-neutral-500">No chat threads yet.</p>
              ) : (
                threads.map((item) => (
                  <button
                    key={item.thread.threadId}
                    type="button"
                    onClick={() => setActiveThreadId(item.thread.threadId)}
                    className={`w-full p-4 text-left hover:bg-neutral-50 cursor-pointer ${
                      activeThread?.thread.threadId === item.thread.threadId ? 'bg-neutral-50' : ''
                    }`}
                  >
                    <p className="text-xs font-bold text-neutral-950">{item.thread.visitorName}</p>
                    <p className="text-[11px] text-neutral-500 truncate">
                      {item.thread.visitorEmail || 'Website Guest'}
                    </p>
                    <p className="text-xs text-neutral-600 truncate mt-1">
                      {item.thread.lastMessage}
                    </p>
                  </button>
                ))
              )}
            </div>
            <div className="lg:col-span-8 flex flex-col">
              {!activeThread ? (
                <div className="flex-1 flex items-center justify-center text-xs text-neutral-500">
                  Select a conversation to reply.
                </div>
              ) : (
                <>
                  <div className="p-4 border-b border-neutral-200">
                    <p className="text-sm font-bold text-neutral-950">
                      {activeThread.thread.visitorName}
                    </p>
                    <p className="text-xs text-neutral-500">{activeThread.thread.visitorEmail}</p>
                  </div>
                  <div className="flex-1 p-4 space-y-2.5 overflow-y-auto max-h-[360px] bg-[#FAFAFA]">
                    {activeThread.messages.map((m) => (
                      <div
                        key={m.id}
                        className={`flex ${
                          m.senderRole === 'admin' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`max-w-[75%] px-3.5 py-2 rounded-2xl text-xs ${
                            m.senderRole === 'admin'
                              ? 'bg-neutral-950 text-white'
                              : 'bg-white border border-neutral-200 text-neutral-800'
                          }`}
                        >
                          {m.messageText}
                        </div>
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={handleSendAdminReply}
                    className="p-4 border-t border-neutral-200 flex gap-2"
                  >
                    <input
                      type="text"
                      value={chatReply}
                      onChange={(e) => setChatReply(e.target.value)}
                      placeholder="Reply to customer..."
                      className="flex-1 px-3.5 py-2 rounded-xl border border-neutral-200 text-xs"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-950 text-white text-xs font-bold cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Reply
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: EMAIL INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="bg-white rounded-2xl border border-neutral-200 divide-y divide-neutral-100">
            {inquiries.length === 0 ? (
              <p className="p-10 text-center text-xs text-neutral-500">No email inquiries yet.</p>
            ) : (
              inquiries.map((inq) => (
                <div key={inq.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-neutral-950">
                      {inq.subject} — <span className="font-medium text-neutral-600">{inq.name}</span>
                    </p>
                    <p className="text-xs text-neutral-500">
                      {inq.email} {inq.organization ? `· ${inq.organization}` : ''}
                    </p>
                    <p className="text-xs text-neutral-700 pt-1">{inq.message}</p>
                  </div>
                  <a
                    href={`mailto:${inq.email}?subject=${encodeURIComponent(`Re: ${inq.subject}`)}`}
                    className="px-4 py-2 rounded-full bg-neutral-950 text-white text-xs font-bold shrink-0 text-center"
                  >
                    Reply via Email
                  </a>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 4: CATALOG & CATEGORIES */}
        {activeTab === 'catalog' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Add Product + Add Category */}
            <div className="lg:col-span-5 space-y-6">
              <form
                onSubmit={handleCreateProduct}
                className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3"
              >
                <h2 className="text-sm font-extrabold text-neutral-950 flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add Catalog Product
                </h2>
                <input
                  type="text"
                  required
                  value={newProd.name}
                  onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                  placeholder="Product Name *"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newProd.collection}
                    onChange={(e) =>
                      setNewProd({ ...newProd, collection: e.target.value as CollectionKey })
                    }
                    className="px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                  >
                    <option value="men">Men&apos;s Collection</option>
                    <option value="women">Women&apos;s Collection</option>
                    <option value="group-trips">Group Trip Essentials</option>
                    <option value="accessories">Accessories</option>
                  </select>
                  <select
                    value={newProd.subcategorySlug}
                    onChange={(e) => setNewProd({ ...newProd, subcategorySlug: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={newProd.silhouette}
                    onChange={(e) =>
                      setNewProd({ ...newProd, silhouette: e.target.value as SilhouetteType })
                    }
                    className="px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                  >
                    <option value="hoodie">Hoodie</option>
                    <option value="zip-hoodie">Zip-Up Hoodie</option>
                    <option value="sweatshirt">Sweatshirt</option>
                    <option value="tshirt">T-Shirt</option>
                    <option value="oversized-tshirt">Oversized T-Shirt</option>
                    <option value="crop-top">Crop Top</option>
                    <option value="matching-set">Matching Set</option>
                    <option value="casual-wear">Casual Wear</option>
                    <option value="cap">Cap</option>
                    <option value="tote">Tote Bag</option>
                    <option value="backpack">Backpack</option>
                  </select>
                  <input
                    type="number"
                    step="0.01"
                    value={newProd.priceUsd}
                    onChange={(e) => setNewProd({ ...newProd, priceUsd: e.target.value })}
                    placeholder="Price USD"
                    className="px-3 py-2 rounded-xl border border-neutral-200 text-xs font-mono-num"
                  />
                  <input
                    type="number"
                    min={1}
                    value={newProd.minQuantity}
                    onChange={(e) => setNewProd({ ...newProd, minQuantity: e.target.value })}
                    placeholder="Min Qty"
                    className="px-3 py-2 rounded-xl border border-neutral-200 text-xs font-mono-num"
                  />
                </div>
                <textarea
                  rows={2}
                  value={newProd.description}
                  onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                  placeholder="Product description..."
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full bg-neutral-950 text-white text-xs font-bold cursor-pointer"
                >
                  Save New Product
                </button>
              </form>

              <form
                onSubmit={handleCreateCategory}
                className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3"
              >
                <h2 className="text-sm font-extrabold text-neutral-950">Add Collection Category</h2>
                <input
                  type="text"
                  required
                  value={newCat.title}
                  onChange={(e) => setNewCat({ ...newCat, title: e.target.value })}
                  placeholder="Category Title *"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                />
                <select
                  value={newCat.collectionKey}
                  onChange={(e) =>
                    setNewCat({ ...newCat, collectionKey: e.target.value as CollectionKey })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs"
                >
                  <option value="men">Men&apos;s Collection</option>
                  <option value="women">Women&apos;s Collection</option>
                  <option value="group-trips">Group Trip Essentials</option>
                  <option value="accessories">Accessories</option>
                </select>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full border border-neutral-950 text-neutral-950 text-xs font-bold cursor-pointer"
                >
                  Add Category
                </button>
              </form>
            </div>

            {/* Existing Products & Categories */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white rounded-2xl border border-neutral-200 divide-y divide-neutral-100 max-h-[420px] overflow-y-auto">
                <div className="p-4 font-bold text-xs text-neutral-950 bg-neutral-50 sticky top-0">
                  Catalog Products ({products.length})
                </div>
                {products.map((p) => (
                  <div key={p.id} className="p-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-neutral-950 truncate">{p.name}</p>
                      <p className="text-[11px] text-neutral-500">
                        {p.collection} / {p.subcategorySlug} · {formatPrice(p.priceUsd)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p.id)}
                      className="p-1.5 text-neutral-400 hover:text-rose-600 cursor-pointer"
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-neutral-200 divide-y divide-neutral-100 max-h-[280px] overflow-y-auto">
                <div className="p-4 font-bold text-xs text-neutral-950 bg-neutral-50 sticky top-0">
                  Collection Categories ({categories.length})
                </div>
                {categories.map((c) => (
                  <div key={c.id} className="p-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-neutral-950">{c.title}</p>
                      <p className="text-[11px] text-neutral-500">
                        {c.collectionKey} · {c.slug}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(c.id)}
                      className="p-1.5 text-neutral-400 hover:text-rose-600 cursor-pointer"
                      aria-label={`Delete ${c.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
