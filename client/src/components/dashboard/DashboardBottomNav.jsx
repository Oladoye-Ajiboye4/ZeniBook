import { createElement } from 'react';
import { BarChart3, House, PlusCircle, ScrollText } from 'lucide-react';

const items = [
    { id: 'home', label: 'Home', icon: House },
    { id: 'create', label: 'Compose', icon: PlusCircle },
    { id: 'history', label: 'History', icon: ScrollText },
    { id: 'summary', label: 'Summary', icon: BarChart3 },
];

const DashboardBottomNav = ({ activeTab, onChange }) => (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/92 px-3 pb-3 pt-2 backdrop-blur-xl">
        <div className="mx-auto grid max-w-3xl grid-cols-4 gap-2">
            {items.map((item) => {
                const active = activeTab === item.id;

                return (
                    <button
                        key={item.id}
                        type="button"
                        onClick={() => onChange(item.id)}
                        className={`flex min-h-14 flex-col items-center justify-center rounded-2xl border px-1 sm:px-2 py-1.5 sm:py-2 text-[10px] sm:text-sm font-semibold transition active:scale-95 ${active
                            ? 'border-indigo-500 bg-indigo-500 text-white shadow-[0_14px_24px_-16px_rgba(99,102,241,0.85)]'
                            : 'border-slate-200 bg-white text-slate-600'
                            }`}
                    >
                        {createElement(item.icon, { className: 'h-5 w-5 sm:h-6 sm:w-6' })}
                        <span className="mt-1 leading-none">{item.label}</span>
                    </button>
                );
            })}
        </div>
    </nav>
);

export default DashboardBottomNav;