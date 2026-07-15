import { Link } from 'react-router';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Sparkles, WalletCards, ShieldCheck, BrainCircuit, Mic, Camera, BookOpen, ChartLine, Languages, Menu } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

gsap.registerPlugin(ScrollTrigger);

const LANGUAGE_STORAGE_KEY = 'zenibook.homepage.language';
const LANGUAGES = ['en', 'yo', 'pcm'];

const copyByLanguage = {
  en: {
    navFeatures: 'Features',
    navHow: 'How It Works',
    navPricing: 'Community',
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
    todaySectionHeading: 'Today',
    todaySectionTitle: 'What do you want to do?',
    todaySectionCopy: 'Choose your next action. Every control is built with large tap areas for comfort.',
    communityHeading: 'Community',
    footerPrivacy: 'Privacy Policy',
    footerTerms: 'Terms',
    footerSupport: 'Support',
    footerCommunity: 'Community',
    card1Title: 'Money In',
    card1Copy: 'Money in tracking with clean categories.',
    card2Title: 'Safe & Simple',
    card2Copy: 'Strong auth and easy one-hand navigation.',
    card3Title: 'Gemma 4 Ready',
    card3Copy: 'Voice, photo, and text parsing in one flow.',
  },
  yo: {
    navFeatures: 'Awon Anfani',
    navHow: 'Bi O Se N Sise',
    navPricing: 'Awon Eniyan',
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
    todaySectionHeading: 'Loni',
    todaySectionTitle: 'Ki ni o fe se?',
    todaySectionCopy: 'Yan igbese re to kan. A se gbogbo re ki o le rorun lati lo.',
    communityHeading: 'Awon Eniyan',
    footerPrivacy: 'Ilana Asiri',
    footerTerms: 'Awon Ofin',
    footerSupport: 'Iranlowo',
    footerCommunity: 'Awon Eniyan',
    card1Title: 'Owo Wole',
    card1Copy: 'A n tele owo wole pelu awon isori to mo.',
    card2Title: 'Abo ati Irorun',
    card2Copy: 'Abo to peye ati irorun lati lo pelu owo kan.',
    card3Title: 'Gemma 4 Ti Setan',
    card3Copy: 'Ohun, aworan ati oro gbigba ninu igbese kan.',
  },
  pcm: {
    navFeatures: 'Features',
    navHow: 'How E Dey Work',
    navPricing: 'Community',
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
    todaySectionHeading: 'Today',
    todaySectionTitle: 'Wetin you wan do?',
    todaySectionCopy: 'Choose your next action. Every control dey easy to touch.',
    communityHeading: 'Community',
    footerPrivacy: 'Privacy Policy',
    footerTerms: 'Terms',
    footerSupport: 'Support',
    footerCommunity: 'Community',
    card1Title: 'Money In',
    card1Copy: 'Track money wey dey enter with clear categories.',
    card2Title: 'Safe & Simple',
    card2Copy: 'Strong security and e dey easy to navigate.',
    card3Title: 'Gemma 4 Ready',
    card3Copy: 'Understand voice, photo, and text all at once.',
  },
};

const languageLabel = {
  en: 'English',
  yo: 'Yorùbá',
  pcm: 'Pidgin',
};

