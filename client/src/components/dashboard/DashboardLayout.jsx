import { LogOut, ShieldCheck, UserCircle2 } from 'lucide-react';

const DashboardLayout = ({ userName, userEmail, onLogout, children, heroBadge = 'ZeniBook / The AI Ledger' }) => (
    <div className="min-h-screen bg-[#f8fafc] px-4 pb-36 pt-4 text-slate-900 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
            <header className="rounded-[2rem] border border-slate-200 bg-white/90 p-4 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] backdrop-blur-xl sm:p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-start gap-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500 text-white">
                            <ShieldCheck className="h-7 w-7" />
                        </div>
                        <div>
                            <p className="text-lg font-semibold uppercase tracking-[0.22em] text-slate-500">{heroBadge}</p>
                            <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                                How market be today, {userName || 'Trader'}?
                            </h1>
                            <p className="mt-1 text-lg text-slate-600">Kábọ̀. Your money story dey here, soft-soft and clear.</p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="flex min-h-14 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-lg">
                            <UserCircle2 className="h-6 w-6 text-indigo-500" />
                            <div>
                                <p className="font-semibold text-slate-900">{userName || 'User'}</p>
                                <p className="text-base text-slate-500">{userEmail || 'Market trader account'}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onLogout}
                            className="inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl bg-slate-900 px-5 text-lg font-semibold text-white transition active:scale-95"
                        >
                            <LogOut className="h-5 w-5" />
                            Log Out
                        </button>
                    </div>
                </div>
            </header>

            <div className="pb-2">{children}</div>
        </div>
    </div>
);

export default DashboardLayout;