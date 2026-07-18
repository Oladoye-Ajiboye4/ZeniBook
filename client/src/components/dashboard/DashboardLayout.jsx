import { LogOut, ShieldCheck, UserCircle2 } from 'lucide-react';
import BusinessProfileSelector from './BusinessProfileSelector';
import { useLanguage } from '../../../contexts/LanguageContext';

const DashboardLayout = ({ userName, userEmail, onLogout, children, heroBadge = 'ZeniBook / The AI Ledger', businesses = [], activeBusiness, setActiveBusiness, onBusinessRefresh }) => {
    const { currentLanguage, changeLanguage, t } = useLanguage();
    // Generate initials for the user avatar
    const userInitial = userName ? userName.charAt(0).toUpperCase() : 'T';

    return (
        <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900">
            {/* Sticky slim top navigation bar */}
            <header className="sticky top-0 z-30 w-full border-b border-slate-200 bg-white/90 shadow-sm backdrop-blur-xl">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    {/* Logo */}
                    <div className="flex items-center gap-2 sm:gap-6">
                        <div className="flex items-center gap-2 shrink-0">
                            <span className="inline-flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg sm:rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20">
                                <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" />
                            </span>
                            <span className="hidden sm:inline-block text-xl font-black tracking-tight text-indigo-600">ZeniBook</span>
                        </div>
                        
                        <div className="shrink min-w-0">
                            <BusinessProfileSelector 
                                businesses={businesses} 
                                activeBusiness={activeBusiness} 
                                setActiveBusiness={setActiveBusiness} 
                                onRefresh={onBusinessRefresh} 
                            />
                        </div>
                    </div>

                    {/* Right side options: Profile Info & Log out */}
                    <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                        {/* Language Selector */}
                        <div className="hidden sm:flex items-center gap-1 bg-slate-50 border border-slate-100 rounded-xl px-2 py-1.5 sm:px-3 sm:py-2">
                            <select 
                                value={currentLanguage} 
                                onChange={(e) => changeLanguage(e.target.value)}
                                className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer"
                            >
                                <option value="en">Eng</option>
                                <option value="pcm">Pidgin</option>
                                <option value="yo">Yoruba</option>
                            </select>
                        </div>
                        {/* Profile display: full details on desktop, avatar on mobile */}
                        <div className="flex items-center gap-2 rounded-lg sm:rounded-xl border border-slate-100 bg-slate-50 p-1 sm:px-3 sm:py-2">
                            <span className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-md sm:rounded-lg bg-indigo-100 font-bold text-indigo-700 text-xs sm:text-sm">
                                {userInitial}
                            </span>
                            <div className="hidden sm:flex flex-col text-left">
                                <p className="text-sm font-bold text-slate-900 leading-none">{userName || 'Trader'}</p>
                                <p className="text-xs text-slate-400 mt-0.5 leading-none">{userEmail || 'trader@zenibook.com'}</p>
                            </div>
                        </div>

                        {/* Large, touch-friendly logout button */}
                        <button
                            type="button"
                            onClick={onLogout}
                            title="Log out"
                            className="inline-flex min-h-9 sm:min-h-12 items-center justify-center gap-2 rounded-lg sm:rounded-xl bg-slate-900 p-2 sm:px-4 text-sm sm:text-base font-bold text-white transition hover:bg-slate-800 active:scale-95 cursor-pointer"
                        >
                            <LogOut className="h-4 w-4" />
                            <span className="hidden sm:inline">Log out</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Main content body */}
            <main className="flex-1 flex flex-col mx-auto w-full max-w-7xl px-4 pb-24 pt-4 sm:px-6 lg:px-8">
                {/* Greeting banner (accessible & clean) */}
                <div className="shrink-0 mb-6 mt-2 flex flex-col gap-1 text-left">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 sm:text-sm">{heroBadge}</p>
                    <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                        How is the market today, <span className="text-indigo-600">{userName || 'Trader'}</span>?
                    </h1>
                    <p className="text-sm text-slate-500 sm:text-base">Your money story is here, clear and easy to follow.</p>
                </div>

                {/* Subpage content */}
                <div className="flex-1 flex flex-col pb-2">{children}</div>
            </main>
        </div>
    );
};

export default DashboardLayout;