const Homepage = () => {
  const heroRef = useRef(null);
  const containerRef = useRef(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('');
  const [language, setLanguage] = useState(() => {
    const storedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return (storedLanguage && LANGUAGES.includes(storedLanguage)) ? storedLanguage : 'en';
  });

  useEffect(() => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }, [language]);

  const text = useMemo(() => copyByLanguage[language] || copyByLanguage.en, [language]);

  useGSAP(() => {
    // Hero entrance animation
    gsap.fromTo('[data-hero-fade]', 
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, stagger: 0.1, ease: 'power3.out' }
    );

    gsap.fromTo('[data-hero-card]', 
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, stagger: 0.1, delay: 0.4, ease: 'power2.out' }
    );

    // Scroll trigger for stats
    gsap.fromTo('[data-stat-card]', 
      { y: 40, opacity: 0 },
      {
        scrollTrigger: {
          trigger: '[data-stats-section]',
          start: 'top 90%',
        },
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power2.out',
      }
    );

    // Scroll trigger for features
    gsap.fromTo('[data-feature-card]', 
      { y: 30, opacity: 0 },
      {
        scrollTrigger: {
          trigger: '[data-features-section]',
          start: 'top 90%',
        },
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power2.out',
      }
    );

    // Scroll trigger for workflow
    gsap.fromTo('[data-workflow-card]', 
      { scale: 0.9, opacity: 0 },
      {
        scrollTrigger: {
          trigger: '[data-workflow-section]',
          start: 'top 90%',
        },
        scale: 1,
        opacity: 1,
        duration: 0.8,
        stagger: 0.1,
        ease: 'back.out(1.5)',
      }
    );

    // Scroll trigger for CTA
    gsap.fromTo('[data-cta-section] > div', 
      { y: 30, opacity: 0 },
      {
        scrollTrigger: {
          trigger: '[data-cta-section]',
          start: 'top 90%',
        },
        y: 0,
        opacity: 1,
        duration: 1,
        ease: 'power3.out',
      }
    );

  }, { scope: containerRef, dependencies: [language] });

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { threshold: 0.5 }
    );
    const sections = document.querySelectorAll('section[id]');
    sections.forEach((section) => observer.observe(section));
    return () => sections.forEach((section) => observer.unobserve(section));
  }, []);

  const tap = (event) => {
    gsap.fromTo(event.currentTarget, { scale: 1 }, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.out' });
  };

  const scrollTo = (id) => {
    const element = document.getElementById(id);
    if (element) {
      setIsMenuOpen(false);
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const rotateLanguage = () => {
    const currentIndex = LANGUAGES.indexOf(language);
    const nextIndex = (currentIndex + 1) % LANGUAGES.length;
    setLanguage(LANGUAGES[nextIndex]);
  };

  const featureIcons = [Mic, Camera, BookOpen, ChartLine];

  return (
    <main ref={containerRef} className="min-h-screen overflow-x-hidden bg-[#f8fafc] text-slate-900 font-sans">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-xl shadow-sm transition-all duration-300">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-2xl font-black text-indigo-600 shrink-0">
            <WalletCards className="h-7 w-7 shrink-0" />
            <span>ZeniBook</span>
          </div>

          <nav className="hidden items-center gap-8 lg:flex">
            <button onClick={() => scrollTo('features')} type="button" className={`text-lg font-medium cursor-pointer transition-colors ${activeNav === 'features' ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'}`}>{text.navFeatures}</button>
            <button onClick={() => scrollTo('workflow')} type="button" className={`text-lg font-medium cursor-pointer transition-colors ${activeNav === 'workflow' ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'}`}>{text.navHow}</button>
            <button onClick={() => scrollTo('community')} type="button" className={`text-lg font-medium cursor-pointer transition-colors ${activeNav === 'community' ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'}`}>{text.navPricing}</button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={rotateLanguage}
              className="inline-flex min-h-12 sm:min-h-14 items-center gap-1 sm:gap-2 rounded-xl sm:rounded-2xl border border-slate-200 bg-slate-50 px-3 sm:px-4 text-sm sm:text-base font-semibold text-slate-700 transition-all hover:bg-slate-100 active:scale-95 cursor-pointer"
            >
              <Languages className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-500 shrink-0" />
              <span className="hidden sm:inline">{text.navLang}: {languageLabel[language]}</span>
              <span className="sm:hidden">{language.toUpperCase()}</span>
            </button>
            <Link to="/signin" onClick={tap} className="inline-flex min-h-12 sm:min-h-14 items-center justify-center rounded-xl sm:rounded-2xl bg-indigo-600 hover:bg-indigo-700 px-4 sm:px-6 text-sm sm:text-lg font-bold text-white transition-all active:scale-95 shrink-0 shadow-md hover:shadow-lg">
              {text.primaryCta}
            </Link>
            <button 
              type="button" 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex min-h-12 sm:min-h-14 items-center justify-center rounded-xl sm:rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 px-3 lg:hidden active:scale-95 transition-all cursor-pointer"
            >
              <Menu className="h-5 w-5 text-slate-700" />
            </button>
          </div>
        </div>
      </header>

      {isMenuOpen && (
        <div className="border-b border-slate-200 bg-white px-4 py-4 space-y-4 lg:hidden animate-fade-in shadow-md absolute w-full z-40">
          <nav className="flex flex-col gap-3">
            <button onClick={() => scrollTo('features')} type="button" className={`text-left text-lg font-semibold py-2 border-b border-slate-100 cursor-pointer ${activeNav === 'features' ? 'text-indigo-600' : 'text-slate-700'}`}>{text.navFeatures}</button>
            <button onClick={() => scrollTo('workflow')} type="button" className={`text-left text-lg font-semibold py-2 border-b border-slate-100 cursor-pointer ${activeNav === 'workflow' ? 'text-indigo-600' : 'text-slate-700'}`}>{text.navHow}</button>
            <button onClick={() => scrollTo('community')} type="button" className={`text-left text-lg font-semibold py-2 border-b border-slate-100 cursor-pointer ${activeNav === 'community' ? 'text-indigo-600' : 'text-slate-700'}`}>{text.navPricing}</button>
          </nav>
          <div className="flex flex-col gap-3 pt-2">
            <Link to="/signin" onClick={() => { setIsMenuOpen(false); tap(); }} className="inline-flex min-h-14 items-center justify-center rounded-2xl bg-indigo-600 hover:bg-indigo-700 px-5 text-lg font-bold text-white transition-all active:scale-95 shadow-md">
              {text.primaryCta}
            </Link>
          </div>
        </div>
      )}

      <section id="hero" className="px-4 pb-16 pt-12 sm:px-6 lg:px-8" ref={heroRef}>
        <div className="mx-auto grid w-full max-w-7xl gap-8 lg:grid-cols-[1.1fr_0.9fr] items-center">
          <section className="relative overflow-hidden rounded-[2.5rem] bg-[linear-gradient(145deg,#0f172a_0%,#1e293b_50%,#4338ca_100%)] p-8 text-white shadow-[0_20px_60px_-15px_rgba(15,23,42,0.4)] sm:p-10 lg:p-12">
            <div className="absolute -left-20 top-0 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
            <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl" />

            <div className="relative z-10 space-y-8">
              <div data-hero-fade className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-teal-300 backdrop-blur-md border border-white/10">
                <Sparkles className="h-8 w-8" />
              </div>

              <div data-hero-fade className="max-w-3xl space-y-5">
                <p className="text-sm sm:text-base font-bold uppercase tracking-[0.25em] text-teal-300">{text.heroBadge}</p>
                <h1 className="text-4xl sm:text-5xl font-black leading-tight lg:text-[4rem] text-transparent bg-clip-text bg-gradient-to-r from-white to-white/70">{text.heroTitle}</h1>
                <p className="max-w-2xl text-xl sm:text-2xl leading-relaxed text-slate-300">{text.heroSubtitle}</p>
                <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-slate-400">{text.heroDetails}</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3 pt-4">
                {[
                  { icon: WalletCards, title: text.card1Title, copy: text.card1Copy },
                  { icon: ShieldCheck, title: text.card2Title, copy: text.card2Copy },
                  { icon: BrainCircuit, title: text.card3Title, copy: text.card3Copy },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.title} data-hero-card className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-md transition-transform hover:-translate-y-1 hover:bg-white/10">
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-teal-300">
                        <Icon className="h-6 w-6" />
                      </div>
                      <p className="mt-4 text-lg font-bold text-white">{item.title}</p>
                      <p className="mt-2 text-sm text-slate-300 leading-relaxed">{item.copy}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="space-y-6 rounded-[2.5rem] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.1)] sm:p-8 lg:p-10 h-full flex flex-col justify-center">
            <div className="space-y-3">
              <p className="text-sm sm:text-base font-bold uppercase tracking-[0.2em] text-indigo-500">{text.todaySectionHeading}</p>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">{text.todaySectionTitle}</h2>
              <p className="text-lg leading-relaxed text-slate-600">{text.todaySectionCopy}</p>
            </div>

            <div className="grid gap-5 mt-6">
              <Link
                to="/signin"
                onClick={tap}
                className="group relative inline-flex min-h-20 items-center justify-between overflow-hidden rounded-[1.75rem] bg-indigo-600 px-6 text-2xl font-bold text-white shadow-lg transition-all hover:bg-indigo-700 hover:shadow-xl active:scale-95"
              >
                <span className="relative z-10">{text.primaryCta}</span>
                <ArrowRight className="h-7 w-7 relative z-10 transition-transform group-hover:translate-x-1" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer" />
              </Link>

              <Link
                to="/signup"
                onClick={tap}
                className="group inline-flex min-h-20 items-center justify-between rounded-[1.75rem] border-2 border-slate-200 bg-slate-50 px-6 text-2xl font-bold text-slate-700 transition-all hover:border-teal-400 hover:bg-teal-50 hover:text-teal-900 active:scale-95"
              >
                <span>{text.secondaryCta}</span>
                <ArrowRight className="h-7 w-7 text-slate-400 transition-colors group-hover:text-teal-600" />
              </Link>
            </div>

            <div className="mt-auto pt-8">
              <div className="rounded-[1.75rem] border border-slate-100 bg-indigo-50/50 p-6">
                <p className="text-sm font-bold uppercase text-indigo-500 tracking-wider">{text.communityHeading}</p>
                <p className="mt-2 text-xl font-black text-slate-800">{text.joinedCopy}</p>
              </div>
            </div>
          </section>
        </div>
      </section>

      <section data-stats-section className="border-y border-slate-200 bg-white px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid w-full max-w-7xl gap-6 text-center md:grid-cols-3">
          <div data-stat-card className="rounded-[2rem] border border-slate-100 bg-slate-50 p-8 transition-transform hover:-translate-y-1 hover:shadow-md">
            <p className="text-5xl font-black text-indigo-600 tracking-tight">10k+</p>
            <p className="mt-3 text-lg font-medium text-slate-600">{text.statOneLabel}</p>
          </div>
          <div data-stat-card className="rounded-[2rem] border border-slate-100 bg-slate-50 p-8 transition-transform hover:-translate-y-1 hover:shadow-md">
            <p className="text-5xl font-black text-teal-500 tracking-tight">$50M+</p>
            <p className="mt-3 text-lg font-medium text-slate-600">{text.statTwoLabel}</p>
          </div>
          <div data-stat-card className="rounded-[2rem] border border-slate-100 bg-slate-50 p-8 transition-transform hover:-translate-y-1 hover:shadow-md">
            <p className="text-5xl font-black text-indigo-600 tracking-tight">99.9%</p>
            <p className="mt-3 text-lg font-medium text-slate-600">{text.statThreeLabel}</p>
          </div>
        </div>
      </section>

      <section id="features" data-features-section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <div className="mb-12 text-center max-w-3xl mx-auto">
            <h3 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">{text.featureHeading}</h3>
            <p className="mt-5 text-xl text-slate-600 leading-relaxed">{text.featureSubheading}</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
            {text.features.map((feature, index) => {
              const Icon = featureIcons[index];

              return (
                <article key={feature.title} data-feature-card className="group rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-sm transition-all hover:shadow-xl hover:border-indigo-100 hover:-translate-y-1">
                  <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                    <Icon className="h-8 w-8" />
                  </span>
                  <h4 className="mt-6 text-2xl sm:text-3xl font-black text-slate-900">{feature.title}</h4>
                  <p className="mt-3 text-lg leading-relaxed text-slate-600">{feature.copy}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="workflow" data-workflow-section className="border-y border-slate-200 bg-slate-900 px-4 py-24 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-500/10 rounded-full blur-[100px] translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-teal-500/10 rounded-full blur-[80px] -translate-x-1/2 translate-y-1/2 pointer-events-none" />
        
        <div className="mx-auto w-full max-w-7xl relative z-10">
          <h3 className="text-center text-3xl sm:text-5xl font-black text-white tracking-tight">{text.workflowHeading}</h3>
          <div className="mt-16 grid gap-6 md:grid-cols-3 lg:gap-10">
            {text.workflow.map((step, index) => (
              <article key={step.title} data-workflow-card className="rounded-[2.5rem] border border-white/10 bg-white/5 p-8 text-center backdrop-blur-sm transition-transform hover:-translate-y-2">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-500 text-2xl font-black text-white shadow-[0_0_30px_rgba(99,102,241,0.5)]">
                  {index + 1}
                </span>
                <h4 className="mt-6 text-2xl sm:text-3xl font-black text-white">{step.title}</h4>
                <p className="mt-3 text-lg leading-relaxed text-slate-300">{step.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="community" data-cta-section className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl rounded-[3rem] border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-10 text-center shadow-xl sm:p-16 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 text-indigo-500 pointer-events-none">
            <Sparkles className="w-48 h-48" />
          </div>
          <div className="relative z-10">
            <h3 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">{text.ctaHeading}</h3>
            <p className="mx-auto mt-6 max-w-2xl text-xl text-slate-600 leading-relaxed">{text.ctaCopy}</p>
            <Link to="/signup" onClick={tap} className="mx-auto mt-10 inline-flex min-h-16 items-center justify-center rounded-2xl bg-indigo-600 px-8 text-xl font-bold text-white transition-all hover:bg-indigo-700 hover:shadow-lg active:scale-95">
              {text.ctaAction}
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid w-full max-w-7xl gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 text-2xl font-black text-indigo-600">
              <WalletCards className="h-6 w-6" />
              <span>{text.footerTitle}</span>
            </div>
            <p className="mt-3 text-lg text-slate-600 max-w-sm">{text.footerCopy}</p>
          </div>
          <div className="flex flex-wrap gap-6 text-base font-medium text-slate-500">
            <button type="button" className="hover:text-indigo-600 transition-colors cursor-pointer">{text.footerPrivacy}</button>
            <button type="button" className="hover:text-indigo-600 transition-colors cursor-pointer">{text.footerTerms}</button>
            <button type="button" className="hover:text-indigo-600 transition-colors cursor-pointer">{text.footerSupport}</button>
            <button type="button" onClick={() => scrollTo('community')} className="hover:text-indigo-600 transition-colors cursor-pointer">{text.footerCommunity}</button>
          </div>
        </div>
        <div className="mx-auto w-full max-w-7xl mt-8 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-400">© {new Date().getFullYear()} ZeniBook. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
};

export default Homepage;
