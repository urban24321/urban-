import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, SlidersHorizontal, Users } from 'lucide-react';
import { useApp } from '../contexts/AppContext.tsx';
import { translateCategoryTitle, translateColorName } from '../i18n/catalogTranslations.ts';
import type { CollectionKey } from '../types.ts';
import { ProductCard } from './ProductCard.tsx';

interface CollectionPageProps {
  collectionKey: CollectionKey;
  subcategorySlug?: string;
}

export const CollectionPage: React.FC<CollectionPageProps> = ({
  collectionKey,
  subcategorySlug,
}) => {
  const { categories, products, navigate, showToast, language, t } = useApp();

  const collectionMeta: Record<
    CollectionKey,
    {
      title: string;
      subtitle: string;
      heroImage: string;
      accentBg: string;
      accentText: string;
    }
  > = {
    men: {
      title: t('collectionMenTitle'),
      subtitle: t('collectionMenSub'),
      heroImage: '/src/assets/images/model_stealth_noir_branded_1795871022549.jpg',
      accentBg: 'bg-neutral-950',
      accentText: 'text-white',
    },
    women: {
      title: t('collectionWomenTitle'),
      subtitle: t('collectionWomenSub'),
      heroImage: '/src/assets/images/model_blush_branded_1795871023744.jpg',
      accentBg: 'bg-[#F7C4CE]',
      accentText: 'text-neutral-950',
    },
    'group-trips': {
      title: t('collectionGroupTitle'),
      subtitle: t('collectionGroupSub'),
      heroImage: '/src/assets/images/promo_europe_school_trip_1795865132048.jpg',
      accentBg: 'bg-[#0D4A36]',
      accentText: 'text-white',
    },
    accessories: {
      title: t('collectionAccTitle'),
      subtitle: t('collectionAccSub'),
      heroImage: '/src/assets/images/accessories_uw_connected_logo_1795866776902.jpg',
      accentBg: 'bg-[#15233E]',
      accentText: 'text-white',
    },
  };

  const meta = collectionMeta[collectionKey];

  const [sizeFilter, setSizeFilter] = useState<string>('ALL');
  const [colorFilter, setColorFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const [groupForm, setGroupForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    organization: '',
    groupType: 'High School Trip',
    estimatedQty: '30',
    destination: '',
    message: '',
  });
  const [groupSubmitting, setGroupSubmitting] = useState(false);
  const [groupSubmittedCode, setGroupSubmittedCode] = useState<string | null>(null);

  const subCategories = useMemo(
    () => categories.filter((c) => c.collectionKey === collectionKey),
    [categories, collectionKey]
  );

  const activeSubcategory = useMemo(
    () => subCategories.find((c) => c.slug === subcategorySlug) || null,
    [subCategories, subcategorySlug]
  );

  const activeSubcategoryTitle = activeSubcategory
    ? translateCategoryTitle(language, activeSubcategory.slug, activeSubcategory.title)
    : null;

  const availableColors = useMemo(() => {
    const map = new Map<string, string>();
    products
      .filter((p) => p.collection === collectionKey)
      .forEach((p) => p.colors.forEach((c) => map.set(c.name, c.hex)));
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products, collectionKey]);

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => p.collection === collectionKey);
    if (subcategorySlug) {
      list = list.filter((p) => p.subcategorySlug === subcategorySlug);
    }
    if (sizeFilter !== 'ALL') {
      list = list.filter((p) => p.sizes.includes(sizeFilter));
    }
    if (colorFilter !== 'ALL') {
      list = list.filter((p) => p.colors.some((c) => c.name === colorFilter));
    }
    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.priceUsd - b.priceUsd);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.priceUsd - a.priceUsd);
    }
    return list;
  }, [products, collectionKey, subcategorySlug, sizeFilter, colorFilter, sortBy]);

  const handleGroupInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupForm.fullName || !groupForm.email || !groupForm.organization) {
      showToast('Please enter your name, email, and school or organization.');
      return;
    }
    setGroupSubmitting(true);
    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: groupForm.fullName,
          email: groupForm.email,
          phone: groupForm.phone,
          organization: `${groupForm.organization} (${groupForm.groupType})`,
          items: [
            {
              id: `grp-${Date.now()}`,
              productId: null,
              productSlug: 'eu-tour-matching-hoodie',
              productName: `Group Trip Pack — ${groupForm.groupType}`,
              silhouette: 'hoodie',
              graphicStyle: 'class2027',
              colorName: 'Mixed Group Colors',
              colorHex: '#0D4A36',
              size: 'Mixed Sizes',
              quantity: Math.max(10, Number(groupForm.estimatedQty) || 25),
              notes: `Destination/Dates: ${groupForm.destination || 'TBD'}`,
              unitPriceUsd: 42,
              studioImage: '/src/assets/images/collection_group_hoodies_1795865133280.jpg',
            },
          ],
          customizationNotes: `Group Type: ${groupForm.groupType} | Destination: ${groupForm.destination}`,
          message: groupForm.message,
          attachmentUrls: [],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setGroupSubmittedCode(data.trackingCode);
    } catch (err: any) {
      showToast(err.message || 'Unable to submit group inquiry.');
    } finally {
      setGroupSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Collection Hero Banner */}
      <section className="relative h-[300px] sm:h-[360px] w-full overflow-hidden bg-neutral-900">
        <img
          src={activeSubcategory ? activeSubcategory.imageUrl : meta.heroImage}
          alt={activeSubcategoryTitle || meta.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(12,12,14,0.84) 0%, rgba(12,12,14,0.52) 55%, rgba(12,12,14,0.22) 100%)',
          }}
        />
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 h-full flex flex-col justify-center text-white">
          <div className="flex items-center gap-2 text-xs text-white/75 mb-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="hover:text-white cursor-pointer"
            >
              {t('home')}
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => navigate(`/collections/${collectionKey}`)}
              className="hover:text-white cursor-pointer"
            >
              {meta.title}
            </button>
            {activeSubcategoryTitle && (
              <>
                <span>/</span>
                <span className="text-[#F7C4CE] font-semibold">{activeSubcategoryTitle}</span>
              </>
            )}
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-balance">
            {activeSubcategoryTitle ? activeSubcategoryTitle.toUpperCase() : meta.title}
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-white/85 max-w-xl">
            {activeSubcategory ? activeSubcategory.description : meta.subtitle}
          </p>

          {activeSubcategory && (
            <div className="mt-5">
              <button
                type="button"
                onClick={() => navigate(`/collections/${collectionKey}`)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold backdrop-blur-sm transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {t('backToAll')} {meta.title}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Subcategory Cards Grid */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-10 pb-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-neutral-950">
              {collectionKey === 'group-trips'
                ? t('groupTripCategories')
                : t('browseByCategory')}
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">{t('selectCategoryDesc')}</p>
          </div>
          {subcategorySlug && (
            <button
              type="button"
              onClick={() => navigate(`/collections/${collectionKey}`)}
              className="text-xs font-semibold text-neutral-800 hover:underline cursor-pointer"
            >
              {t('showAll')} ({products.filter((p) => p.collection === collectionKey).length})
            </button>
          )}
        </div>

        <div
          className={`grid gap-4 ${
            subCategories.length >= 4
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {subCategories.map((cat) => {
            const selected = cat.slug === subcategorySlug;
            const count = products.filter((p) => p.subcategorySlug === cat.slug).length;
            const catTitle = translateCategoryTitle(language, cat.slug, cat.title);
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => navigate(`/collections/${collectionKey}/${cat.slug}`)}
                className={`group text-left rounded-2xl overflow-hidden border transition-all cursor-pointer flex items-center gap-4 p-4 ${
                  selected
                    ? 'border-neutral-950 bg-neutral-950 text-white shadow-sm'
                    : 'border-neutral-200 bg-[#FAFAFA] hover:border-neutral-400 text-neutral-950'
                }`}
              >
                <img
                  src={cat.imageUrl}
                  alt={catTitle}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold truncate">{catTitle}</h3>
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                        selected ? 'text-[#F7C4CE]' : 'text-neutral-400'
                      }`}
                    />
                  </div>
                  <p
                    className={`text-xs mt-1 line-clamp-2 ${
                      selected ? 'text-neutral-300' : 'text-neutral-500'
                    }`}
                  >
                    {cat.description}
                  </p>
                  <p
                    className={`text-[11px] font-semibold mt-1.5 tabular-nums ${
                      selected ? 'text-[#F7C4CE]' : 'text-neutral-700'
                    }`}
                  >
                    {count} {count === 1 ? t('styleSingular') : t('stylePlural')}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filter Bar & Product Grid */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
          <div className="flex items-center gap-2 text-sm font-semibold text-neutral-950">
            <SlidersHorizontal className="w-4 h-4" />
            <span>
              {activeSubcategoryTitle || t('allProducts')} (
              <span className="tabular-nums">{filteredProducts.length}</span>)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Size Filter */}
            <select
              aria-label={t('sizeLabel')}
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-neutral-200 bg-white text-xs font-medium text-neutral-800 focus:outline-none focus:border-neutral-950"
            >
              <option value="ALL">{t('allSizes')}</option>
              {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'].map((sz) => (
                <option key={sz} value={sz}>
                  {t('sizePrefix')}: {sz}
                </option>
              ))}
            </select>

            {/* Color Filter */}
            <select
              aria-label={t('colorLabel')}
              value={colorFilter}
              onChange={(e) => setColorFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-neutral-200 bg-white text-xs font-medium text-neutral-800 focus:outline-none focus:border-neutral-950"
            >
              <option value="ALL">{t('allColors')}</option>
              {availableColors.map((c) => (
                <option key={c.name} value={c.name}>
                  {translateColorName(language, c.name)}
                </option>
              ))}
            </select>

            {/* Sort */}
            <select
              aria-label={t('sortFeatured')}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 rounded-lg border border-neutral-200 bg-white text-xs font-medium text-neutral-800 focus:outline-none focus:border-neutral-950"
            >
              <option value="featured">{t('sortFeatured')}</option>
              <option value="price-asc">{t('sortPriceAsc')}</option>
              <option value="price-desc">{t('sortPriceDesc')}</option>
            </select>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-base font-semibold text-neutral-800">{t('noMatchingItems')}</p>
            <button
              type="button"
              onClick={() => {
                setSizeFilter('ALL');
                setColorFilter('ALL');
              }}
              className="mt-4 px-5 py-2.5 rounded-full bg-neutral-950 text-white text-xs font-semibold cursor-pointer"
            >
              {t('resetFilters')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-8">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Dedicated Group Inquiry System */}
      {collectionKey === 'group-trips' && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12">
          <div className="rounded-2xl border border-neutral-200 bg-[#FAFAFA] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0D4A36]">
                <Users className="w-4 h-4" />
                {t('groupTag')}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 leading-tight">
                {t('groupSystemTitle')}
              </h2>
              <p className="text-sm text-neutral-600 leading-relaxed">{t('groupSystemDesc')}</p>
              <div className="pt-2 space-y-2 text-xs text-neutral-700 font-medium">
                <p>{t('groupBullet1')}</p>
                <p>{t('groupBullet2')}</p>
                <p>{t('groupBullet3')}</p>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl border border-neutral-200 p-6">
              {groupSubmittedCode ? (
                <div className="py-8 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h3 className="text-lg font-extrabold text-neutral-950">
                    {t('thankYouTitle')}
                  </h3>
                  <p className="text-sm text-neutral-600 max-w-md mx-auto">
                    {t('groupSubmittedMsg')}
                  </p>
                  <p className="text-xs font-mono-num bg-neutral-100 inline-block px-3 py-1.5 rounded-lg font-bold text-neutral-900">
                    {t('trackingIdLabel')}: {groupSubmittedCode}
                  </p>
                  <div>
                    <button
                      type="button"
                      onClick={() => setGroupSubmittedCode(null)}
                      className="mt-2 px-5 py-2 rounded-full bg-neutral-950 text-white text-xs font-semibold cursor-pointer"
                    >
                      {t('submitAnotherGroupInquiry')}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleGroupInquirySubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">
                        {t('coordinatorName')}
                      </label>
                      <input
                        type="text"
                        required
                        value={groupForm.fullName}
                        onChange={(e) => setGroupForm({ ...groupForm, fullName: e.target.value })}
                        placeholder="Maya Lin"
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
                        value={groupForm.email}
                        onChange={(e) => setGroupForm({ ...groupForm, email: e.target.value })}
                        placeholder="coordinator@school.edu"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">
                        {t('schoolOrgName')}
                      </label>
                      <input
                        type="text"
                        required
                        value={groupForm.organization}
                        onChange={(e) =>
                          setGroupForm({ ...groupForm, organization: e.target.value })
                        }
                        placeholder="St. Jude Academy / Class of 2027"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">
                        {t('phoneOptional')}
                      </label>
                      <input
                        type="tel"
                        value={groupForm.phone}
                        onChange={(e) => setGroupForm({ ...groupForm, phone: e.target.value })}
                        placeholder="+44 20 7946 0958"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">
                        {t('groupType')}
                      </label>
                      <select
                        value={groupForm.groupType}
                        onChange={(e) => setGroupForm({ ...groupForm, groupType: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm bg-white focus:outline-none focus:border-neutral-950"
                      >
                        <option value="High School Trip">{t('groupTypeHighSchool')}</option>
                        <option value="Class of 2027 Leavers">{t('groupTypeLeavers')}</option>
                        <option value="College / University Cohort">{t('groupTypeUniversity')}</option>
                        <option value="Sports / Athletics Team">{t('groupTypeSports')}</option>
                        <option value="Travel Tour Operator">{t('groupTypeTour')}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">
                        {t('estimatedQty')}
                      </label>
                      <input
                        type="number"
                        min={10}
                        value={groupForm.estimatedQty}
                        onChange={(e) =>
                          setGroupForm({ ...groupForm, estimatedQty: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm font-mono-num focus:outline-none focus:border-neutral-950"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      {t('tripDestinationLabel')}
                    </label>
                    <input
                      type="text"
                      value={groupForm.destination}
                      onChange={(e) => setGroupForm({ ...groupForm, destination: e.target.value })}
                      placeholder="London & Paris Tour — March 2027"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      {t('preferredColorsLabel')}
                    </label>
                    <textarea
                      rows={3}
                      value={groupForm.message}
                      onChange={(e) => setGroupForm({ ...groupForm, message: e.target.value })}
                      placeholder={t('preferredColorsPlaceholder')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={groupSubmitting}
                    className="w-full py-3 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-bold transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {groupSubmitting ? t('submittingGroupRequest') : t('submitGroupInquiry')}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
