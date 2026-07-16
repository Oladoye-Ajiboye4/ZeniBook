import { useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Edit3, Filter, ArrowUpRight, ArrowDownRight, Search, Calendar, DollarSign } from 'lucide-react';
import { getTranslation } from '../../utils/translations';

const LedgerHistory = ({ entries = [], appLanguage = 'en', activeTableName }) => {
    const listRef = useRef(null);
    const [filter, setFilter] = useState('all');
    
    // New Advanced Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [minAmount, setMinAmount] = useState('');
    const [maxAmount, setMaxAmount] = useState('');

    const visibleEntries = useMemo(() => {
        let result = entries;

        // 1. Type Filter (Sales / Expenses)
        if (filter === 'sales') {
            result = result.filter((entry) => entry.type === 'sale');
        } else if (filter === 'expenses') {
            result = result.filter((entry) => entry.type === 'expense');
        }

        // 2. Search Query (Item Name, Note, Counterparty)
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            result = result.filter(entry => 
                (entry.title && entry.title.toLowerCase().includes(q)) ||
                (entry.note && entry.note.toLowerCase().includes(q)) ||
                (entry.fullDraft?.counterpartyName && entry.fullDraft.counterpartyName.toLowerCase().includes(q))
            );
        }

        // 3. Date Range
        if (startDate) {
            result = result.filter(entry => new Date(entry.time) >= new Date(startDate));
        }
        if (endDate) {
            result = result.filter(entry => new Date(entry.time) <= new Date(endDate));
        }

        // 4. Amount Range
        if (minAmount !== '') {
            result = result.filter(entry => Number(entry.amount) >= Number(minAmount));
        }
        if (maxAmount !== '') {
            result = result.filter(entry => Number(entry.amount) <= Number(maxAmount));
        }

        return result;
    }, [filter, entries, searchQuery, startDate, endDate, minAmount, maxAmount]);

    useGSAP(() => {
        gsap.from('[data-history-item]', {
            x: 24,
            opacity: 0,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power3.out',
        });
    }, [visibleEntries.length]);

    return (
        <section ref={listRef} className="space-y-4 rounded-3xl sm:rounded-4xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6 text-left">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
                <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-wider">{getTranslation(appLanguage, 'ledgerRecords')}</p>
                    <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-slate-900">{getTranslation(appLanguage, 'transactionHistory')} {activeTableName ? `- ${activeTableName}` : ''}</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                    {[
                        { id: 'all', label: getTranslation(appLanguage, 'all') },
                        { id: 'sales', label: getTranslation(appLanguage, 'salesValue') },
                        { id: 'expenses', label: getTranslation(appLanguage, 'expensesValue') },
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

            {/* Advanced Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Search item, note..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                </div>
                <div className="flex gap-2">
                    <div className="relative w-full">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input 
                            type="date" 
                            title="Start Date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full h-11 pl-10 pr-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                        />
                    </div>
                    <div className="relative w-full">
                        <input 
                            type="date" 
                            title="End Date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full h-11 px-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                        />
                    </div>
                </div>
                <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input 
                        type="number" 
                        placeholder="Min Amount" 
                        value={minAmount}
                        onChange={(e) => setMinAmount(e.target.value)}
                        className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                </div>
                <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input 
                        type="number" 
                        placeholder="Max Amount" 
                        value={maxAmount}
                        onChange={(e) => setMaxAmount(e.target.value)}
                        className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                </div>
            </div>

            <div className="space-y-3 pt-2">
                {visibleEntries.length === 0 ? (
                    <div className="text-center py-10 text-slate-400 font-medium">No transactions found matching your filters.</div>
                ) : (
                    visibleEntries.map((entry) => {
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
                                        <span className="mt-1 block text-xs sm:text-base font-semibold text-slate-400">{entry.time} {entry.fullDraft?.counterpartyName ? `• ${entry.fullDraft.counterpartyName}` : ''}</span>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2 sm:items-end border-t border-slate-200 pt-3 sm:border-0 sm:pt-0">
                                    <p className={`text-xl sm:text-3xl font-black ${isSale ? 'text-teal-500' : 'text-slate-900'}`}>
                                        {isSale ? '+' : '-'}₦{entry.amount.toLocaleString()}
                                    </p>
                                    <button type="button" className="inline-flex min-h-11 sm:min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl sm:rounded-2xl border border-slate-200 bg-white px-4 text-sm sm:text-lg font-bold text-slate-800 transition hover:bg-slate-50 active:scale-95 cursor-pointer">
                                        <Edit3 className="h-4 w-4" />
                                        <span>{getTranslation(appLanguage, 'edit')}</span>
                                    </button>
                                </div>
                            </article>
                        );
                    })
                )}
            </div>
        </section>
    );
};

export default LedgerHistory;