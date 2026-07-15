import { getTranslation } from '../../utils/translations';

const ringStyle = (percent, color) => ({
    background: `conic-gradient(${color} ${percent}%, #e2e8f0 ${percent}% 100%)`,
});

const LedgerSummary = ({ data, appLanguage = 'en' }) => (
    <section className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <article className="rounded-3xl sm:rounded-4xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6 text-left" data-animate-card>
            <p className="text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-wider">{getTranslation(appLanguage, 'monthlyTarget')}</p>
            <div className="mt-5 flex items-center justify-center">
                <div className="flex h-44 w-44 sm:h-56 sm:w-56 items-center justify-center rounded-full p-4 transition-all duration-300" style={ringStyle(data?.targetPercent || 0, '#2dd4bf')}>
                    <div className="flex h-32 w-32 sm:h-40 sm:w-40 flex-col items-center justify-center rounded-full bg-white text-center shadow-inner">
                        <p className="text-3xl sm:text-5xl font-black text-slate-900 leading-none">{data?.targetPercent || 0}%</p>
                        <p className="mt-1.5 text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wider">{getTranslation(appLanguage, 'reached')}</p>
                    </div>
                </div>
            </div>
        </article>

        <article className="rounded-3xl sm:rounded-4xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6 text-left" data-animate-card>
            <p className="text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-wider">{getTranslation(appLanguage, 'weeklySummary')}</p>
            <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-slate-900">{getTranslation(appLanguage, 'simpleOverview')}</h2>
            <div className="mt-5 space-y-3 text-base sm:text-lg leading-relaxed text-slate-700">
                {data?.takeaways?.map((item) => (
                    <p key={item}>• {item}</p>
                ))}
            </div>
            <div className="mt-6 rounded-2xl bg-teal-50 p-4 sm:p-5 text-sm sm:text-lg text-slate-700">
                <p className="font-bold text-slate-900">{getTranslation(appLanguage, 'summaryNote')}</p>
                <p className="mt-2 text-slate-600">{data?.note}</p>
            </div>
        </article>
    </section>
);

export default LedgerSummary;