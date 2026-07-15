import { ArrowUpRight, ArrowDownRight, Wallet } from 'lucide-react';

const formatMoney = (value) =>
    new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        maximumFractionDigits: 0,
    }).format(value);

const DashboardHome = ({ stats }) => (
    <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <article className="rounded-3xl sm:rounded-4xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6 text-left" data-animate-card>
            <div className="flex items-center justify-between gap-4">
                <div>
                    <p className="text-sm sm:text-base font-bold text-slate-500 uppercase tracking-wider">Balance (My Money) / Àṣẹ́kù Owó</p>
                    <h2 className={`mt-2 text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight ${stats.balance >= 0 ? 'text-teal-500' : 'text-rose-500'}`}>
                        {formatMoney(stats.balance)}
                    </h2>
                </div>
                <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-3xl bg-slate-50 text-indigo-500 shrink-0">
                    <Wallet className="h-7 w-7 sm:h-8 sm:w-8" />
                </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-teal-50/70 p-5 text-left">
                    <div className="flex items-center gap-3 text-teal-600">
                        <ArrowUpRight className="h-5 w-5 shrink-0" />
                        <p className="text-base sm:text-lg font-bold">Sales (Money In) / Owó Wọlé</p>
                    </div>
                    <p className="mt-3 text-2xl sm:text-3xl font-black text-slate-900">{formatMoney(stats.sales)}</p>
                    <p className="mt-1 text-sm sm:text-base font-semibold text-slate-500">Money in today</p>
                </div>

                <div className="rounded-3xl bg-slate-100/80 p-5 text-left">
                    <div className="flex items-center gap-3 text-slate-600">
                        <ArrowDownRight className="h-5 w-5 shrink-0" />
                        <p className="text-base sm:text-lg font-bold">Expenses (Money Out) / Owó Jáde</p>
                    </div>
                    <p className="mt-3 text-2xl sm:text-3xl font-black text-slate-900">{formatMoney(stats.expenses)}</p>
                    <p className="mt-1 text-sm sm:text-base font-semibold text-slate-500">Money out today</p>
                </div>
            </div>
        </article>

        <aside className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 text-left">
            <div className="rounded-3xl sm:rounded-4xl border border-slate-200 bg-white p-5" data-animate-card>
                <p className="text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-wider">System Status / Ipo Iṣẹ́</p>
                <p className="mt-2 text-xl sm:text-2xl font-black text-slate-900">Ready to record / Mo ṣetán</p>
                <p className="mt-1.5 text-sm sm:text-base text-slate-500">Type a note, attach a receipt, or speak a voice note.</p>
            </div>
            <div className="rounded-3xl sm:rounded-4xl border border-slate-200 bg-white p-5" data-animate-card>
                <p className="text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-wider">Weekly Target / Àfojúsùn Ọ̀sẹ̀</p>
                <p className="mt-2 text-xl sm:text-2xl font-black text-slate-900">{stats.weeklyTarget}% reached</p>
                <div className="mt-3 h-3.5 rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-indigo-500 transition-all duration-500" style={{ width: `${stats.weeklyTarget}%` }} />
                </div>
            </div>
            <div className="rounded-3xl sm:rounded-4xl border border-slate-200 bg-white p-5" data-animate-card>
                <p className="text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-wider">Market Update / Bi Ojà Ṣe N Lọ</p>
                <p className="mt-2 text-xl sm:text-2xl font-black text-slate-900">{stats.mood}</p>
                <p className="mt-1.5 text-sm sm:text-base text-slate-500">{stats.moodNote}</p>
            </div>
        </aside>
    </section>
);

export default DashboardHome;