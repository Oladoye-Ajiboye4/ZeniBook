const ringStyle = (percent, color) => ({
    background: `conic-gradient(${color} ${percent}%, #e2e8f0 ${percent}% 100%)`,
});

const LedgerSummary = ({ data }) => (
    <section className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <article className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6" data-animate-card>
            <p className="text-lg font-semibold uppercase tracking-[0.18em] text-slate-500">Monthly Target</p>
            <div className="mt-5 flex items-center justify-center">
                <div className="flex h-56 w-56 items-center justify-center rounded-full p-4" style={ringStyle(data.targetPercent, '#2dd4bf')}>
                    <div className="flex h-40 w-40 flex-col items-center justify-center rounded-full bg-white text-center shadow-inner">
                        <p className="text-5xl font-black text-slate-900">{data.targetPercent}%</p>
                        <p className="mt-2 text-lg text-slate-600">Target hit</p>
                    </div>
                </div>
            </div>
        </article>

        <article className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6" data-animate-card>
            <p className="text-lg font-semibold uppercase tracking-[0.18em] text-slate-500">Market Gist for This Week</p>
            <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">Plain talk summary</h2>
            <div className="mt-5 space-y-4 text-lg leading-relaxed text-slate-700">
                {data.takeaways.map((item) => (
                    <p key={item}>• {item}</p>
                ))}
            </div>
            <div className="mt-6 rounded-[1.75rem] bg-teal-50 p-5 text-lg text-slate-700">
                <p className="font-semibold text-slate-900">Money pulse</p>
                <p className="mt-2">{data.note}</p>
            </div>
        </article>
    </section>
);

export default LedgerSummary;