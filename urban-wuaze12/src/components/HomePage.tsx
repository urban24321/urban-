import React, { useState } from 'react';
import {
  ArrowRight,
  Gift,
  Headset,
  Heart,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext.tsx';
import { translateCategoryTitle } from '../i18n/catalogTranslations.ts';
import { ProductCard } from './ProductCard.tsx';

export const HomePage: React.FC = () => {
  const { navigate, categories, products, language, t, toggleWishlist, isWishlisted } = useApp();
  const [heroIdx, setHeroIdx] = useState(0);
  const [activeWomensCat, setActiveWomensCat] = useState<string>('all');

  const heroSlides = [
    {
      image: '/src/assets/images/hero_urban_wuaze_uw_cap_tote_1795866636386.jpg',
      kicker: t('heroKicker'),
      titleMain: t('heroTitle1'),
      titleScript: t('heroTitle2'),
      subtitle: t('heroSubtitle'),
      ctaLabel: t('shopCollection'),
      ctaPath: '/collections/men',
      rightScript: t('heroRightScript'),
    },
    {
      image: '/src/assets/images/collection_group_hoodies_1795865133280.jpg',
      kicker: t('slide2Kicker'),
      titleMain: t('slide2TitleMain'),
      titleScript: t('slide2TitleScript'),
      subtitle: t('slide2Subtitle'),
      ctaLabel: t('slide2Cta'),
      ctaPath: '/collections/group-trips',
      rightScript: t('slide2RightScript'),
    },
    {
      image: '/src/assets/images/promo_europe_school_trip_1795865132048.jpg',
      kicker: t('slide3Kicker'),
      titleMain: t('slide3TitleMain'),
      titleScript: t('slide3TitleScript'),
      subtitle: t('slide3Subtitle'),
      ctaLabel: t('slide3Cta'),
      ctaPath: '/create-your-own',
      rightScript: t('slide3RightScript'),
    },
  ];

  const slide = heroSlides[heroIdx];
  const bestsellers = products.filter((p) => p.isBestseller).slice(0, 7);
  const womensCategories = categories.filter((c) => c.collectionKey === 'women');
  const womensProducts = products.filter((p) => p.collection === 'women');
  const displayedWomensProducts =
    activeWomensCat === 'all'
      ? womensCategories
          .map((cat) => womensProducts.find((p) => p.subcategorySlug === cat.slug))
          .filter((p): p is NonNullable<typeof p> => Boolean(p))
      : womensProducts.filter((p) => p.subcategorySlug === activeWomensCat);

  const collectionCards = [
    {
      title: t('mensCollection'),
      cta: t('shopNow'),
      path: '/collections/men',
      bgClass: 'bg-[#ECEAE7]',
      image: '/src/assets/images/model_stealth_noir_branded_1795871022549.jpg',
      heartSlug: 'stealth-noir-hoodie',
    },
    {
      title: t('womensCollection'),
      cta: t('shopNow'),
      path: '/collections/women',
      bgClass: 'bg-[#F8CBD5]',
      image: '/src/assets/images/model_blush_branded_1795871023744.jpg',
      heartSlug: 'blush-studio-hoodie',
    },
    {
      title: t('groupTripEssentials'),
      cta: t('shopNow'),
      path: '/collections/group-trips',
      bgClass: 'bg-[#E9EAEB]',
      image: '/src/assets/images/collection_group_hoodies_1795865133280.jpg',
      heartSlug: null,
    },
    {
      title: t('accessories'),
      cta: t('shopNow'),
      path: '/collections/accessories',
      bgClass: 'bg-[#F6ECDF]',
      image: '/src/assets/images/accessories_uw_connected_logo_1795866776902.jpg',
      heartSlug: 'uw-cap',
    },
  ];

  const benefits = [
    {
      icon: Truck,
      title: t('benefitShippingTitle'),
      sub: t('benefitShippingSub'),
    },
    {
      icon: ShieldCheck,
      title: t('benefitSecureTitle'),
      sub: t('benefitSecureSub'),
    },
    {
      icon: Headset,
      title: t('benefitSupportTitle'),
      sub: t('benefitSupportSub'),
    },
    {
      icon: Gift,
      title: t('benefitSchoolTitle'),
      sub: t('benefitSchoolSub'),
    },
    {
      icon: Star,
      title: t('benefitQualityTitle'),
      sub: t('benefitQualitySub'),
    },
  ];

  return (
    <div className="bg-white">
      {/* 1. CINEMATIC FULL-WIDTH HERO BANNER (Reference Match) */}
      <section className="relative w-full overflow-hidden bg-neutral-900">
        <div className="relative h-[430px] sm:h-[500px] lg:h-[540px] w-full">
          <img
            src={slide.image}
            alt="Urban Wuaze models wearing streetwear hoodies"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center transition-opacity duration-500"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(12,12,14,0.82) 0%, rgba(12,12,14,0.52) 38%, rgba(12,12,14,0.12) 72%, rgba(12,12,14,0.28) 100%)',
            }}
          />

          <div className="absolute inset-0 max-w-[1440px] mx-auto px-5 sm:px-10 flex items-center justify-between">
            {/* Left Overlay Content */}
            <div className="max-w-lg text-white z-10">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-white/90">
                  {slide.kicker}
                </span>
                <span className="w-16 h-[1px] bg-white/50" />
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[62px] font-extrabold tracking-tight leading-[1.02] text-balance">
                {slide.titleMain}
                <br />
                <span>{slide.titleScript}</span>{' '}
                {heroIdx === 0 && (
                  <span className="font-script font-bold text-[#F7C4CE] text-5xl sm:text-6xl lg:text-[68px] inline-block -rotate-3 ml-1">
                    {slide.titleScript}
                  </span>
                )}
              </h1>

              <p className="mt-4 text-sm sm:text-[15px] text-white/90 max-w-sm leading-relaxed">
                {slide.subtitle}
              </p>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => navigate(slide.ctaPath)}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#F7C4CE] hover:bg-[#f2b3bf] text-neutral-950 text-xs sm:text-sm font-bold transition-all shadow-md cursor-pointer"
                >
                  <span>{slide.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Overlay Handwritten Accent */}
            <div className="hidden md:flex flex-col items-end justify-start self-start pt-10 pr-2 z-10">
              <p className="font-script text-white text-3xl lg:text-[38px] leading-[1.05] text-right drop-shadow-md -rotate-3 max-w-[180px]">
                {slide.rightScript}
              </p>
            </div>
          </div>

          {/* Bottom-left Carousel Dots */}
          <div className="absolute bottom-4 left-5 sm:left-10 flex items-center gap-2 z-10">
            {heroSlides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setHeroIdx(i)}
                aria-label={`Hero slide ${i + 1}`}
                className={`w-2.5 h-2.5 rounded-full border border-white transition-all cursor-pointer ${
                  heroIdx === i ? 'bg-white scale-110' : 'bg-transparent hover:bg-white/40'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 2. FIVE HORIZONTAL COLLECTION CARDS */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-6 pb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {collectionCards.map((card) => {
            const liked = card.heartSlug ? isWishlisted(card.heartSlug) : false;
            return (
              <div
                key={card.path}
                onClick={() => navigate(card.path)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') navigate(card.path);
                }}
                className={`group relative h-[156px] rounded-2xl overflow-hidden ${card.bgClass} cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 shadow-[0_1px_3px_rgba(0,0,0,0.06)]`}
              >
                <img
                  src={card.image}
                  alt={card.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="absolute right-0 top-0 h-full w-[62%] object-cover object-top transition-transform duration-300 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      card.path === '/collections/women'
                        ? 'linear-gradient(90deg, #F8CBD5 36%, rgba(248,203,213,0.72) 55%, rgba(248,203,213,0) 82%)'
                        : card.path === '/collections/accessories'
                        ? 'linear-gradient(90deg, #F6ECDF 36%, rgba(246,236,223,0.75) 56%, rgba(246,236,223,0) 84%)'
                        : 'linear-gradient(90deg, #ECEAE7 36%, rgba(236,234,231,0.72) 56%, rgba(236,234,231,0) 84%)',
                  }}
                />

                {card.heartSlug && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(card.heartSlug!);
                    }}
                    aria-label={card.title}
                    className="absolute top-3 right-3 z-10 w-7 h-7 rounded-full bg-white/80 hover:bg-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        liked ? 'fill-[#E11D48] text-[#E11D48]' : 'text-neutral-700'
                      }`}
                    />
                  </button>
                )}

                <div className="relative z-10 h-full p-4 flex flex-col justify-center max-w-[60%]">
                  <h2 className="text-[17px] font-bold text-neutral-950 leading-[1.2]">
                    {card.title}
                  </h2>
                  <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-neutral-800 group-hover:gap-1.5 transition-all">
                    {card.cta} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}

          {/* Card 5: Create Your Own */}
          <div
            onClick={() => navigate('/create-your-own')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') navigate('/create-your-own');
            }}
            className="group relative h-[156px] rounded-2xl overflow-hidden bg-[#F9CED6] cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
          >
            <svg
              viewBox="0 0 140 140"
              className="absolute -right-2 top-2 w-32 h-32 text-neutral-950 transition-transform duration-300 group-hover:scale-105"
              fill="none"
              aria-hidden="true"
            >
              {/* T-Shirt Body */}
              <path
                d="M46 22 L22 32 L6 62 L24 72 L34 54 L34 124 L106 124 L106 54 L116 72 L134 62 L118 32 L94 22 C86 33 54 33 46 22 Z"
                fill="#FFFFFF"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Ribbed Collar Arc */}
              <path
                d="M46 22 C56 32 84 32 94 22"
                stroke="currentColor"
                strokeWidth="2.2"
              />
              <path
                d="M49 26 C57 35 83 35 91 26"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              {/* Sleeve Hem Lines */}
              <line x1="8" y1="59" x2="22" y2="69" stroke="currentColor" strokeWidth="1.6" />
              <line x1="132" y1="59" x2="118" y2="69" stroke="currentColor" strokeWidth="1.6" />
              {/* Bottom Hem */}
              <line x1="34" y1="116" x2="106" y2="116" stroke="currentColor" strokeWidth="1.6" />
              {/* 3 Cartoon Dynamic Sketch Rays */}
              <path d="M16 16 L22 22 M26 12 L28 19 M36 10 L34 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>

            <div className="relative z-10 h-full p-4 flex flex-col justify-center max-w-[62%]">
              <h2 className="text-[17px] font-bold text-neutral-950 leading-[1.2]">
                {t('createYourOwn')}
              </h2>
              <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-neutral-900 group-hover:gap-1.5 transition-all">
                {t('startCustomizing')} <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. BENEFITS BAR */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 border-b border-neutral-100">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
          {benefits.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="flex items-center justify-start lg:justify-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-neutral-950">
                  <Icon className="w-6 h-6 stroke-[1.6]" />
                </div>
                <div>
                  <p className="text-[13px] font-bold text-neutral-950 leading-tight">{b.title}</p>
                  <p className="text-[11px] text-neutral-500 mt-0.5">{b.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. OUR BESTSELLERS */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <div className="lg:w-[220px] shrink-0 lg:pt-8">
            <h2 className="text-2xl sm:text-[26px] font-extrabold text-neutral-950 tracking-tight leading-tight">
              {t('ourBestsellers')}
            </h2>
            <p className="mt-1.5 text-xs text-neutral-500">{t('bestsellersSub')}</p>
            <button
              type="button"
              onClick={() => navigate('/collections/men')}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{t('viewAllProducts')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 w-full overflow-x-auto no-scrollbar pb-2">
            <div className="flex gap-4">
              {bestsellers.map((product) => (
                <ProductCard key={product.id} product={product} compact />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4B. EXPANDED WOMEN'S COLLECTION SHOWCASE */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 border-t border-neutral-100">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-[26px] font-extrabold text-neutral-950 tracking-tight leading-tight">
              {t('womensCollection')}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-neutral-500 max-w-2xl">
              {t('collectionWomenSub')}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate(
                activeWomensCat === 'all'
                  ? '/collections/women'
                  : `/collections/women/${activeWomensCat}`
              )
            }
            className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>{t('viewAllProducts')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 8-Category Segmented Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-2">
          <button
            type="button"
            onClick={() => setActiveWomensCat('all')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeWomensCat === 'all'
                ? 'bg-neutral-950 text-white'
                : 'bg-[#F4F4F6] text-neutral-800 hover:bg-neutral-200'
            }`}
          >
            {t('showAll')} ({womensProducts.length})
          </button>
          {womensCategories.map((cat) => {
            const active = activeWomensCat === cat.slug;
            const catTitle = translateCategoryTitle(language, cat.slug, cat.title);
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setActiveWomensCat(cat.slug)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-neutral-950 text-white'
                    : 'bg-[#F4F4F6] text-neutral-800 hover:bg-neutral-200'
                }`}
              >
                {catTitle}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {displayedWomensProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. PROMOTIONAL GROUP TRIP BANNER */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pb-6">
        <div className="relative rounded-2xl overflow-hidden bg-neutral-100 h-[280px] sm:h-[310px]">
          <img
            src="/src/assets/images/promo_europe_school_trip_1795865132048.jpg"
            alt="Students wearing matching Urban Wuaze hoodies overlooking a European city"
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.78) 32%, rgba(255,255,255,0.08) 58%, rgba(0,0,0,0) 100%)',
            }}
          />

          <div className="relative z-10 h-full px-6 sm:px-12 flex flex-col justify-center max-w-md">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 leading-[1.15] text-balance">
              {t('promoTitle1')}
              <br />
              {t('promoTitle2')}{' '}
              <span className="font-script font-bold text-3xl sm:text-4xl inline-block">
                {t('promoTitle3')}
              </span>
            </h2>
            <p className="mt-2.5 text-xs sm:text-sm text-neutral-700 font-medium">
              {t('promoSub')}
            </p>
            <div className="mt-5">
              <button
                type="button"
                onClick={() => navigate('/collections/group-trips')}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>{t('getCustomQuote')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
