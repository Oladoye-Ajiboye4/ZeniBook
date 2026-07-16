import { useState, useMemo, useEffect } from 'react';
import { getTranslation } from '../../utils/translations';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
    LineChart, Line, AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import { Sparkles, Activity, PieChart as PieChartIcon, TrendingUp, BarChart2 } from 'lucide-react';
import axios from 'axios';
import { apiUrl } from '../../utils/api';
import { toast } from 'react-toastify';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

const LedgerSummary = ({ data, entries = [], tableId, businessId, appLanguage = 'en' }) => {
    const [chartType, setChartType] = useState('profit-loss');
    const [aiAnalysis, setAiAnalysis] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    // Prepare chart data
    const chartData = useMemo(() => {
        if (!entries || entries.length === 0) return [];
        
        // Group by date
        const grouped = entries.reduce((acc, entry) => {
            const date = entry.time;
            if (!acc[date]) {
                acc[date] = { date, sales: 0, expenses: 0, profit: 0 };
            }
            if (entry.type === 'sale') acc[date].sales += Number(entry.amount) || 0;
            if (entry.type === 'expense') acc[date].expenses += Number(entry.amount) || 0;
            acc[date].profit = acc[date].sales - acc[date].expenses;
            return acc;
        }, {});

        return Object.values(grouped).sort((a, b) => new Date(a.date) - new Date(b.date));
    }, [entries]);

    const pieData = useMemo(() => {
        if (!entries || entries.length === 0) return [];
        
        const expenses = entries.filter(e => e.type === 'expense');
        const grouped = expenses.reduce((acc, entry) => {
            const item = entry.title || 'Unknown';
            acc[item] = (acc[item] || 0) + (Number(entry.amount) || 0);
            return acc;
        }, {});

        return Object.entries(grouped).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 7); // top 7
    }, [entries]);

    const runAiAnalysis = async () => {
        if (!tableId) return toast.error("Please select a table to analyze.");
        setIsAnalyzing(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(apiUrl('analyze-ledger'), {
                tableId,
                businessId
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.status === 200) {
                setAiAnalysis(res.data.analysis);
                toast.success('Analysis complete!');
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Failed to analyze ledger data');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const renderChart = () => {
        if (chartData.length === 0) {
            return <div className="flex h-64 items-center justify-center text-slate-400">No data available for charts</div>;
        }

        switch (chartType) {
            case 'profit-loss':
                return (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} tickFormatter={(val) => `₦${val.toLocaleString()}`} />
                            <RechartsTooltip cursor={{fill: '#f1f5f9'}} formatter={(value) => `₦${value.toLocaleString()}`} />
                            <Legend wrapperStyle={{paddingTop: '20px'}} />
                            <Bar dataKey="sales" name="Sales" fill="#2dd4bf" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                );
            case 'trend':
                return (
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} tickFormatter={(val) => `₦${val.toLocaleString()}`} />
                            <RechartsTooltip formatter={(value) => `₦${value.toLocaleString()}`} />
                            <Legend wrapperStyle={{paddingTop: '20px'}} />
                            <Line type="monotone" dataKey="sales" name="Sales Trend" stroke="#2dd4bf" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
                            <Line type="monotone" dataKey="expenses" name="Expenses Trend" stroke="#f43f5e" strokeWidth={3} dot={{r: 4}} />
                        </LineChart>
                    </ResponsiveContainer>
                );
            case 'growth':
                return (
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} tickFormatter={(val) => `₦${val.toLocaleString()}`} />
                            <RechartsTooltip formatter={(value) => `₦${value.toLocaleString()}`} />
                            <Legend wrapperStyle={{paddingTop: '20px'}} />
                            <Area type="monotone" dataKey="profit" name="Net Profit Growth" stroke="#6366f1" fill="#818cf8" fillOpacity={0.3} />
                        </AreaChart>
                    </ResponsiveContainer>
                );
            case 'composition':
                return (
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={100}
                                fill="#8884d8"
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <RechartsTooltip formatter={(value) => `₦${value.toLocaleString()}`} />
                            <Legend wrapperStyle={{paddingTop: '20px'}} />
                        </PieChart>
                    </ResponsiveContainer>
                );
            default:
                return null;
        }
    };

    return (
        <section className="space-y-6">
            {/* Visual Reports */}
            <article className="rounded-3xl sm:rounded-4xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6 text-left">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                    <div>
                        <p className="text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-wider">Visual Reports</p>
                        <h2 className="mt-2 text-2xl sm:text-3xl font-black tracking-tight text-slate-900">Analytics Dashboard</h2>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                        <button onClick={() => setChartType('profit-loss')} className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-bold transition ${chartType === 'profit-loss' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                            <BarChart2 className="w-4 h-4" /> Profit vs Loss
                        </button>
                        <button onClick={() => setChartType('trend')} className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-bold transition ${chartType === 'trend' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                            <Activity className="w-4 h-4" /> Trend
                        </button>
                        <button onClick={() => setChartType('growth')} className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-bold transition ${chartType === 'growth' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                            <TrendingUp className="w-4 h-4" /> Growth
                        </button>
                        <button onClick={() => setChartType('composition')} className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-bold transition ${chartType === 'composition' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                            <PieChartIcon className="w-4 h-4" /> Expenses
                        </button>
                    </div>
                </div>

                <div className="mt-4">
                    {renderChart()}
                </div>
            </article>

            {/* AI Business Analyst */}
            <article className="rounded-3xl sm:rounded-4xl border border-indigo-100 bg-linear-to-b from-indigo-50/50 to-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.3)] sm:p-6 text-left">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-indigo-100 pb-5">
                    <div>
                        <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
                            <Sparkles className="w-3.5 h-3.5" />
                            Gemma 4 Analyst
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">AI Business Insights</h2>
                        <p className="mt-1 text-slate-600 text-sm sm:text-base">Get 100% accurate, data-driven analysis and growth suggestions based on this table's ledger entries.</p>
                    </div>
                    <button 
                        onClick={runAiAnalysis}
                        disabled={isAnalyzing || entries.length === 0}
                        className="inline-flex h-11 sm:h-12 items-center justify-center gap-2 rounded-xl sm:rounded-2xl bg-indigo-600 px-6 text-sm sm:text-base font-bold text-white transition hover:bg-indigo-700 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                    >
                        {isAnalyzing ? (
                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        ) : (
                            <Sparkles className="h-5 w-5" />
                        )}
                        {aiAnalysis ? 'Refresh Analysis' : 'Analyze Data'}
                    </button>
                </div>

                {aiAnalysis ? (
                    <div className="mt-6 space-y-6">
                        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-indigo-100 shadow-sm">
                            <h3 className="font-bold text-indigo-900 text-lg mb-2">Financial Overview</h3>
                            <p className="text-slate-700 leading-relaxed">{aiAnalysis.overview}</p>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-6">
                            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
                                <h3 className="font-bold text-slate-900 text-lg mb-4 flex items-center gap-2">
                                    <Activity className="w-5 h-5 text-rose-500" />
                                    Key Insights
                                </h3>
                                <ul className="space-y-3">
                                    {(aiAnalysis.insights || []).map((insight, idx) => (
                                        <li key={idx} className="flex gap-3 text-slate-700 leading-relaxed text-sm sm:text-base">
                                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0 mt-2"></span>
                                            {insight}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            
                            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
                                <h3 className="font-bold text-slate-900 text-lg mb-4 flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5 text-teal-500" />
                                    Growth Guidance
                                </h3>
                                <ul className="space-y-3">
                                    {(aiAnalysis.growthSuggestions || []).map((suggestion, idx) => (
                                        <li key={idx} className="flex gap-3 text-slate-700 leading-relaxed text-sm sm:text-base">
                                            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shrink-0 mt-2"></span>
                                            {suggestion}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="mt-6 flex flex-col items-center justify-center py-10 bg-white/50 rounded-2xl border border-dashed border-indigo-200">
                        <Sparkles className="w-10 h-10 text-indigo-200 mb-3" />
                        <p className="text-slate-500 font-medium text-center">Click "Analyze Data" to generate professional insights</p>
                        {entries.length === 0 && <p className="text-rose-400 text-sm mt-2 font-medium">Add some entries to this table first.</p>}
                    </div>
                )}
            </article>
        </section>
    );
};

export default LedgerSummary;