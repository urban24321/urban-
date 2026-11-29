import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Heart,
  Mail,
  MessageSquare,
  Minus,
  Package,
  Plus,
  Search,
  Send,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext.tsx';
import { translateColorName, translateProductName } from '../i18n/catalogTranslations.ts';
import type { ChatMessage, RequestStatus, TrackedRequestSummary } from '../types.ts';
import { StudioGarmentVisual } from './StudioGarmentVisual.tsx';

export const Overlays: React.FC = () => {
  const {
    toast,
    isRequestDrawerOpen,
    setIsRequestDrawerOpen,
    isRequestFormOpen,
    setIsRequestFormOpen,
    isWishlistDrawerOpen,
    setIsWishlistDrawerOpen,
    isSearchOpen,
    setIsSearchOpen,
    isTrackModalOpen,
    setIsTrackModalOpen,
    isEmailModalOpen,
    closeEmailModal,
    emailSubjectPrefill,
    isChatOpen,
    setIsChatOpen,
  } = useApp();

  return (
    <>
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] bg-neutral-950 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#F7C4CE]" />
          <span>{toast}</span>
        </div>
      )}

      {isRequestDrawerOpen && (
        <RequestListDrawer onClose={() => setIsRequestDrawerOpen(false)} />
      )}
      {isRequestFormOpen && (
        <RequestSubmissionModal onClose={() => setIsRequestFormOpen(false)} />
      )}
      {isWishlistDrawerOpen && (
        <WishlistDrawer onClose={() => setIsWishlistDrawerOpen(false)} />
      )}
      {isSearchOpen && <SearchModal onClose={() => setIsSearchOpen(false)} />}
      {isTrackModalOpen && <TrackRequestModal onClose={() => setIsTrackModalOpen(false)} />}
      {isEmailModalOpen && (
        <EmailInquiryModal
          initialSubject={emailSubjectPrefill}
          onClose={closeEmailModal}
        />
      )}

      {/* Persistent Website Chatbox Widget (No WhatsApp) */}
      <ChatboxWidget isOpen={isChatOpen} setIsOpen={setIsChatOpen} />
    </>
  );
};

