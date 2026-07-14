import { Link } from 'react-router';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Sparkles, WalletCards, ShieldCheck, BrainCircuit } from 'lucide-react';
import { useRef } from 'react';

const Homepage = () => {
  const heroRef = useRef(null);

  useGSAP(() => {
    const context = gsap.context(() => {
      gsap.from('[data-hero-fade]', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out',
      });
    }, heroRef);

    return () => context.revert();
  }, []);

  const tap = (event) => {
    gsap.fromTo(event.currentTarget, { scale: 1 }, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.out' });
  };

  return (
    <main ref={heroRef} className="min-h-screen overflow-hidden bg-[#f8fafc] px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] w-full max-w-7xl items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-[linear-gradient(150deg,#0f172a_0%,#1e293b_40%,#6366f1_100%)] p-6 text-white shadow-[0_28px_80px_-32px_rgba(15,23,42,0.55)] sm:p-8 lg:p-10">
          <div className="absolute -left-10 top-10 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-56 w-56 rounded-full bg-teal-400/20 blur-3xl" />

          <div className="relative z-10 space-y-6">
            <div data-hero-fade className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-teal-300">
              <Sparkles className="h-7 w-7" />
            </div>

            <div data-hero-fade className="max-w-3xl space-y-4">
              <p className="text-lg font-semibold uppercase tracking-[0.3em] text-white/70">ZeniBook / The AI Ledger</p>
              <h1 className="text-5xl font-black leading-[1.02] sm:text-6xl lg:text-7xl">Kábọ̀ sí ZeniBook!</h1>
              <p className="max-w-2xl text-2xl leading-relaxed text-white/85 sm:text-3xl">Manage your market money soft-soft.</p>
              <p className="max-w-2xl text-lg leading-relaxed text-white/72">Built for Ogbomoso traders who want their money story clear, fast, and easy to tap on a phone.</p>
            </div>

            <div data-hero-fade className="grid gap-3 sm:grid-cols-3">
              {[
                { icon: WalletCards, title: 'Owó Wọlé', copy: 'Track sales and gains.' },
                { icon: ShieldCheck, title: 'Safe & simple', copy: 'Clean login and secure flow.' },
                { icon: BrainCircuit, title: 'Gemma 4 ready', copy: 'Voice, photo, or text input.' },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.title} className="rounded-[1.5rem] border border-white/10 bg-white/8 p-4 backdrop-blur-sm">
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

        <section className="space-y-5 rounded-[2rem] border border-slate-200 bg-white/96 p-5 shadow-[0_24px_80px_-36px_rgba(15,23,42,0.35)] sm:p-6 lg:p-8">
          <div className="space-y-3">
            <p className="text-lg font-semibold uppercase tracking-[0.22em] text-slate-500">Aso / Today</p>
            <h2 className="text-4xl font-black tracking-tight text-slate-900">What do you want to do?</h2>
            <p className="text-lg leading-relaxed text-slate-600">Pick your path. We keep the screen clean and the buttons big enough for one-hand use.</p>
          </div>

          <div className="grid gap-4">
            <Link
              to="/signin"
              onClick={tap}
              className="inline-flex min-h-16 items-center justify-between rounded-[1.75rem] bg-indigo-500 px-5 text-2xl font-bold text-white shadow-[0_18px_36px_-24px_rgba(99,102,241,0.85)] transition active:scale-95"
            >
              <span>Get Started / Wọlé</span>
              <ArrowRight className="h-6 w-6" />
            </Link>

            <Link
              to="/signup"
              onClick={tap}
              className="inline-flex min-h-16 items-center justify-between rounded-[1.75rem] border-2 border-teal-400 bg-teal-50 px-5 text-2xl font-bold text-slate-900 transition active:scale-95"
            >
              <span>I&apos;m New Here / Forúkọsílẹ̀</span>
              <ArrowRight className="h-6 w-6 text-teal-600" />
            </Link>
          </div>

          <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
            <p className="text-lg font-semibold text-slate-500">Kábọ̀</p>
            <p className="mt-2 text-2xl font-black text-slate-900">How market be today?</p>
            <p className="mt-2 text-lg leading-relaxed text-slate-600">ZeniBook helps you record sales, losses, and notes with less stress and more clarity.</p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Homepage;