import React from 'react';
import { Mail, MessageSquare, Search } from 'lucide-react';
import { useApp } from '../contexts/AppContext.tsx';

export const Footer: React.FC = () => {
  const {
    navigate,
    openEmailModal,
    setIsChatOpen,
    setIsTrackModalOpen,
    setIsRequestDrawerOpen,
    t,
  } = useApp();

  return (
    <footer className="bg-neutral-950 text-white pt-14 pb-10 mt-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-neutral-800">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-white text-neutral-950">
                <svg viewBox="0 0 36 24" className="w-6 h-4" fill="none" aria-hidden="true">
                  <path
                    d="M5 4.5 L2.5 14.5 C1.7 17.8 4 20 7.2 20 C10.4 20 12.6 17.8 13.5 14.5 L16 4.5 M13.5 14.5 L12.3 19.8 L19.2 5 L20.4 19.8 L27.3 5 L28.5 19.8 L34.5 4.5"
                    stroke="currentColor"
                    strokeWidth="3.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-lg font-bold tracking-tight">Urban Wuaze</span>
            </div>
            <p className="text-sm text-neutral-400 leading-relaxed max-w-xs">
              {t('footerBrandDesc')}
            </p>
            <p className="font-script text-2xl text-[#F7C4CE]">{t('heroRightScript')}</p>
          </div>

          {/* Collections */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-4">
              {t('collectionsHeading')}
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/collections/men')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t('mensCollection')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/collections/women')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t('womensCollection')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/collections/group-trips')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t('groupTripEssentials')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/collections/accessories')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t('accessories')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/create-your-own')}
                  className="hover:text-[#F7C4CE] transition-colors cursor-pointer"
                >
                  {t('createYourOwn')}
                </button>
              </li>
            </ul>
          </div>

          {/* Catalog Tools */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-4">
              {t('requestSupportHeading')}
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              <li>
                <button
                  type="button"
                  onClick={() => setIsRequestDrawerOpen(true)}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t('myRequestList')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setIsTrackModalOpen(true)}
                  className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" />
                  {t('trackRequestStatus')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t('aboutKicker')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t('staffAdminDashboard')}
                </button>
              </li>
            </ul>
          </div>

          {/* Direct Contact (Website Chatbox & Email Only) */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              {t('studioSupportHeading')}
            </h3>
            <p className="text-sm text-neutral-400">{t('studioSupportDesc')}</p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setIsChatOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#F7C4CE] text-neutral-950 text-xs font-bold hover:bg-[#f2b2bf] transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                {t('openWebsiteChatbox')}
              </button>
              <button
                type="button"
                onClick={() => openEmailModal('General Studio Inquiry')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-neutral-700 text-white text-xs font-semibold hover:bg-neutral-900 transition-colors cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                {t('sendEmailBtn')}
              </button>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>
            © {new Date().getFullYear()} {t('allRightsReserved')}
          </p>
          <p>{t('footerCatalogNote')}</p>
        </div>
      </div>
    </footer>
  );
};