/* ---------------- 1. MY REQUEST LIST DRAWER ---------------- */
const RequestListDrawer: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const {
    requestList,
    updateRequestItem,
    removeFromRequestList,
    formatPrice,
    setIsRequestFormOpen,
    navigate,
    language,
    t,
  } = useApp();

  const estimatedTotal = requestList.reduce(
    (sum, item) => sum + item.unitPriceUsd * item.quantity,
    0
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]">
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-neutral-950" />
            <h2 className="text-base font-extrabold text-neutral-950">{t('myRequestList')}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-neutral-100 cursor-pointer"
            aria-label={t('myRequestList')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {requestList.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <ShoppingBag className="w-10 h-10 text-neutral-300 mx-auto" />
              <div>
                <p className="text-sm font-bold text-neutral-900">{t('requestListEmpty')}</p>
                <p className="text-xs text-neutral-500 mt-1">{t('requestListEmptySub')}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/collections/men');
                }}
                className="px-5 py-2.5 rounded-full bg-neutral-950 text-white text-xs font-semibold cursor-pointer"
              >
                {t('exploreCatalog')}
              </button>
            </div>
          ) : (
            requestList.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-neutral-200 bg-[#FAFAFA] space-y-3"
              >
                <div className="flex gap-3">
                  <div className="w-16 h-16 rounded-lg bg-[#F2F2F5] border border-neutral-200 overflow-hidden shrink-0">
                    <StudioGarmentVisual
                      silhouette={item.silhouette}
                      colorHex={item.colorHex}
                      graphicStyle={item.graphicStyle}
                      productSlug={item.productSlug}
                      customText={item.customText}
                      customArtworkUrl={item.customArtworkUrl}
                      studioImage={item.studioImage}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-neutral-950 truncate">
                        {translateProductName(language, item.productSlug, item.productName)}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeFromRequestList(item.id)}
                        className="text-neutral-400 hover:text-rose-600 cursor-pointer"
                        aria-label={t('removeLabel')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-neutral-600 mt-0.5">
                      {translateColorName(language, item.colorName)} · {t('sizeLabel')}{' '}
                      <select
                        value={item.size}
                        onChange={(e) => updateRequestItem(item.id, { size: e.target.value })}
                        className="bg-transparent font-semibold text-neutral-950 underline cursor-pointer"
                      >
                        {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size', '22L'].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center border border-neutral-200 bg-white rounded-lg">
                        <button
                          type="button"
                          onClick={() =>
                            updateRequestItem(item.id, { quantity: Math.max(1, item.quantity - 1) })
                          }
                          className="px-2 py-1 hover:bg-neutral-100 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-bold font-mono-num">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateRequestItem(item.id, { quantity: item.quantity + 1 })
                          }
                          className="px-2 py-1 hover:bg-neutral-100 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-xs font-bold font-mono-num text-neutral-900">
                        {formatPrice(item.unitPriceUsd * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
                <input
                  type="text"
                  value={item.notes}
                  onChange={(e) => updateRequestItem(item.id, { notes: e.target.value })}
                  placeholder={t('itemNotePlaceholder')}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-white text-xs focus:outline-none focus:border-neutral-950"
                />
              </div>
            ))
          )}
        </div>

        {requestList.length > 0 && (
          <div className="p-6 border-t border-neutral-200 bg-white space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-600">{t('estReferenceTotal')}</span>
              <span className="text-base font-extrabold font-mono-num text-neutral-950">
                {formatPrice(estimatedTotal)}
              </span>
            </div>
            <p className="text-[11px] text-neutral-500">{t('noPaymentRequiredNote')}</p>
            <button
              type="button"
              onClick={() => {
                onClose();
                setIsRequestFormOpen(true);
              }}
              className="w-full py-3.5 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-bold transition-colors cursor-pointer"
            >
              {t('proceedToSubmit')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------------- 2. PROFESSIONAL REQUEST SUBMISSION MODAL ---------------- */
const RequestSubmissionModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { requestList, clearRequestList, formatPrice, showToast, language, t } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [customizationNotes, setCustomizationNotes] = useState('');
  const [message, setMessage] = useState('');
  const [attachmentUrls, setAttachmentUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/uploads', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setAttachmentUrls((prev) => [...prev, data.url]);
    } catch (err: any) {
      showToast(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || requestList.length === 0) {
      showToast('Please fill your name, email, and ensure items are selected.');
      return;
    }
    setSubmitting(true);
    try {
      const customItemUrls = requestList
        .map((i) => i.customArtworkUrl)
        .filter((u): u is string => Boolean(u));
      const allUrls = Array.from(new Set([...attachmentUrls, ...customItemUrls]));

      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          organization,
          items: requestList,
          customizationNotes,
          message,
          attachmentUrls: allUrls,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request submission failed');
      setSubmittedCode(data.trackingCode);
      clearRequestList();
    } catch (err: any) {
      showToast(err.message || 'Could not submit request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-neutral-200">
        <div className="sticky top-0 bg-white px-6 py-4 border-b border-neutral-200 flex items-center justify-between z-10">
          <h2 className="text-lg font-extrabold text-neutral-950">
            {t('submitProductRequestTitle')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-neutral-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedCode ? (
          <div className="p-8 sm:p-12 text-center space-y-4">
            <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
            <h3 className="text-xl font-extrabold text-neutral-950">{t('thankYouTitle')}</h3>
            <p className="text-sm text-neutral-600 max-w-md mx-auto leading-relaxed">
              {t('requestSuccessMsg')}
            </p>
            <div className="inline-block bg-neutral-100 border border-neutral-200 rounded-xl px-5 py-3">
              <p className="text-[11px] uppercase tracking-wider text-neutral-500 font-semibold">
                {t('yourTrackingCode')}
              </p>
              <p className="text-lg font-extrabold font-mono-num text-neutral-950 mt-0.5">
                {submittedCode}
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-7 py-3 rounded-full bg-neutral-950 text-white text-xs font-bold cursor-pointer"
              >
                {t('continueExploring')}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Selected Products Summary */}
            <div className="rounded-xl bg-[#FAFAFA] border border-neutral-200 p-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                {t('selectedProducts')} ({requestList.length})
              </p>
              {requestList.length === 0 ? (
                <p className="text-xs text-rose-600">{t('noProductsSelected')}</p>
              ) : (
                <div className="divide-y divide-neutral-200">
                  {requestList.map((item) => (
                    <div key={item.id} className="py-2 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-neutral-950">
                          {translateProductName(language, item.productSlug, item.productName)}
                        </span>
                        <span className="text-neutral-500">
                          {' '}
                          · {translateColorName(language, item.colorName)} · {t('sizeLabel')}{' '}
                          {item.size} · {item.quantity} {t('pcsUnit')}
                        </span>
                      </div>
                      <span className="font-mono-num font-semibold text-neutral-800">
                        {formatPrice(item.unitPriceUsd * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  {t('fullNameRequired')}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Jordan Rivera"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  {t('emailAddress')}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jordan@university.edu"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  {t('phoneOptional')}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 234-5678"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  {t('schoolOrOrg')}
                </label>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Northwood High / Class of 2027"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                {t('customReqLabel')}
              </label>
              <input
                type="text"
                value={customizationNotes}
                onChange={(e) => setCustomizationNotes(e.target.value)}
                placeholder={t('customReqPlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                {t('additionalMessage')}
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('additionalMsgPlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
              />
            </div>

            <div>
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-dashed border-neutral-300 text-xs font-semibold text-neutral-700 hover:border-neutral-950 cursor-pointer">
                <Upload className="w-4 h-4" />
                {uploading ? t('uploadingLabel') : t('attachArtwork')}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileUpload(f);
                  }}
                />
              </label>
              {attachmentUrls.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {attachmentUrls.map((u) => (
                    <img
                      key={u}
                      src={u}
                      alt="Uploaded reference"
                      className="w-12 h-12 rounded-lg object-cover border border-neutral-200"
                    />
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || requestList.length === 0}
              className="w-full py-3.5 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-bold transition-colors disabled:opacity-50 cursor-pointer"
            >
              {submitting ? t('submittingRequest') : t('submitRequestBtn')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

/* ---------------- 3. WISHLIST DRAWER ---------------- */
const WishlistDrawer: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const {
    wishlist,
    products,
    toggleWishlist,
    navigate,
    formatPrice,
    addToRequestList,
    language,
    t,
  } = useApp();
  const savedProducts = products.filter((p) => wishlist.includes(p.slug));

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]">
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#E11D48] fill-[#E11D48]" />
            <h2 className="text-base font-extrabold text-neutral-950">{t('savedWishlistTitle')}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-neutral-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {savedProducts.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <Heart className="w-10 h-10 text-neutral-300 mx-auto" />
              <p className="text-sm font-bold text-neutral-900">{t('noSavedItems')}</p>
              <p className="text-xs text-neutral-500">{t('noSavedItemsSub')}</p>
            </div>
          ) : (
            savedProducts.map((p) => {
              const displayName = translateProductName(language, p.slug, p.name);
              const firstColor = p.colors[0];
              return (
                <div
                  key={p.id}
                  className="flex items-center gap-3 p-3 rounded-xl border border-neutral-200 bg-[#FAFAFA]"
                >
                  <div
                    onClick={() => {
                      onClose();
                      navigate(`/product/${p.slug}`);
                    }}
                    className="w-16 h-16 rounded-lg bg-[#F2F2F5] border border-neutral-200 overflow-hidden shrink-0 cursor-pointer"
                  >
                    <StudioGarmentVisual
                      silhouette={p.silhouette}
                      colorHex={firstColor?.hex || '#18181B'}
                      graphicStyle={p.graphicStyle}
                      productSlug={p.slug}
                      studioImage={p.studioImage}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate(`/product/${p.slug}`);
                      }}
                      className="text-sm font-bold text-neutral-950 hover:underline truncate block cursor-pointer"
                    >
                      {displayName}
                    </button>
                    <p className="text-xs font-mono-num text-neutral-600 mt-0.5">
                      {formatPrice(p.priceUsd)}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          addToRequestList({
                            productId: p.id,
                            productSlug: p.slug,
                            productName: displayName,
                            silhouette: p.silhouette,
                            graphicStyle: p.graphicStyle,
                            colorName: translateColorName(language, firstColor?.name || 'Jet Black'),
                            colorHex: firstColor?.hex || '#18181B',
                            size: p.sizes[0] || 'M',
                            quantity: p.minQuantity || 1,
                            notes: '',
                            studioImage: p.studioImage,
                            unitPriceUsd: p.priceUsd,
                          })
                        }
                        className="px-3 py-1 rounded-full bg-neutral-950 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        {t('addToRequest')}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(p.slug)}
                        className="text-[11px] font-semibold text-neutral-500 hover:text-rose-600 cursor-pointer"
                      >
                        {t('removeLabel')}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------------- 4. SEARCH MODAL ---------------- */
const SearchModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { products, navigate, formatPrice, language, t } = useApp();
  const [query, setQuery] = useState('');

  const matches = query.trim()
    ? products.filter((p) => {
        const q = query.toLowerCase();
        const localized = translateProductName(language, p.slug, p.name).toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          localized.includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.collection.toLowerCase().includes(q) ||
          p.subcategorySlug.toLowerCase().includes(q)
        );
      })
    : products.slice(0, 6);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/50 backdrop-blur-[2px]">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-neutral-200 overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-neutral-200">
          <Search className="w-5 h-5 text-neutral-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="flex-1 text-sm focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-neutral-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-4 divide-y divide-neutral-100">
          {matches.length === 0 ? (
            <p className="py-8 text-center text-sm text-neutral-500">
              {t('noSearchMatches')} &ldquo;{query}&rdquo;.
            </p>
          ) : (
            matches.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onClose();
                  navigate(`/product/${p.slug}`);
                }}
                className="w-full py-3 px-2 flex items-center gap-4 hover:bg-neutral-50 rounded-xl text-left transition-colors cursor-pointer"
              >
                <div className="w-12 h-12 rounded-lg bg-[#F2F2F5] overflow-hidden shrink-0">
                  <StudioGarmentVisual
                    silhouette={p.silhouette}
                    colorHex={p.colors[0]?.hex || '#18181B'}
                    graphicStyle={p.graphicStyle}
                    productSlug={p.slug}
                    studioImage={p.studioImage}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-neutral-950 truncate">
                    {translateProductName(language, p.slug, p.name)}
                  </p>
                  <p className="text-xs text-neutral-500 capitalize">
                    {p.collection.replace('-', ' ')} · {p.material}
                  </p>
                </div>
                <span className="text-xs font-bold font-mono-num text-neutral-900">
                  {formatPrice(p.priceUsd)}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------------- 5. TRACK REQUEST STATUS MODAL ---------------- */
const TrackRequestModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { t } = useApp();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState<TrackedRequestSummary | null>(null);

  const steps: Array<{ key: RequestStatus; label: string }> = [
    { key: 'New Request', label: t('statusNewRequest') },
    { key: 'Under Review', label: t('statusUnderReview') },
    { key: 'Quotation Sent', label: t('statusQuotationSent') },
    { key: 'Confirmed', label: t('statusConfirmed') },
    { key: 'Completed', label: t('statusCompleted') },
  ];

  const getStatusLabel = (status: RequestStatus) =>
    steps.find((s) => s.key === status)?.label || status;

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    setSummary(null);
    try {
      const res = await fetch(`/api/requests/track/${encodeURIComponent(code.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request not found');
      setSummary(data);
    } catch (err: any) {
      setError(err.message || 'Unable to find request');
    } finally {
      setLoading(false);
    }
  };

  const activeIdx = summary ? steps.findIndex((s) => s.key === summary.status) : -1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-neutral-200 p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-neutral-950" />
            <h2 className="text-lg font-extrabold text-neutral-950">
              {t('trackYourRequestTitle')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-neutral-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-neutral-600">
          {t('trackDescPrefix')} (e.g. <span className="font-mono-num font-semibold">UW-2027-XXXX</span>).
        </p>

        <form onSubmit={handleLookup} className="flex gap-2">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="UW-2027-..."
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm font-mono-num focus:outline-none focus:border-neutral-950"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-neutral-950 text-white text-xs font-bold cursor-pointer"
          >
            {loading ? t('checkingBtn') : t('trackBtn')}
          </button>
        </form>

        {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}

        {summary && (
          <div className="rounded-xl border border-neutral-200 bg-[#FAFAFA] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-neutral-500 font-semibold">
                  {t('trackingCodeLabel')}
                </p>
                <p className="text-sm font-extrabold font-mono-num text-neutral-950">
                  {summary.trackingCode}
                </p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-neutral-950 text-[#F7C4CE]">
                {getStatusLabel(summary.status)}
              </span>
            </div>

            <div className="space-y-2">
              {steps.map((st, idx) => {
                const done = idx <= activeIdx;
                return (
                  <div key={st.key} className="flex items-center gap-2.5 text-xs">
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        done ? 'bg-neutral-950 text-white' : 'bg-neutral-200 text-neutral-500'
                      }`}
                    >
                      {done ? '✓' : idx + 1}
                    </span>
                    <span className={done ? 'font-bold text-neutral-950' : 'text-neutral-400'}>
                      {st.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-neutral-200 text-xs text-neutral-600">
              <p className="font-semibold text-neutral-900 mb-1">
                {t('itemsLabel')} ({summary.itemCount} {t('pcsUnit')}) · {summary.organization}
              </p>
              {summary.itemsSummary.map((it, i) => (
                <p key={i}>
                  • {it.quantity}× {it.productName} ({it.colorName}, {it.size})
                </p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------------- 6. EMAIL INQUIRY MODAL ---------------- */
const EmailInquiryModal: React.FC<{ initialSubject: string; onClose: () => void }> = ({
  initialSubject,
  onClose,
}) => {
  const { showToast, t } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [subject, setSubject] = useState(initialSubject || 'Product & Group Quote Inquiry');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch('/api/inquiries/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, organization, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send email inquiry');
      setSent(true);
    } catch (err: any) {
      showToast(err.message || 'Unable to send email inquiry');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-neutral-200 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-neutral-950" />
            <h2 className="text-lg font-extrabold text-neutral-950">{t('emailInquiryTitle')}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-neutral-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {sent ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="text-base font-extrabold text-neutral-950">
              {t('emailInquiryReceived')}
            </h3>
            <p className="text-xs text-neutral-600">
              {t('emailWillRespondPrefix')} <strong>{email}</strong>.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-full bg-neutral-950 text-white text-xs font-bold cursor-pointer"
            >
              {t('doneBtn')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('yourNamePlaceholder')}
                className="px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('emailAddress')}
                className="px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
              />
            </div>
            <input
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder={t('orgOptionalPlaceholder')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
            />
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={t('subjectLabel')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
            />
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t('writeInquiryPlaceholder')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
            />
            <button
              type="submit"
              disabled={sending}
              className="w-full py-3 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold cursor-pointer"
            >
              {sending ? t('sendingLabel') : t('sendEmailAction')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

/* ---------------- 7. WEBSITE CHATBOX WIDGET (NO WHATSAPP) ---------------- */
const CHAT_STORAGE_KEY = 'urban_wuaze_chat_session_v1';

const ChatboxWidget: React.FC<{ isOpen: boolean; setIsOpen: (o: boolean) => void }> = ({
  isOpen,
  setIsOpen,
}) => {
  const { openEmailModal, showToast, t } = useApp();
  const [session, setSession] = useState<{ threadId: string; visitorToken: string } | null>(() => {
    try {
      const raw = localStorage.getItem(CHAT_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [visitorName, setVisitorName] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [initialMessage, setInitialMessage] = useState('');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!isOpen || !session) return;
    let active = true;
    const fetchThread = async () => {
      try {
        const res = await fetch(`/api/chat/threads/${session.threadId}`, {
          headers: { 'x-visitor-token': session.visitorToken },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      } catch {
        // silent poll retry
      }
    };
    fetchThread();
    const timer = window.setInterval(fetchThread, 4000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [isOpen, session]);

  const handleStartChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim()) return;
    setSending(true);
    try {
      const res = await fetch('/api/chat/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitorName, visitorEmail, initialMessage }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to start chat');
      const nextSession = { threadId: data.threadId, visitorToken: data.visitorToken };
      setSession(nextSession);
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(nextSession));
      setMessages(data.messages || []);
    } catch (err: any) {
      showToast(err.message || 'Could not start chat');
    } finally {
      setSending(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !draft.trim()) return;
    const text = draft.trim();
    setDraft('');
    try {
      const res = await fetch(`/api/chat/threads/${session.threadId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-visitor-token': session.visitorToken,
        },
        body: JSON.stringify({ messageText: text }),
      });
      const data = await res.json();
      if (res.ok && data.message) {
        setMessages((prev) => [...prev, data.message]);
      }
    } catch {
      showToast('Failed to send message');
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {isOpen ? (
        <div className="w-[330px] sm:w-[360px] h-[470px] bg-white rounded-2xl shadow-2xl border border-neutral-200 flex flex-col overflow-hidden">
          <div className="bg-neutral-950 text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#F7C4CE] text-neutral-950 font-extrabold text-xs flex items-center justify-center">
                UW
              </span>
              <div>
                <p className="text-xs font-bold">{t('studioChatTitle')}</p>
                <p className="text-[10px] text-neutral-400">{t('studioChatSub')}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => openEmailModal('Chat Support Follow-Up')}
                title={t('emailInquiryTitle')}
                className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-300 cursor-pointer"
              >
                <Mail className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-300 cursor-pointer"
                aria-label="Close chatbox"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!session ? (
            <form onSubmit={handleStartChat} className="flex-1 p-5 flex flex-col justify-between">
              <div className="space-y-3">
                <p className="text-xs text-neutral-600 leading-relaxed">{t('chatIntro')}</p>
                <input
                  type="text"
                  required
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder={t('yourNamePlaceholder')}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs focus:outline-none focus:border-neutral-950"
                />
                <input
                  type="email"
                  value={visitorEmail}
                  onChange={(e) => setVisitorEmail(e.target.value)}
                  placeholder={t('emailOptionalReplies')}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs focus:outline-none focus:border-neutral-950"
                />
                <textarea
                  rows={3}
                  value={initialMessage}
                  onChange={(e) => setInitialMessage(e.target.value)}
                  placeholder={t('chatHelpPlaceholder')}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs focus:outline-none focus:border-neutral-950"
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="w-full py-2.5 rounded-full bg-neutral-950 text-white text-xs font-bold cursor-pointer"
              >
                {sending ? t('connectingLabel') : t('startLiveChat')}
              </button>
            </form>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#FAFAFA]">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.senderRole === 'customer' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[82%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${
                        m.senderRole === 'customer'
                          ? 'bg-neutral-950 text-white rounded-br-sm'
                          : 'bg-white border border-neutral-200 text-neutral-800 rounded-bl-sm'
                      }`}
                    >
                      {m.messageText}
                    </div>
                  </div>
                ))}
              </div>
              <form
                onSubmit={handleSendMessage}
                className="p-3 border-t border-neutral-200 bg-white flex items-center gap-2"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={t('typeMessagePlaceholder')}
                  className="flex-1 px-3 py-2 rounded-xl border border-neutral-200 text-xs focus:outline-none focus:border-neutral-950"
                />
                <button
                  type="submit"
                  className="p-2 rounded-xl bg-neutral-950 text-white hover:bg-neutral-800 cursor-pointer"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold shadow-lg transition-transform hover:scale-105 cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 text-[#F7C4CE]" />
          <span>{t('chatWithUs')}</span>
        </button>
      )}
    </div>
  );
};
