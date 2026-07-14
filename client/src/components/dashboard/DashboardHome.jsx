import { ArrowUpRight, ArrowDownRight, Wallet } from 'lucide-react';

const formatMoney = (value) =>
    new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        maximumFractionDigits: 0,
    }).format(value);

const DashboardHome = ({ stats }) => (
    <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <article className="rounded-4xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6" data-animate-card>
            <div className="flex items-center justify-between gap-4">
                <div>
                    <p className="text-lg font-semibold text-slate-500">Today&apos;s balance</p>
                    <h2 className={`mt-2 text-5xl font-black tracking-tight ${stats.balance >= 0 ? 'text-teal-500' : 'text-rose-500'}`}>
                        {formatMoney(stats.balance)}
                    </h2>
                </div>
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-slate-50 text-indigo-500">
                    <Wallet className="h-8 w-8" />
                </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-teal-50 p-5">
                    <div className="flex items-center gap-3 text-teal-600">
                        <ArrowUpRight className="h-5 w-5" />
                        <p className="text-lg font-semibold">Today&apos;s sales</p>
                    </div>
                    <p className="mt-3 text-3xl font-black text-slate-900">{formatMoney(stats.sales)}</p>
                    <p className="mt-1 text-lg text-slate-600">Money in</p>
                </div>

                <div className="rounded-3xl bg-slate-100 p-5">
                    <div className="flex items-center gap-3 text-slate-600">
                        <ArrowDownRight className="h-5 w-5" />
                        <p className="text-lg font-semibold">Today&apos;s expenses</p>
                    </div>
                    <p className="mt-3 text-3xl font-black text-slate-900">{formatMoney(stats.expenses)}</p>
                    <p className="mt-1 text-lg text-slate-600">Money out</p>
                </div>
            </div>
        </article>

        <aside className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            <div className="rounded-4xl border border-slate-200 bg-white p-5" data-animate-card>
                <p className="text-lg font-semibold text-slate-500">AI status</p>
                <p className="mt-2 text-2xl font-black text-slate-900">Ready to process</p>
                <p className="mt-2 text-lg text-slate-600">Type a note, attach a receipt, or record a voice prompt.</p>
            </div>
            <div className="rounded-4xl border border-slate-200 bg-white p-5" data-animate-card>
                <p className="text-lg font-semibold text-slate-500">Weekly target</p>
                <p className="mt-2 text-2xl font-black text-slate-900">{stats.weeklyTarget}% hit</p>
                <div className="mt-4 h-4 rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-indigo-500" style={{ width: `${stats.weeklyTarget}%` }} />
                </div>
            </div>
            <div className="rounded-4xl border border-slate-200 bg-white p-5" data-animate-card>
                <p className="text-lg font-semibold text-slate-500">Today&apos;s mood</p>
                <p className="mt-2 text-2xl font-black text-slate-900">{stats.mood}</p>
                <p className="mt-2 text-lg text-slate-600">{stats.moodNote}</p>
            </div>
        </aside>
    </section>
);

export default DashboardHome;