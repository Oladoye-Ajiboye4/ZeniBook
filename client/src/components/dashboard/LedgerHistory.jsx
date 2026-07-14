import { useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Edit3, Filter, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const entries = [
    { id: 1, type: 'sale', title: 'Eko yam and pepper', amount: 12500, note: 'Sold to regular customer', time: '08:20' },
    { id: 2, type: 'expense', title: 'Transport to lane', amount: 2400, note: 'Motor park fare', time: '10:05' },
    { id: 3, type: 'sale', title: 'Tomato crate', amount: 8200, note: 'Cash payment', time: '12:15' },
    { id: 4, type: 'expense', title: 'Ice block and bag', amount: 1500, note: 'Preserve stock', time: '14:40' },
];

const LedgerHistory = () => {
    const listRef = useRef(null);
    const [filter, setFilter] = useState('all');

    const visibleEntries = useMemo(() => {
        if (filter === 'sales') {
            return entries.filter((entry) => entry.type === 'sale');
        }

        if (filter === 'expenses') {
            return entries.filter((entry) => entry.type === 'expense');
        }

        return entries;
    }, [filter]);

    useGSAP(() => {
        gsap.from('[data-history-item]', {
            x: 24,
            opacity: 0,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power3.out',
        });
    }, [filter]);

    return (
        <section ref={listRef} className="space-y-4 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-lg font-semibold uppercase tracking-[0.18em] text-slate-500">Ledger Records</p>
                    <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">History / Àkọsílẹ̀ rẹ</h2>
                </div>
                <div className="flex flex-wrap gap-3">
                    {[
                        { id: 'all', label: 'Show All' },
                        { id: 'sales', label: 'Sales Only' },
                        { id: 'expenses', label: 'Expenses Only' },
                    ].map((item) => {
                        const active = filter === item.id;

                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setFilter(item.id)}
                                className={`inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl border px-5 text-lg font-semibold transition active:scale-95 ${active ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-slate-200 bg-slate-50 text-slate-700'
                                    }`}
                            >
                                <Filter className="h-5 w-5" />
                                {item.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="space-y-3">
                {visibleEntries.map((entry) => {
                    const isSale = entry.type === 'sale';

                    return (
                        <article key={entry.id} data-history-item className="flex flex-col gap-4 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-4">
                                <span className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl ${isSale ? 'bg-teal-100 text-teal-600' : 'bg-rose-100 text-rose-600'}`}>
                                    {isSale ? <ArrowUpRight className="h-6 w-6" /> : <ArrowDownRight className="h-6 w-6" />}
                                </span>
                                <div>
                                    <p className="text-2xl font-black text-slate-900">{entry.title}</p>
                                    <p className="mt-1 text-lg text-slate-600">{entry.note}</p>
                                    <p className="mt-1 text-base font-semibold text-slate-500">{entry.time}</p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 sm:items-end">
                                <p className={`text-3xl font-black ${isSale ? 'text-teal-500' : 'text-slate-900'}`}>
                                    {isSale ? '+' : '-'}₦{entry.amount.toLocaleString()}
                                </p>
                                <button type="button" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 text-lg font-semibold text-slate-800 transition active:scale-95">
                                    <Edit3 className="h-5 w-5" />
                                    Edit / Àtúnṣe
                                </button>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
};

export default LedgerHistory;