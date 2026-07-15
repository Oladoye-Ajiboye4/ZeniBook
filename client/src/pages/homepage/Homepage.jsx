import { Link } from 'react-router';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Sparkles, WalletCards, ShieldCheck, BrainCircuit, Mic, Camera, BookOpen, ChartLine, Languages, Menu } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

const LANGUAGE_STORAGE_KEY = 'zenibook.homepage.language';
const LANGUAGES = ['en', 'yo', 'pcm'];

const copyByLanguage = {
  en: {
    navFeatures: 'Features',
    navHow: 'How It Works',
    navPricing: 'Pricing',
    navLang: 'Language',
    heroBadge: 'ZeniBook / The AI Ledger',
    heroTitle: 'Trading Simplified. Focus Restored.',
    heroSubtitle: 'A precision ledger app for local traders to log sales, expenses, and market notes without stress.',
    heroDetails: 'Built for Ogbomoso market flow: voice notes, receipt snaps, and clean summaries that help you decide faster.',
    primaryCta: 'Get Started',
    secondaryCta: "I'm New Here",
    joinedCopy: 'Join 10k+ active traders and market owners',
    statOneLabel: 'Active Traders',
    statTwoLabel: 'Transactions Logged',
    statThreeLabel: 'Uptime Precision',
    featureHeading: 'Precision Tools for Fast Market Days',
    featureSubheading: 'Keep your records clear, even during rush hours and price swings.',
    features: [
      { title: 'Voice Entry', copy: 'Speak naturally. ZeniBook structures the record in seconds.' },
      { title: 'Scan Receipts', copy: 'Snap receipts and convert them to clean expense entries.' },
      { title: 'Live Ledger', copy: 'Track Owó Wọlé and Owó Jáde in one simple timeline.' },
      { title: 'Market Pulse', copy: 'See trends and weekly summaries in plain language.' },
    ],
    workflowHeading: 'Seamless Workflow',
    workflow: [
      { title: 'Connect', copy: 'Set up your profile and preferred logging style.' },
      { title: 'Record', copy: 'Add entries by text, voice, or receipt image.' },
      { title: 'Review', copy: 'Verify daily balances and weekly performance quickly.' },
    ],
    ctaHeading: 'Ready to run your market books with confidence?',
    ctaCopy: 'Stop juggling notebooks and scattered notes. Start logging with clarity.',
    ctaAction: 'Create Free Account',
    footerTitle: 'ZeniBook',
    footerCopy: 'Built for practical precision in real market conditions.',
  },
  yo: {
    navFeatures: 'Awon Anfani',
    navHow: 'Bi O Se N Sise',
    navPricing: 'Iye',
    navLang: 'Ede',
    heroBadge: 'ZeniBook / AI Aposile Owo',
    heroTitle: 'Ise Oja Rorun. Inu Re Balẹ.',
    heroSubtitle: 'Apo iwe iroyin to peye fun awon oniṣowo lati ko tita, inawo, ati alaye oja lai ni wahala.',
    heroDetails: 'A ko o fun isise oja Ogbomoso: ohun, foto risiti, ati akojopo to ye kedere.',
    primaryCta: 'Bere Bayii',
    secondaryCta: 'Mo Je Titun Nibi',
    joinedCopy: 'Darapo mo awon oniṣowo 10k+ to n lo o lojoojumo',
    statOneLabel: 'Awon Oniṣowo To N Lo',
    statTwoLabel: 'Akojopo Ti A Ti Ko',
    statThreeLabel: 'Didara Ise Eto',
    featureHeading: 'Ohun Elo To Munadoko Fun Ojo Oja',
    featureSubheading: 'Je ki akosile re wa ni imole paapaa nigba ija owo ati rush hour.',
    features: [
      { title: 'Iforuko Ohun', copy: 'So oro re lasan. ZeniBook yoo se atunto re ni kiakia.' },
      { title: 'Yiya Risiti', copy: 'Ya risiti ki o yipada si akosile inawo to mo.' },
      { title: 'Iwe Owo Laye', copy: 'Tele owo wole ati owo jade ninu ila akoko kan.' },
      { title: 'Ipo Oja', copy: 'Wo iroyin osu ati ose ni ede to rorun lati ye.' },
    ],
    workflowHeading: 'Ise Laisi Idaduro',
    workflow: [
      { title: 'So Po', copy: 'Se eto akanti re ati ona iforuko to feran.' },
      { title: 'Ko Silẹ', copy: 'Fi iforuko kun nipa kikọ, ohun, tabi aworan risiti.' },
      { title: 'Ṣayẹwo', copy: 'Ri iwontunwonsi ojo ati esi ose ni kiakia.' },
    ],
    ctaHeading: 'Ṣe o setan lati dari iwe owo oja re dara?',
    ctaCopy: 'Fi iwe ati awon note ti ko pe sile. Bere iforuko to ye kedere bayii.',
    ctaAction: 'Da Akanti Ofe Sile',
    footerTitle: 'ZeniBook',
    footerCopy: 'A ko o fun deede ninu ipo oja gidi.',
  },
  pcm: {
    navFeatures: 'Features',
    navHow: 'How E Dey Work',
    navPricing: 'Price',
    navLang: 'Language',
    heroBadge: 'ZeniBook / The AI Ledger',
    heroTitle: 'Trading Don Soft. Focus Don Return.',
    heroSubtitle: 'Correct ledger app wey help market people track sales, expenses, and gist without stress.',
    heroDetails: 'Na for Ogbomoso market style: voice note, receipt snap, and clean summary wey clear well-well.',
    primaryCta: 'Start Now',
    secondaryCta: 'I Be New Here',
    joinedCopy: 'Join 10k+ traders and market owners wey don dey use am',
    statOneLabel: 'Active Traders',
    statTwoLabel: 'Transactions Logged',
    statThreeLabel: 'System Uptime',
    featureHeading: 'Sharp Tools for Busy Market Day',
    featureSubheading: 'Make your records stay clean even when market hot.',
    features: [
      { title: 'Voice Entry', copy: 'Just talk am. ZeniBook go arrange am sharp-sharp.' },
      { title: 'Scan Receipts', copy: 'Snap receipt and turn am to clean expense entry.' },
      { title: 'Live Ledger', copy: 'Track money in and money out for one place.' },
      { title: 'Market Pulse', copy: 'See trend and weekly gist for plain language.' },
    ],
    workflowHeading: 'Smooth Workflow',
    workflow: [
      { title: 'Connect', copy: 'Set your profile and choose how you wan log.' },
      { title: 'Record', copy: 'Add entry with text, voice, or receipt photo.' },
      { title: 'Check', copy: 'Confirm daily balance and weekly progress quick.' },
    ],
    ctaHeading: 'You don ready make your market books dey clear?',
    ctaCopy: 'No more scattered paper and random note. Start with better structure.',
    ctaAction: 'Create Free Account',
    footerTitle: 'ZeniBook',
    footerCopy: 'Built for real market accuracy and speed.',
  },
};

