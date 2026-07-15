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
        <section ref={listRef} className="space-y-4 rounded-3xl sm:rounded-4xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6 text-left">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-wider">Ledger records / Akojọpọ̀</p>
                    <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-slate-900">Transaction history</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                    {[
                        { id: 'all', label: 'All / Gbogbo rẹ̀' },
                        { id: 'sales', label: 'Sales / Owó Wọlé' },
                        { id: 'expenses', label: 'Expenses / Owó Jáde' },
                    ].map((item) => {
                        const active = filter === item.id;

                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setFilter(item.id)}
                                className={`inline-flex min-h-11 sm:min-h-12 items-center justify-center gap-2 rounded-xl sm:rounded-2xl border px-3 sm:px-4 text-xs sm:text-sm font-bold transition active:scale-95 cursor-pointer ${active ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-slate-200 bg-slate-50 text-slate-700'
                                    }`}
                            >
                                <Filter className="h-4 w-4" />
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
                        <article key={entry.id} data-history-item className="flex flex-col gap-4 rounded-2xl sm:rounded-[1.75rem] border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-3 sm:gap-4">
                                <span className={`inline-flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-xl sm:rounded-2xl shrink-0 ${isSale ? 'bg-teal-100 text-teal-600' : 'bg-rose-100 text-rose-600'}`}>
                                    {isSale ? <ArrowUpRight className="h-5 w-5 sm:h-6 sm:w-6" /> : <ArrowDownRight className="h-5 w-5 sm:h-6 sm:w-6" />}
                                </span>
                                <div>
                                    <h3 className="text-lg sm:text-2xl font-black text-slate-900 leading-snug">{entry.title}</h3>
                                    <p className="mt-0.5 text-sm sm:text-lg text-slate-600 leading-relaxed">{entry.note}</p>
                                    <span className="mt-1 block text-xs sm:text-base font-semibold text-slate-400">{entry.time}</span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2 sm:items-end border-t border-slate-200 pt-3 sm:border-0 sm:pt-0">
                                <p className={`text-xl sm:text-3xl font-black ${isSale ? 'text-teal-500' : 'text-slate-900'}`}>
                                    {isSale ? '+' : '-'}₦{entry.amount.toLocaleString()}
                                </p>
                                <button type="button" className="inline-flex min-h-11 sm:min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl sm:rounded-2xl border border-slate-200 bg-white px-4 text-sm sm:text-lg font-bold text-slate-800 transition hover:bg-slate-50 active:scale-95 cursor-pointer">
                                    <Edit3 className="h-4 w-4" />
                                    <span>Edit / Ṣàtúnṣe</span>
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