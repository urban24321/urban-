import React, { useState } from 'react';
import { Heart, Plus, Star } from 'lucide-react';
import { useApp } from '../contexts/AppContext.tsx';
import { translateColorName, translateProductName } from '../i18n/catalogTranslations.ts';
import type { Product } from '../types.ts';
import { StudioGarmentVisual } from './StudioGarmentVisual.tsx';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, compact = false }) => {
  const { navigate, formatPrice, addToRequestList, toggleWishlist, isWishlisted, language, t } =
    useApp();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);

  const activeColor = product.colors[selectedColorIdx] || product.colors[0] || {
    name: 'Jet Black',
    hex: '#18181B',
  };
  const wishlisted = isWishlisted(product.slug);
  const displayName = translateProductName(language, product.slug, product.name);
  const displayColorName = translateColorName(language, activeColor.name);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToRequestList({
      productId: product.id,
      productSlug: product.slug,
      productName: displayName,
      silhouette: product.silhouette,
      graphicStyle: product.graphicStyle,
      colorName: displayColorName,
      colorHex: activeColor.hex,
      size: product.sizes.includes('M') ? 'M' : product.sizes[0] || 'One Size',
      quantity: product.minQuantity || 1,
      notes: '',
      studioImage: product.studioImage,
      unitPriceUsd: product.priceUsd,
    });
  };

  return (
    <article
      className={`group flex flex-col bg-white rounded-xl transition-transform duration-200 hover:-translate-y-0.5 ${
        compact ? 'w-[205px] sm:w-[215px] shrink-0' : 'w-full'
      }`}
    >
      {/* Studio Image Container */}
      <div
        onClick={() => navigate(`/product/${product.slug}`)}
        className="relative aspect-square w-full rounded-xl bg-[#F2F2F5] overflow-hidden cursor-pointer border border-neutral-200/70 flex items-center justify-center"
      >
        <StudioGarmentVisual
          silhouette={product.silhouette}
          colorHex={activeColor.hex}
          graphicStyle={product.graphicStyle}
          productSlug={product.slug}
          studioImage={product.studioImage}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {product.minQuantity > 1 && (
          <span className="absolute top-2.5 left-2.5 text-[10px] font-semibold tracking-wide text-neutral-700 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded">
            {t('minPcsPrefix')} {product.minQuantity} {t('pcsUnit')}
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.slug);
          }}
          aria-label={t('wishlist')}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-sm transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              wishlisted ? 'fill-[#E11D48] text-[#E11D48]' : 'text-neutral-700'
            }`}
          />
        </button>
      </div>

      {/* Product Info */}
      <div className="pt-3 flex-1 flex flex-col">
        <button
          type="button"
          onClick={() => navigate(`/product/${product.slug}`)}
          className="text-left text-[14px] font-semibold text-neutral-950 hover:underline leading-snug line-clamp-1 cursor-pointer"
        >
          {displayName}
        </button>

        <div className="mt-1 flex items-center gap-2 text-[13px]">
          <span className="font-bold text-neutral-950 font-mono-num">
            {formatPrice(product.priceUsd)}
          </span>
          <span className="inline-flex items-center gap-0.5 text-[11px] text-neutral-500 tabular-nums">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span className="font-medium text-neutral-700">{product.rating.toFixed(1)}</span>
            <span>({product.reviewCount})</span>
          </span>
        </div>

        {/* Color Swatches */}
        <div className="mt-2 flex items-center gap-1.5">
          {product.colors.slice(0, 5).map((col, idx) => (
            <button
              key={col.name}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedColorIdx(idx);
              }}
              title={translateColorName(language, col.name)}
              aria-label={translateColorName(language, col.name)}
              className={`w-3.5 h-3.5 rounded-full border transition-transform cursor-pointer ${
                idx === selectedColorIdx
                  ? 'ring-1 ring-offset-1 ring-neutral-950 scale-110 border-neutral-300'
                  : 'border-neutral-300 hover:scale-110'
              }`}
              style={{ backgroundColor: col.hex }}
            />
          ))}
        </div>

        {/* Actions */}
        <div className="mt-3 pt-1 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigate(`/product/${product.slug}`)}
            className="flex-1 py-1.5 px-2.5 rounded-lg border border-neutral-200 text-[11px] font-semibold text-neutral-800 hover:bg-neutral-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            {t('viewDetails')}
          </button>
          <button
            type="button"
            onClick={handleQuickAdd}
            className="flex-1 py-1.5 px-2.5 rounded-lg bg-neutral-950 text-white text-[11px] font-semibold hover:bg-neutral-800 transition-colors inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            {t('addToRequest')}
          </button>
        </div>
      </div>
    </article>
  );
};