const languageLabel = {
  en: 'English',
  yo: 'Yoruba',
  pcm: 'Pidgin',
};

const Homepage = () => {
  const heroRef = useRef(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [language, setLanguage] = useState(() => {
    const storedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (storedLanguage && LANGUAGES.includes(storedLanguage)) {
      return storedLanguage;
    }

    return 'en';
  });

  useEffect(() => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }, [language]);

  const text = useMemo(() => copyByLanguage[language] || copyByLanguage.en, [language]);

  useGSAP(() => {
    const context = gsap.context(() => {
      gsap.from('[data-hero-fade]', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out',
      });

      gsap.from('[data-feature-card]', {
        y: 20,
        opacity: 0,
        duration: 0.8,
        stagger: 0.07,
        delay: 0.25,
        ease: 'power2.out',
      });
    }, heroRef);

    return () => context.revert();
  }, [language]);

  const tap = (event) => {
    gsap.fromTo(event.currentTarget, { scale: 1 }, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.out' });
  };

  const rotateLanguage = () => {
    const currentIndex = LANGUAGES.indexOf(language);
    const nextIndex = (currentIndex + 1) % LANGUAGES.length;
    setLanguage(LANGUAGES[nextIndex]);
  };

  const featureIcons = [Mic, Camera, BookOpen, ChartLine];

  return (
    <main ref={heroRef} className="min-h-screen overflow-x-hidden bg-[#f8fafc] text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-xl font-black text-indigo-600 shrink-0">
            <WalletCards className="h-6 w-6 shrink-0" />
            <span>ZeniBook</span>
          </div>

          <nav className="hidden items-center gap-6 lg:flex">
            <button type="button" className="text-lg font-medium text-slate-600 cursor-pointer hover:text-indigo-600 transition">{text.navFeatures}</button>
            <button type="button" className="text-lg font-medium text-slate-600 cursor-pointer hover:text-indigo-600 transition">{text.navHow}</button>
            <button type="button" className="text-lg font-medium text-slate-600 cursor-pointer hover:text-indigo-600 transition">{text.navPricing}</button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={rotateLanguage}
              className="inline-flex min-h-12 sm:min-h-14 items-center gap-1 sm:gap-2 rounded-xl sm:rounded-2xl border border-slate-200 bg-slate-50 px-3 sm:px-4 text-sm sm:text-base font-semibold text-slate-700 transition active:scale-95 cursor-pointer"
            >
              <Languages className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-500 shrink-0" />
              <span className="hidden sm:inline">{text.navLang}: {languageLabel[language]}</span>
              <span className="sm:hidden">{language.toUpperCase()}</span>
            </button>
            <Link to="/signin" onClick={tap} className="inline-flex min-h-12 sm:min-h-14 items-center justify-center rounded-xl sm:rounded-2xl bg-indigo-500 px-4 sm:px-5 text-sm sm:text-lg font-semibold text-white transition active:scale-95 shrink-0">
              {text.primaryCta}
            </Link>
            <button 
              type="button" 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex min-h-12 sm:min-h-14 items-center justify-center rounded-xl sm:rounded-2xl border border-slate-200 bg-white px-3 lg:hidden active:scale-95 transition cursor-pointer"
            >
              <Menu className="h-5 w-5 text-slate-700" />
            </button>
          </div>
        </div>
      </header>

      {isMenuOpen && (
        <div className="border-b border-slate-200 bg-white px-4 py-4 space-y-4 lg:hidden animate-fade-in shadow-md">
          <nav className="flex flex-col gap-3">
            <button type="button" className="text-left text-lg font-semibold text-slate-700 py-2 border-b border-slate-50 cursor-pointer">{text.navFeatures}</button>
            <button type="button" className="text-left text-lg font-semibold text-slate-700 py-2 border-b border-slate-50 cursor-pointer">{text.navHow}</button>
            <button type="button" className="text-left text-lg font-semibold text-slate-700 py-2 border-b border-slate-50 cursor-pointer">{text.navPricing}</button>
          </nav>
          <div className="flex flex-col gap-3 pt-2">
            <button
              type="button"
              onClick={() => { rotateLanguage(); }}
              className="inline-flex min-h-14 items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 text-lg font-semibold text-slate-700 transition active:scale-95 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Languages className="h-5 w-5 text-indigo-500" />
                <span>{text.navLang}</span>
              </span>
              <span>{languageLabel[language]}</span>
            </button>
            <Link to="/signin" onClick={() => { setIsMenuOpen(false); }} className="inline-flex min-h-14 items-center justify-center rounded-2xl bg-indigo-500 px-5 text-lg font-semibold text-white transition active:scale-95">
              {text.primaryCta}
            </Link>
          </div>
        </div>
      )}

      <section className="px-4 pb-14 pt-10 sm:px-6 lg:px-8">
        <div className="mx-auto grid w-full max-w-7xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="relative overflow-hidden rounded-4xl border border-slate-200 bg-[linear-gradient(150deg,#0f172a_0%,#1e293b_40%,#6366f1_100%)] p-6 text-white shadow-[0_28px_80px_-32px_rgba(15,23,42,0.55)] sm:p-8 lg:p-10">
            <div className="absolute -left-10 top-10 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute bottom-0 right-0 h-56 w-56 rounded-full bg-teal-400/20 blur-3xl" />

            <div className="relative z-10 space-y-6">
              <div data-hero-fade className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-teal-300">
                <Sparkles className="h-7 w-7" />
              </div>

              <div data-hero-fade className="max-w-3xl space-y-4">
                <p className="text-lg font-semibold uppercase tracking-[0.3em] text-white/70">{text.heroBadge}</p>
                <h1 className="text-4xl sm:text-5xl font-black leading-[1.02] lg:text-7xl">{text.heroTitle}</h1>
                <p className="max-w-2xl text-2xl leading-relaxed text-white/85">{text.heroSubtitle}</p>
                <p className="max-w-2xl text-lg leading-relaxed text-white/72">{text.heroDetails}</p>
              </div>

              <div data-hero-fade className="grid gap-3 sm:grid-cols-3">
                {[
                  { icon: WalletCards, title: 'Owó Wọlé', copy: 'Money in tracking with clean categories.' },
                  { icon: ShieldCheck, title: 'Safe & Simple', copy: 'Strong auth and easy one-hand navigation.' },
                  { icon: BrainCircuit, title: 'Gemma 4 Ready', copy: 'Voice, photo, and text parsing in one flow.' },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.title} className="rounded-3xl border border-white/10 bg-white/8 p-4 backdrop-blur-sm">
                      <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-teal-300">
                        <Icon className="h-5 w-5" />
                      </div>
                      <p className="mt-3 text-lg font-semibold text-white">{item.title}</p>
                      <p className="mt-1 text-lg text-white/72">{item.copy}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="space-y-5 rounded-4xl border border-slate-200 bg-white p-5 shadow-[0_24px_80px_-36px_rgba(15,23,42,0.35)] sm:p-6 lg:p-8">
            <div className="space-y-3">
              <p className="text-lg font-semibold uppercase tracking-[0.22em] text-slate-500">Today</p>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">What do you want to do?</h2>
              <p className="text-lg leading-relaxed text-slate-600">Choose your next action. Every control is built with large tap areas for comfort.</p>
            </div>

            <div className="grid gap-4">
              <Link
                to="/signin"
                onClick={tap}
                className="inline-flex min-h-16 items-center justify-between rounded-[1.75rem] bg-indigo-500 px-5 text-2xl font-bold text-white shadow-[0_18px_36px_-24px_rgba(99,102,241,0.85)] transition active:scale-95"
              >
                <span>{text.primaryCta}</span>
                <ArrowRight className="h-6 w-6" />
              </Link>

              <Link
                to="/signup"
                onClick={tap}
                className="inline-flex min-h-16 items-center justify-between rounded-[1.75rem] border-2 border-teal-400 bg-teal-50 px-5 text-2xl font-bold text-slate-900 transition active:scale-95"
              >
                <span>{text.secondaryCta}</span>
                <ArrowRight className="h-6 w-6 text-teal-600" />
              </Link>
            </div>

            <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
              <p className="text-lg font-semibold text-slate-500">Community</p>
              <p className="mt-2 text-2xl font-black text-slate-900">{text.joinedCopy}</p>
            </div>
          </section>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white/70 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto grid w-full max-w-7xl gap-5 text-center md:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-5">
            <p className="text-4xl font-black text-indigo-600">10k+</p>
            <p className="mt-2 text-lg text-slate-600">{text.statOneLabel}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5">
            <p className="text-4xl font-black text-teal-500">$50M+</p>
            <p className="mt-2 text-lg text-slate-600">{text.statTwoLabel}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5">
            <p className="text-4xl font-black text-indigo-600">99.9%</p>
            <p className="mt-2 text-lg text-slate-600">{text.statThreeLabel}</p>
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <div className="mb-8 text-center">
            <h3 className="text-3xl sm:text-4xl font-black text-slate-900">{text.featureHeading}</h3>
            <p className="mx-auto mt-3 max-w-3xl text-lg text-slate-600">{text.featureSubheading}</p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {text.features.map((feature, index) => {
              const Icon = featureIcons[index];

              return (
                <article key={feature.title} data-feature-card className="rounded-4xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-30px_rgba(15,23,42,0.25)]">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-7 w-7" />
                  </span>
                  <h4 className="mt-4 text-2xl font-black text-slate-900">{feature.title}</h4>
                  <p className="mt-2 text-lg leading-relaxed text-slate-600">{feature.copy}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50 px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <h3 className="text-center text-3xl sm:text-4xl font-black text-slate-900">{text.workflowHeading}</h3>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {text.workflow.map((step, index) => (
              <article key={step.title} className="rounded-4xl border border-slate-200 bg-white p-6 text-center">
                <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-xl font-black text-indigo-600">
                  {index + 1}
                </span>
                <h4 className="mt-4 text-2xl font-black text-slate-900">{step.title}</h4>
                <p className="mt-2 text-lg leading-relaxed text-slate-600">{step.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl rounded-4xl border border-slate-200 bg-white p-8 text-center shadow-[0_24px_80px_-40px_rgba(15,23,42,0.3)]">
          <h3 className="text-3xl sm:text-4xl font-black text-slate-900">{text.ctaHeading}</h3>
          <p className="mx-auto mt-3 max-w-2xl text-lg text-slate-600">{text.ctaCopy}</p>
          <Link to="/signup" onClick={tap} className="mx-auto mt-6 inline-flex min-h-14 items-center justify-center rounded-2xl bg-indigo-500 px-6 text-lg font-semibold text-white transition active:scale-95">
            {text.ctaAction}
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto grid w-full max-w-7xl gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="text-2xl font-black text-slate-900">{text.footerTitle}</p>
            <p className="mt-1 text-lg text-slate-600">{text.footerCopy}</p>
          </div>
          <div className="flex flex-wrap gap-4 text-base font-medium text-slate-500">
            <button type="button">Privacy Policy</button>
            <button type="button">Terms</button>
            <button type="button">Support</button>
            <button type="button">Community</button>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default Homepage;