import React, { useState } from 'react';
import {
  Check,
  ImagePlus,
  Layers,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext.tsx';
import { translateColorName } from '../i18n/catalogTranslations.ts';
import type { SilhouetteType } from '../types.ts';
import { StudioGarmentVisual } from './StudioGarmentVisual.tsx';

const STUDIO_COLORS = [
  { name: 'Warm Cream', hex: '#F3DEC5' },
  { name: 'Forest Green', hex: '#0D4A36' },
  { name: 'Burgundy', hex: '#6E1423' },
  { name: 'Navy Blue', hex: '#15233E' },
  { name: 'Jet Black', hex: '#18181B' },
  { name: 'Soft Pink', hex: '#F6C1CC' },
  { name: 'Chalk White', hex: '#F8FAFC' },
  { name: 'Charcoal Slate', hex: '#374151' },
];

export const CreateYourOwnPage: React.FC = () => {
  const { formatPrice, addToRequestList, setIsRequestFormOpen, showToast, language, t } =
    useApp();

  const productTypes: Array<{
    id: SilhouetteType;
    label: string;
    baseUsd: number;
    sizes: string[];
  }> = [
    { id: 'hoodie', label: t('typeHoodie'), baseUsd: 52, sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
    { id: 'sweatshirt', label: t('typeSweatshirt'), baseUsd: 44, sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
    { id: 'tshirt', label: t('typeTshirt'), baseUsd: 28, sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
    { id: 'cap', label: t('typeCap'), baseUsd: 24, sizes: ['One Size'] },
    { id: 'tote', label: t('typeTote'), baseUsd: 22, sizes: ['One Size'] },
    { id: 'backpack', label: t('typeBackpack'), baseUsd: 64, sizes: ['22L'] },
  ];

  const [productType, setProductType] = useState<SilhouetteType>('hoodie');
  const [selectedColor, setSelectedColor] = useState(STUDIO_COLORS[5]);
  const [selectedSize, setSelectedSize] = useState('M');
  const [quantity, setQuantity] = useState(15);
  const [customText, setCustomText] = useState('Class of 2027');
  const [method, setMethod] = useState<'Print' | 'Embroidery'>('Embroidery');
  const previewSide = 'front' as const;
  const [specialInstructions, setSpecialInstructions] = useState('');

  const [logoUrl, setLogoUrl] = useState<string>('');
  const [referenceUrl, setReferenceUrl] = useState<string>('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingRef, setUploadingRef] = useState(false);

  const currentType = productTypes.find((p) => p.id === productType) || productTypes[0];
  const displayColorName = translateColorName(language, selectedColor.name);

  const handleProductChange = (nextType: SilhouetteType) => {
    setProductType(nextType);
    const found = productTypes.find((p) => p.id === nextType);
    if (found && !found.sizes.includes(selectedSize)) {
      setSelectedSize(found.sizes[0]);
    }
  };

  const handleUpload = async (file: File, target: 'logo' | 'reference') => {
    if (file.size > 5 * 1024 * 1024) {
      showToast('File must be under 5MB.');
      return;
    }
    const setLoading = target === 'logo' ? setUploadingLogo : setUploadingRef;
    setLoading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/uploads', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      if (target === 'logo') {
        setLogoUrl(data.url);
        showToast(t('uploadLogoLive'));
      } else {
        setReferenceUrl(data.url);
        showToast(t('referenceAttached'));
      }
    } catch (err: any) {
      showToast(err.message || 'Image upload failed');
    } finally {
      setLoading(false);
    }
  };

  const buildCustomRequestItem = () => {
    const notesParts = [
      `Placement: ${previewSide.toUpperCase()}`,
      `Method: ${method}`,
      customText ? `Text: "${customText}"` : '',
      referenceUrl ? `Reference Image: ${referenceUrl}` : '',
      specialInstructions ? `Notes: ${specialInstructions}` : '',
    ].filter(Boolean);

    return {
      productId: null,
      productSlug: `custom-${productType}`,
      productName: currentType.label,
      silhouette: productType,
      graphicStyle: 'minimal' as const,
      colorName: displayColorName,
      colorHex: selectedColor.hex,
      size: selectedSize,
      quantity: Math.max(1, quantity),
      notes: notesParts.join(' · '),
      isCustom: true,
      customText,
      customMethod: method,
      customArtworkUrl: logoUrl || referenceUrl || undefined,
      unitPriceUsd: currentType.baseUsd,
    };
  };

  const handleAddAndOpenForm = (openFormImmediately: boolean) => {
    addToRequestList(buildCustomRequestItem());
    if (openFormImmediately) {
      setIsRequestFormOpen(true);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Hero Banner */}
      <section className="bg-[#FDE8ED] border-b border-[#F7C4CE]/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-16 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-700">
              {t('cyoKicker')}
            </p>
            <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold text-neutral-950 tracking-tight">
              {t('cyoHeading')}
            </h1>
            <p className="mt-2 text-base sm:text-lg text-neutral-800 font-medium">
              {t('cyoTaglineMain')}{' '}
              <span className="font-script text-2xl sm:text-3xl font-bold">
                {t('cyoTaglineScript')}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold text-neutral-800 bg-white/80 backdrop-blur-sm px-4 py-3 rounded-2xl border border-[#F7C4CE]">
            <Sparkles className="w-4 h-4 text-neutral-950" />
            <span>{t('cyoLiveBadge')}</span>
          </div>
        </div>
      </section>

      {/* Main Customizer Studio */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Live Garment Preview */}
          <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-4">
            <div className="relative rounded-2xl bg-[#F2F2F5] border border-neutral-200 aspect-square flex flex-col items-center justify-center overflow-hidden">
              <div className="absolute top-4 left-4 z-10 flex items-center gap-2 text-xs font-semibold text-neutral-700 bg-white px-3 py-1.5 rounded-full border border-neutral-200">
                <Layers className="w-3.5 h-3.5" />
                <span>{currentType.label}</span>
              </div>

              <StudioGarmentVisual
                silhouette={productType}
                colorHex={selectedColor.hex}
                graphicStyle="minimal"
                view="front"
                customText={customText}
                customMethod={method}
                customArtworkUrl={logoUrl || undefined}
                className="w-full h-full"
              />

              <div className="absolute bottom-4 inset-x-4 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600 bg-white/90 backdrop-blur-sm px-4 py-2.5 rounded-xl border border-neutral-200">
                <span>
                  {t('colorLabel')}: <strong className="text-neutral-950">{displayColorName}</strong> ·{' '}
                  {t('sizeLabel')}: <strong className="text-neutral-950">{selectedSize}</strong>
                </span>
                <span className="font-mono-num font-bold text-neutral-950">
                  {t('estLabel')} {formatPrice(currentType.baseUsd)} / {t('unitLabel')}
                </span>
              </div>
            </div>

            {referenceUrl && (
              <div className="flex items-center gap-3 p-3 rounded-xl border border-neutral-200 bg-[#FAFAFA]">
                <img
                  src={referenceUrl}
                  alt="Uploaded reference inspiration"
                  className="w-14 h-14 rounded-lg object-cover border border-neutral-200"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-neutral-950">{t('referenceAttached')}</p>
                  <p className="text-[11px] text-neutral-500 truncate">{referenceUrl}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setReferenceUrl('')}
                  className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                >
                  {t('removeLabel')}
                </button>
              </div>
            )}
          </div>

          {/* Right: Customization Form Controls */}
          <div className="lg:col-span-6 space-y-6">
            {/* 1. Product Type */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2.5">
                {t('step1ProductType')}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {productTypes.map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => handleProductChange(pt.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                      productType === pt.id
                        ? 'border-neutral-950 bg-neutral-950 text-white'
                        : 'border-neutral-200 bg-white hover:border-neutral-400 text-neutral-900'
                    }`}
                  >
                    <span className="text-xs font-bold">{pt.label}</span>
                    <span
                      className={`text-xs font-mono-num ${
                        productType === pt.id ? 'text-[#F7C4CE]' : 'text-neutral-500'
                      }`}
                    >
                      {formatPrice(pt.baseUsd)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Clothing Color */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2.5">
                {t('step2Color')} — <span className="text-neutral-950">{displayColorName}</span>
              </label>
              <div className="flex flex-wrap gap-2.5">
                {STUDIO_COLORS.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                      selectedColor.name === c.name
                        ? 'border-neutral-950 bg-neutral-950 text-white'
                        : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/15"
                      style={{ backgroundColor: c.hex }}
                    />
                    {translateColorName(language, c.name)}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Size & Quantity */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  {t('step3Size')}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {currentType.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-3 py-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                        selectedSize === sz
                          ? 'border-neutral-950 bg-neutral-950 text-white'
                          : 'border-neutral-200 bg-white text-neutral-800'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  {t('step4Quantity')}
                </label>
                <input
                  type="number"
                  min={1}
                  max={5000}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3.5 py-2 rounded-xl border border-neutral-200 text-sm font-bold font-mono-num focus:outline-none focus:border-neutral-950"
                />
                <p className="text-[11px] text-neutral-500 mt-1">{t('mixedSizeHint')}</p>
              </div>
            </div>

            {/* 5. Print vs Embroidery & Custom Text */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  {t('step5Method')}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Embroidery', 'Print'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMethod(m)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                        method === m
                          ? 'border-neutral-950 bg-neutral-950 text-white'
                          : 'border-neutral-200 bg-white text-neutral-800'
                      }`}
                    >
                      {method === m && <Check className="w-3.5 h-3.5 text-[#F7C4CE]" />}
                      {m === 'Embroidery' ? t('methodEmbroidery') : t('methodPrint')}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  {t('step6CustomText')}
                </label>
                <input
                  type="text"
                  maxLength={32}
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Class of 2027"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>
            </div>

            {/* 7. Upload Logo & Reference Image */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-dashed border-neutral-300 bg-[#FAFAFA] hover:border-neutral-950 transition-colors cursor-pointer text-center">
                <Upload className="w-5 h-5 text-neutral-700" />
                <span className="text-xs font-bold text-neutral-900">
                  {uploadingLogo
                    ? t('uploadingLogo')
                    : logoUrl
                    ? t('replaceLogo')
                    : t('uploadLogoLive')}
                </span>
                <span className="text-[11px] text-neutral-500">{t('logoFormats')}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUpload(f, 'logo');
                  }}
                />
              </label>

              <label className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-dashed border-neutral-300 bg-[#FAFAFA] hover:border-neutral-950 transition-colors cursor-pointer text-center">
                <ImagePlus className="w-5 h-5 text-neutral-700" />
                <span className="text-xs font-bold text-neutral-900">
                  {uploadingRef
                    ? t('uploadingReference')
                    : referenceUrl
                    ? t('replaceReferenceImg')
                    : t('uploadReferenceImg')}
                </span>
                <span className="text-[11px] text-neutral-500">{t('moodboardHint')}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUpload(f, 'reference');
                  }}
                />
              </label>
            </div>

            {/* 8. Special Instructions */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                {t('step7Instructions')}
              </label>
              <textarea
                rows={3}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder={t('instructionsPlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-neutral-950"
              />
            </div>

            {/* Submit Custom Request */}
            <div className="pt-2 space-y-2.5">
              <button
                type="button"
                onClick={() => handleAddAndOpenForm(true)}
                className="w-full py-4 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-extrabold tracking-wide transition-colors cursor-pointer shadow-sm"
              >
                {t('submitCustomRequest')}
              </button>
              <button
                type="button"
                onClick={() => handleAddAndOpenForm(false)}
                className="w-full py-3 rounded-full border border-neutral-300 hover:border-neutral-950 text-neutral-950 text-xs font-bold transition-colors cursor-pointer"
              >
                {t('addAndKeepBrowsing')}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
