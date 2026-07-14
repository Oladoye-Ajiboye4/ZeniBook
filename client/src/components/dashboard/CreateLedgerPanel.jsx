import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Camera, Mic, SendHorizontal, Sparkles } from 'lucide-react';

const deriveDraft = (input) => {
    const lower = input.toLowerCase();
    const isIncome = /(ta|sell|sold|credit|wó wọlé|gain|income|received)/.test(lower);
    const amountMatch = input.match(/\d[\d,]*/);
    const amount = amountMatch ? Number(amountMatch[0].replace(/,/g, '')) : 1600;

    return {
        type: isIncome ? 'Sales / Owó Wọlé' : 'Expense / Owó Jáde',
        category: isIncome ? 'Market Sales' : 'Stock or Transport',
        amount,
        note: input || 'No note provided yet',
        confidence: 92,
    };
};

const CreateLedgerPanel = () => {
    const voiceButtonRef = useRef(null);
    const [entry, setEntry] = useState('Mo ta epo pupa meji fun 1600 naira...');
    const [isListening, setIsListening] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [draft, setDraft] = useState(null);

    useGSAP(() => {
        const pulse = gsap.to(voiceButtonRef.current, {
            scale: 1.03,
            duration: 1.5,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
        });

        return () => pulse.kill();
    }, []);

    const handleProcess = () => {
        setIsProcessing(true);
        setDraft(null);

        window.setTimeout(() => {
            setDraft(deriveDraft(entry));
            setIsProcessing(false);
            gsap.from('[data-ledger-draft]', {
                y: 18,
                opacity: 0,
                duration: 0.6,
                ease: 'power3.out',
            });
        }, 1200);
    };

    const animateTap = (target) => {
        if (!target) {
            return;
        }

        gsap.fromTo(target, { scale: 1 }, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.out' });
    };

    return (
        <section className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6" data-animate-card>
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <p className="text-lg font-semibold uppercase tracking-[0.18em] text-slate-500">The AI Entry Sandbox</p>
                        <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">Speak, snap, or type your market story.</h2>
                        <p className="mt-3 text-lg leading-relaxed text-slate-600">Gba àkọsílẹ̀ tuntun. Let Gemma 4 parse the message soft-soft.</p>
                    </div>
                    <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-500">
                        <Sparkles className="h-7 w-7" />
                    </span>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <button
                        ref={voiceButtonRef}
                        type="button"
                        onClick={(event) => {
                            setIsListening((current) => !current);
                            animateTap(event.currentTarget);
                        }}
                        className="flex min-h-14 items-center justify-center gap-3 rounded-[1.5rem] bg-indigo-500 px-5 text-lg font-semibold text-white shadow-[0_18px_32px_-22px_rgba(99,102,241,0.9)] transition"
                    >
                        <Mic className="h-6 w-6" />
                        <span>{isListening ? 'Listening... / N ńgbọ́' : 'Record Voice / Sọ̀rọ̀'}</span>
                    </button>

                    <button
                        type="button"
                        onClick={(event) => animateTap(event.currentTarget)}
                        className="flex min-h-14 items-center justify-center gap-3 rounded-[1.5rem] border border-teal-300 bg-teal-50 px-5 text-lg font-semibold text-teal-700 transition"
                    >
                        <Camera className="h-6 w-6" />
                        <span>Snap Receipt / Photo Note</span>
                    </button>
                </div>

                <label className="mt-5 flex flex-col gap-2 text-slate-900">
                    <span className="text-lg font-semibold">Type your entry</span>
                    <textarea
                        value={entry}
                        onChange={(event) => setEntry(event.target.value)}
                        rows={7}
                        placeholder="e.g., Mo ta epo pupa meji fun 1600 naira..."
                        className="min-h-[14rem] rounded-[1.75rem] border border-slate-200 bg-slate-50 p-4 text-lg text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                    />
                </label>

                <button
                    type="button"
                    onClick={(event) => {
                        animateTap(event.currentTarget);
                        handleProcess();
                    }}
                    disabled={isProcessing}
                    className="mt-5 inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-[1.5rem] bg-slate-900 px-5 text-lg font-semibold text-white transition disabled:cursor-wait disabled:opacity-70"
                >
                    <SendHorizontal className="h-5 w-5" />
                    <span>{isProcessing ? 'Processing... / Ṣiṣẹ lọwọ' : 'Process / Ṣe Àtúnṣe'}</span>
                </button>
            </div>

            <div className="space-y-4" data-animate-card>
                <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6">
                    <p className="text-lg font-semibold text-slate-500">AI Verification</p>
                    {isProcessing ? (
                        <div className="mt-4 space-y-3">
                            <div className="h-5 w-44 animate-pulse rounded-full bg-slate-200" />
                            <div className="h-36 rounded-[1.5rem] bg-[linear-gradient(90deg,#e2e8f0_0%,#f8fafc_40%,#e2e8f0_80%)]" />
                        </div>
                    ) : draft ? (
                        <div data-ledger-draft className="mt-4 space-y-4 rounded-[1.75rem] bg-slate-50 p-4">
                            <div className="flex items-center justify-between gap-3">
                                <p className="text-2xl font-black text-slate-900">Review before save</p>
                                <span className={`rounded-full px-3 py-2 text-lg font-semibold ${draft.type.startsWith('Sales') ? 'bg-teal-100 text-teal-700' : 'bg-rose-100 text-rose-700'}`}>
                                    {draft.type}
                                </span>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="rounded-2xl bg-white p-4">
                                    <p className="text-base text-slate-500">Category</p>
                                    <p className="mt-1 text-lg font-semibold text-slate-900">{draft.category}</p>
                                </div>
                                <div className="rounded-2xl bg-white p-4">
                                    <p className="text-base text-slate-500">Amount</p>
                                    <p className="mt-1 text-lg font-semibold text-slate-900">₦{draft.amount.toLocaleString()}</p>
                                </div>
                            </div>
                            <div className="rounded-2xl bg-white p-4">
                                <p className="text-base text-slate-500">Note</p>
                                <p className="mt-1 text-lg text-slate-900">{draft.note}</p>
                            </div>
                            <div className="rounded-2xl bg-white p-4">
                                <p className="text-base text-slate-500">Gemma 4 confidence</p>
                                <div className="mt-2 h-4 rounded-full bg-slate-100">
                                    <div className="h-full rounded-full bg-teal-400" style={{ width: `${draft.confidence}%` }} />
                                </div>
                                <p className="mt-2 text-lg font-semibold text-slate-900">{draft.confidence}% sure</p>
                            </div>
                        </div>
                    ) : (
                        <div className="mt-4 rounded-[1.75rem] border border-dashed border-slate-300 bg-slate-50 p-6 text-lg text-slate-600">
                            Process your message to see the AI-structured ledger card here.
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default CreateLedgerPanel;