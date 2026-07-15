import { ArrowUpRight, ArrowDownRight, TrendingUp, Wallet, CheckCircle2 } from 'lucide-react';
import { getTranslation } from '../../utils/translations';

const DashboardHome = ({ stats, appLanguage = 'en' }) => (
    <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr] pb-4">
        <article className="grid gap-5 h-fit">
            {/* Hero Balance Card */}
            <div className="col-span-1 rounded-3xl sm:rounded-4xl bg-indigo-600 p-6 sm:p-8 text-white shadow-lg lg:col-span-2" data-animate-card>
                <p className="text-xs sm:text-sm font-bold text-indigo-200 uppercase tracking-wider">{getTranslation(appLanguage, 'currentWeek')}</p>
                <h2 className="mt-2 text-4xl sm:text-5xl lg:text-7xl font-black tracking-tight">₦{stats?.balance?.toLocaleString() || 0}</h2>
                <div className="mt-6 sm:mt-10 flex flex-wrap items-center gap-3">
                    <span className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-white/20 px-3 text-sm font-bold backdrop-blur-md">
                        <TrendingUp className="h-4 w-4" />
                        {stats?.mood || ''}
                    </span>
                    <span className="text-sm font-semibold text-indigo-200">{stats?.moodNote || ''}</span>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-2">
                <div className="flex flex-col justify-between rounded-3xl sm:rounded-4xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6 text-left" data-animate-card>
                    <div className="flex items-center gap-3">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-100 text-teal-600">
                            <ArrowUpRight className="h-6 w-6" />
                        </span>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">{getTranslation(appLanguage, 'salesValue')}</p>
                    </div>
                    <p className="mt-4 text-3xl sm:text-4xl font-black text-slate-900 leading-none">₦{stats?.sales?.toLocaleString() || 0}</p>
                </div>

                <div className="flex flex-col justify-between rounded-3xl sm:rounded-4xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6 text-left" data-animate-card>
                    <div className="flex items-center gap-3">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                            <ArrowDownRight className="h-6 w-6" />
                        </span>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">{getTranslation(appLanguage, 'expensesValue')}</p>
                    </div>
                    <p className="mt-4 text-3xl sm:text-4xl font-black text-slate-900 leading-none">₦{stats?.expenses?.toLocaleString() || 0}</p>
                </div>
            </div>
        </article>

        <aside className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 text-left">
            <div className="rounded-3xl sm:rounded-4xl border border-slate-200 bg-white p-5" data-animate-card>
                <p className="text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-wider">{getTranslation(appLanguage, 'systemStatus')}</p>
                <p className="mt-2 text-xl sm:text-2xl font-black text-slate-900">{getTranslation(appLanguage, 'readyToRecord')}</p>
                <p className="mt-1.5 text-sm sm:text-base text-slate-500">{getTranslation(appLanguage, 'recordInstructions')}</p>
            </div>
            <div className="rounded-3xl sm:rounded-4xl border border-slate-200 bg-white p-5" data-animate-card>
                <p className="text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-wider">{getTranslation(appLanguage, 'weeklyTarget')}</p>
                <p className="mt-2 text-xl sm:text-2xl font-black text-slate-900">{stats.weeklyTarget}% {getTranslation(appLanguage, 'reached')}</p>
                <div className="mt-3 h-3.5 rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-indigo-500 transition-all duration-500" style={{ width: `${stats.weeklyTarget}%` }} />
                </div>
            </div>
            <div className="rounded-3xl sm:rounded-4xl border border-slate-200 bg-white p-5" data-animate-card>
                <p className="text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-wider">{getTranslation(appLanguage, 'marketUpdate')}</p>
                <p className="mt-2 text-xl sm:text-2xl font-black text-slate-900">{stats.mood}</p>
                <p className="mt-1.5 text-sm sm:text-base text-slate-500">{stats.moodNote}</p>
            </div>
        </aside>
    </section>
);

export default DashboardHome;