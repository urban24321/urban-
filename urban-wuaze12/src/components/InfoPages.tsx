import React, { useState } from 'react';
import { Award, CheckCircle2, HeartHandshake, Mail, MessageSquare, ShieldCheck, Sparkles } from 'lucide-react';
import { useApp } from '../contexts/AppContext.tsx';

export const AboutPage: React.FC = () => {
  const { navigate, t } = useApp();

  const values = [
    {
      icon: Award,
      title: t('valQualityTitle'),
      description: t('valQualityDesc'),
    },
    {
      icon: Sparkles,
      title: t('valCreativityTitle'),
      description: t('valCreativityDesc'),
    },
    {
      icon: ShieldCheck,
      title: t('valHonestyTitle'),
      description: t('valHonestyDesc'),
    },
    {
      icon: HeartHandshake,
      title: t('valCareTitle'),
      description: t('valCareDesc'),
    },
  ];

  return (
    <div className="bg-white min-h-screen">
      {/* Hero */}
      <section className="relative h-[340px] sm:h-[400px] overflow-hidden bg-neutral-900">
        <img
          src="/src/assets/images/hero_urban_wuaze_uw_cap_tote_1795866636386.jpg"
          alt="About Urban Wuaze"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(12,12,14,0.88) 0%, rgba(12,12,14,0.58) 55%, rgba(12,12,14,0.22) 100%)',
          }}
        />
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 h-full flex flex-col justify-center text-white">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#F7C4CE]">
            {t('aboutKicker')}
          </p>
          <h1 className="mt-2.5 text-3xl sm:text-5xl font-extrabold tracking-tight max-w-2xl leading-[1.08] text-balance">
            {t('aboutHeading1')}{' '}
            <span className="font-script text-[#F7C4CE] text-4xl sm:text-6xl font-bold">
              {t('aboutHeadingScript')}
            </span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-white/90 max-w-xl leading-relaxed">
            {t('aboutIntro1')}
          </p>
          <p className="mt-2 text-sm text-white/80 max-w-xl leading-relaxed">
            {t('aboutIntro2')}
          </p>
        </div>
      </section>

      {/* Our Story & Our Vision */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 rounded-2xl border border-neutral-200 bg-[#FAFAFA] space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500">
            {t('heritageKicker')}
          </p>
          <h2 className="text-2xl font-extrabold text-neutral-950">{t('ourStoryTitle')}</h2>
          <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">{t('ourStoryP1')}</p>
          <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">{t('ourStoryP2')}</p>
        </div>

        <div className="p-8 rounded-2xl border border-neutral-200 bg-[#FDE8ED]/55 space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-600">
            {t('directionKicker')}
          </p>
          <h2 className="text-2xl font-extrabold text-neutral-950">{t('ourVisionTitle')}</h2>
          <p className="text-sm sm:text-base text-neutral-800 leading-relaxed">
            {t('ourVisionP1')}
          </p>
        </div>
      </section>

      {/* What We Stand For */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pb-14">
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-950">
            {t('whatWeStandFor')}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((val) => {
            const Icon = val.icon;
            return (
              <div
                key={val.title}
                className="p-6 rounded-2xl border border-neutral-200 bg-white space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-neutral-950 text-[#F7C4CE] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-neutral-950">{val.title}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{val.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Our Promise */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pb-16">
        <div className="rounded-2xl bg-neutral-950 text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F7C4CE]">
              {t('ourPromiseTitle')}
            </p>
            <p className="text-base sm:text-lg text-neutral-200 leading-relaxed">
              {t('ourPromiseDesc')}
            </p>
            <p className="text-lg sm:text-xl font-extrabold text-white pt-1">
              URBAN WUAZE —{' '}
              <span className="font-script text-2xl sm:text-3xl text-[#F7C4CE]">
                {t('ourPromiseMotto')}
              </span>
            </p>
            <p className="text-xs text-neutral-400">{t('thankYouJourney')}</p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/create-your-own')}
              className="px-6 py-3 rounded-full bg-[#F7C4CE] hover:bg-[#f2b2bf] text-neutral-950 text-xs font-bold transition-colors cursor-pointer"
            >
              {t('createYourOwn')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/collections/group-trips')}
              className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold transition-colors cursor-pointer"
            >
              {t('groupTripEssentials')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { setIsChatOpen, showToast, t } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [subject, setSubject] = useState('Catalog & Custom Order Inquiry');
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
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setSent(true);
    } catch (err: any) {
      showToast(err.message || 'Could not send inquiry');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-white min-h-screen py-12">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-500">
              {t('contactKicker')}
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-neutral-950">
              {t('contactHeading')}
            </h1>
            <p className="mt-3 text-sm text-neutral-600 leading-relaxed">{t('contactDesc')}</p>
          </div>

          <div className="space-y-4">
            <div className="p-5 rounded-2xl border border-neutral-200 bg-[#FAFAFA] flex items-start gap-4">
              <MessageSquare className="w-6 h-6 text-neutral-950 shrink-0 mt-0.5" />
              <div className="space-y-2">
                <h2 className="text-sm font-bold text-neutral-950">{t('liveChatTitle')}</h2>
                <p className="text-xs text-neutral-600">{t('liveChatDesc')}</p>
                <button
                  type="button"
                  onClick={() => setIsChatOpen(true)}
                  className="px-4 py-2 rounded-full bg-neutral-950 text-white text-xs font-bold cursor-pointer"
                >
                  {t('openLiveChatbox')}
                </button>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-neutral-200 bg-[#FAFAFA] flex items-start gap-4">
              <Mail className="w-6 h-6 text-neutral-950 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-neutral-950">{t('emailDeskTitle')}</h2>
                <p className="text-xs text-neutral-600 mt-1">{t('emailDeskDesc')}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#FAFAFA] rounded-2xl border border-neutral-200 p-6 sm:p-8">
          {sent ? (
            <div className="py-12 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h2 className="text-xl font-extrabold text-neutral-950">
                {t('emailSubmittedTitle')}
              </h2>
              <p className="text-sm text-neutral-600 max-w-md mx-auto">
                {t('emailSubmittedDescPrefix')} <strong>{email}</strong>{' '}
                {t('emailSubmittedDescSuffix')}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setMessage('');
                }}
                className="px-6 py-2.5 rounded-full bg-neutral-950 text-white text-xs font-bold cursor-pointer"
              >
                {t('sendAnotherInquiry')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-lg font-extrabold text-neutral-950">{t('sendEmailHeading')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    {t('fullNameRequired')}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm focus:outline-none focus:border-neutral-950"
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm focus:outline-none focus:border-neutral-950"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  {t('schoolOrOrg')}
                </label>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  {t('subjectLabel')}
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  {t('messageRequired')}
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="w-full py-3.5 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-bold cursor-pointer"
              >
                {sending ? t('sendingLabel') : t('submitEmailInquiry')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
