import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  Mail,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext.tsx';
import { translateColorName, translateProductName } from '../i18n/catalogTranslations.ts';
import type { Product } from '../types.ts';
import { ProductCard } from './ProductCard.tsx';
import { StudioGarmentVisual } from './StudioGarmentVisual.tsx';

interface ProductDetailPageProps {
  slug: string;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ slug }) => {
  const {
    products,
    navigate,
    formatPrice,
    addToRequestList,
    toggleWishlist,
    isWishlisted,
    openEmailModal,
    setIsRequestDrawerOpen,
    language,
    t,
  } = useApp();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  const [customNotes, setCustomNotes] = useState('');
  const [activeAngle, setActiveAngle] = useState<'front' | 'lifestyle'>('front');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/products/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.product) {
          setProduct(data.product);
          setRelated(data.related || []);
          setSelectedSize(
            data.product.sizes.includes('M') ? 'M' : data.product.sizes[0] || 'One Size'
          );
          setQuantity(data.product.minQuantity || 1);
          setSelectedColorIdx(0);
          setActiveAngle('front');
        } else {
          const fallback = products.find((p) => p.slug === slug) || null;
          setProduct(fallback);
          setRelated(
            fallback
              ? products.filter((p) => p.collection === fallback.collection && p.id !== fallback.id).slice(0, 4)
              : []
          );
        }
      })
      .catch(() => {
        if (!cancelled) {
          const fallback = products.find((p) => p.slug === slug) || null;
          setProduct(fallback);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, products]);

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div className="lg:col-span-7 aspect-square rounded-2xl bg-neutral-100" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-8 bg-neutral-100 rounded w-3/4" />
            <div className="h-6 bg-neutral-100 rounded w-1/3" />
            <div className="h-24 bg-neutral-100 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="text-2xl font-bold text-neutral-950">{t('productNotFound')}</h1>
        <p className="text-sm text-neutral-500">{t('productNotFoundSub')}</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-6 py-2.5 rounded-full bg-neutral-950 text-white text-xs font-semibold cursor-pointer"
        >
          {t('returnHome')}
        </button>
      </div>
    );
  }

  const activeColor = product.colors[selectedColorIdx] || product.colors[0];
  const displayName = translateProductName(language, product.slug, product.name);
  const displayColorName = translateColorName(language, activeColor.name);
  const wishlisted = isWishlisted(product.slug);
  const hasDistinctModelMockup = Boolean(
    product.lifestyleImage && product.lifestyleImage !== product.studioImage
  );

  const collectionTitleMap: Record<string, string> = {
    men: t('mensCollection'),
    women: t('womensCollection'),
    'group-trips': t('groupTripEssentials'),
    accessories: t('accessories'),
  };
  const displayCollection = collectionTitleMap[product.collection] || product.collection;

  const handleAdd = () => {
    addToRequestList({
      productId: product.id,
      productSlug: product.slug,
      productName: displayName,
      silhouette: product.silhouette,
      graphicStyle: product.graphicStyle,
      colorName: displayColorName,
      colorHex: activeColor.hex,
      size: selectedSize,
      quantity: Math.max(product.minQuantity || 1, quantity),
      notes: customNotes,
      studioImage: product.studioImage,
      unitPriceUsd: product.priceUsd,
    });
    setIsRequestDrawerOpen(true);
  };

  const angles: Array<{ id: 'front' | 'lifestyle'; label: string }> = [
    { id: 'front', label: t('frontStudio') },
    ...(hasDistinctModelMockup ? [{ id: 'lifestyle' as const, label: t('editorialLook') }] : []),
  ];

  return (
    <div className="bg-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-neutral-500 mb-6">
          <button
            type="button"
            onClick={() => navigate(`/collections/${product.collection}`)}
            className="inline-flex items-center gap-1.5 text-neutral-800 font-semibold hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t('backToCollection')}
          </button>
          <span>/</span>
          <span>{displayCollection}</span>
          <span>/</span>
          <span className="text-neutral-950 font-semibold">{displayName}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Original Studio Product & Single-Model Mockup Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-square w-full rounded-2xl bg-[#F2F2F5] border border-neutral-200/70 overflow-hidden flex items-center justify-center">
              {activeAngle === 'lifestyle' && hasDistinctModelMockup && product.lifestyleImage ? (
                <img
                  src={product.lifestyleImage}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <StudioGarmentVisual
                  silhouette={product.silhouette}
                  colorHex={activeColor.hex}
                  graphicStyle={product.graphicStyle}
                  productSlug={product.slug}
                  studioImage={product.studioImage}
                  view="front"
                  className="w-full h-full"
                />
              )}

              <button
                type="button"
                onClick={() => toggleWishlist(product.slug)}
                aria-label={t('wishlist')}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center cursor-pointer"
              >
                <Heart
                  className={`w-5 h-5 ${
                    wishlisted ? 'fill-[#E11D48] text-[#E11D48]' : 'text-neutral-700'
                  }`}
                />
              </button>
            </div>

            {angles.length > 1 && (
              <div className="grid grid-cols-2 max-w-sm gap-3">
                {angles.map((ang) => (
                  <button
                    key={ang.id}
                    type="button"
                    onClick={() => setActiveAngle(ang.id)}
                    className={`rounded-xl border p-2 text-left transition-all cursor-pointer ${
                      activeAngle === ang.id
                        ? 'border-neutral-950 bg-neutral-950 text-white'
                        : 'border-neutral-200 bg-[#FAFAFA] text-neutral-700 hover:border-neutral-400'
                    }`}
                  >
                    <div className="aspect-square rounded-lg bg-[#F2F2F5] overflow-hidden mb-1.5 flex items-center justify-center">
                      {ang.id === 'lifestyle' && product.lifestyleImage ? (
                        <img
                          src={product.lifestyleImage}
                          alt={ang.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <StudioGarmentVisual
                          silhouette={product.silhouette}
                          colorHex={activeColor.hex}
                          graphicStyle={product.graphicStyle}
                          productSlug={product.slug}
                          studioImage={product.studioImage}
                          view="front"
                          className="w-full h-full"
                        />
                      )}
                    </div>
                    <p className="text-[11px] font-semibold truncate">{ang.label}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Specification & Request Module */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-neutral-500">
                Urban Wuaze · {displayCollection}
              </p>
              <h1 className="mt-1.5 text-3xl font-extrabold text-neutral-950 tracking-tight">
                {displayName}
              </h1>

              <div className="mt-3 flex items-center gap-4">
                <span className="text-2xl font-extrabold text-neutral-950 font-mono-num">
                  {formatPrice(product.priceUsd)}
                </span>
                <span className="text-xs text-neutral-500">{t('referenceUnitEstimate')}</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-700 tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {product.rating.toFixed(1)} ({product.reviewCount})
                </span>
              </div>
            </div>

            <p className="text-sm text-neutral-600 leading-relaxed">{product.description}</p>

            {/* Color Selection */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-neutral-950">{t('colorLabel')}</span>
                <span className="text-neutral-600">{displayColorName}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((c, i) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColorIdx(i)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all cursor-pointer ${
                      i === selectedColorIdx
                        ? 'border-neutral-950 bg-neutral-950 text-white'
                        : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: c.hex }}
                    />
                    {translateColorName(language, c.name)}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selection */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-neutral-950">{t('sizeLabel')}</span>
                <span className="text-neutral-500">{t('unisexFit')}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`min-w-[46px] px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                      selectedSize === sz
                        ? 'border-neutral-950 bg-neutral-950 text-white'
                        : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Minimum */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-neutral-950">{t('quantityLabel')}</span>
                {product.minQuantity > 1 && (
                  <span className="text-amber-700 font-semibold">
                    {t('minGroupQty')}: {product.minQuantity} {t('pcsUnit')}
                  </span>
                )}
              </div>
              <div className="inline-flex items-center border border-neutral-200 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(product.minQuantity || 1, q - 1))}
                  className="px-3.5 py-2.5 hover:bg-neutral-100 text-neutral-800 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  min={product.minQuantity || 1}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(product.minQuantity || 1, Number(e.target.value) || 1))
                  }
                  className="w-16 text-center text-sm font-bold font-mono-num focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-3.5 py-2.5 hover:bg-neutral-100 text-neutral-800 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Optional Custom Request Note */}
            <div>
              <label className="block text-xs font-bold text-neutral-950 mb-1.5">
                {t('customNoteOptional')}
              </label>
              <input
                type="text"
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder={t('customNotePlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
              />
            </div>

            {/* Primary Request CTAs */}
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={handleAdd}
                className="w-full py-3.5 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-bold transition-colors cursor-pointer"
              >
                {t('addToRequestListBtn')}
              </button>
              <button
                type="button"
                onClick={() => openEmailModal(`Product Inquiry: ${displayName}`)}
                className="w-full py-3.5 rounded-full border border-neutral-300 hover:border-neutral-950 text-neutral-950 text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                {t('submitProductInquiryBtn')}
              </button>
            </div>

            {/* Fabric & Customization Specs */}
            <div className="pt-4 border-t border-neutral-200 space-y-2.5 text-xs text-neutral-600">
              <div className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-neutral-950 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-neutral-950">{t('materialLabel')}:</strong> {product.material}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-neutral-950 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-neutral-950">{t('customizationLabel')}:</strong>{' '}
                  {product.customizable ? t('supportsCustomText') : t('standardBrandingText')}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-neutral-950 shrink-0 mt-0.5" />
                <span>{t('catalogRequestNotice')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-16 pt-12 border-t border-neutral-200">
            <h2 className="text-2xl font-extrabold text-neutral-950 mb-6">{t('relatedStyles')}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
