import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ShieldCheck, Sparkles } from 'lucide-react';

const AuthShell = ({ eyebrow, title, subtitle, bullets = [], children, footer }) => {
    const shellRef = useRef(null);

    useGSAP(() => {
        const context = gsap.context(() => {
            gsap.from('[data-auth-panel]', {
                y: 24,
                opacity: 0,
                duration: 0.8,
                ease: 'power3.out',
            });

            gsap.from('[data-auth-bullet]', {
                x: -18,
                opacity: 0,
                duration: 0.7,
                stagger: 0.08,
                delay: 0.15,
                ease: 'power2.out',
            });
        }, shellRef);

        return () => context.revert();
    }, []);

    return (
        <main ref={shellRef} className="min-h-screen overflow-y-auto bg-[#f8fafc] px-4 py-6 sm:px-6 lg:px-8 flex items-center justify-center">
            <div className="mx-auto grid min-h-[calc(100vh-3rem)] w-full max-w-7xl items-center gap-6 lg:grid-cols-[1.05fr_0.95fr]">
                <aside className="relative hidden min-h-176 flex-col justify-between overflow-hidden rounded-4xl border border-slate-200 bg-[linear-gradient(145deg,#0f172a_0%,#1e293b_52%,#6366f1_100%)] p-8 text-white shadow-[0_28px_80px_-30px_rgba(15,23,42,0.5)] lg:flex">
                    <div className="absolute -left-10 top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
                    <div className="absolute bottom-4 right-4 h-44 w-44 rounded-full bg-teal-400/20 blur-3xl" />
                    <div className="relative space-y-6">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-teal-300">
                            <Sparkles className="h-6 w-6" />
                        </span>
                        <div className="space-y-3">
                            <p className="text-lg font-semibold uppercase tracking-[0.32em] text-white/70">{eyebrow}</p>
                            <h1 className="max-w-xl text-5xl font-black leading-[1.05]">{title}</h1>
                            <p className="max-w-xl text-xl leading-relaxed text-white/80">{subtitle}</p>
                        </div>
                    </div>

                    <div className="space-y-4 rounded-[1.75rem] border border-white/10 bg-white/6 p-6 backdrop-blur-sm">
                        {bullets.map((bullet) => (
                            <div key={bullet.label} data-auth-bullet className="flex items-start gap-4 rounded-2xl bg-white/5 p-4">
                                <span className="mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-400/15 text-teal-300">
                                    {bullet.icon || <ShieldCheck className="h-5 w-5" />}
                                </span>
                                <div>
                                    <p className="text-lg font-semibold text-white">{bullet.label}</p>
                                    <p className="text-lg text-white/72">{bullet.copy}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </aside>

                <section data-auth-panel className="overflow-hidden rounded-3xl sm:rounded-4xl border border-slate-200 bg-white/96 p-5 sm:p-6 lg:p-8 shadow-[0_24px_80px_-36px_rgba(15,23,42,0.35)]">
                    {children}
                    {footer ? <div className="mt-6">{footer}</div> : null}
                </section>
            </div>
        </main>
    );
};

export default AuthShell;