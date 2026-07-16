import { useState } from 'react';
import { Briefcase, Plus, Check } from 'lucide-react';
import axios from 'axios';
import { toast, Bounce } from 'react-toastify';
import { apiUrl } from '../../utils/api';

const BusinessProfileSelector = ({ businesses, activeBusiness, setActiveBusiness, onRefresh }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [newBusinessName, setNewBusinessName] = useState('');
    const [newIndustry, setNewIndustry] = useState('');

    const handleCreateBusiness = async (e) => {
        e.preventDefault();
        if (!newBusinessName) return;

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(apiUrl('business-profiles'), {
                name: newBusinessName,
                industry: newIndustry || 'General'
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.status === 201) {
                toast.success('Business Profile created!');
                setIsCreating(false);
                setNewBusinessName('');
                setNewIndustry('');
                onRefresh(res.data.profile._id); // Refresh and select new
                setIsOpen(false);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create business profile');
        }
    };

    const activeProfileName = businesses?.find(b => b._id === activeBusiness)?.name || 'Default Business';

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm transition hover:bg-slate-50 cursor-pointer"
            >
                <Briefcase className="h-4 w-4 text-indigo-600" />
                <span className="text-sm font-bold text-slate-800 max-w-[120px] truncate">{activeProfileName}</span>
            </button>

            {isOpen && (
                <div className="absolute top-full mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl z-50">
                    <div className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-slate-400">Your Businesses</div>
                    
                    <div className="flex flex-col gap-1 max-h-48 overflow-y-auto">
                        {businesses.map((b) => (
                            <button
                                key={b._id}
                                onClick={() => {
                                    setActiveBusiness(b._id);
                                    setIsOpen(false);
                                }}
                                className={`flex items-center justify-between rounded-lg px-2 py-2 text-left text-sm font-semibold transition cursor-pointer ${
                                    activeBusiness === b._id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-100'
                                }`}
                            >
                                <span className="truncate">{b.name}</span>
                                {activeBusiness === b._id && <Check className="h-4 w-4" />}
                            </button>
                        ))}
                    </div>

                    <hr className="my-2 border-slate-100" />
                    
                    {!isCreating ? (
                        <button
                            onClick={() => setIsCreating(true)}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-bold text-indigo-600 transition hover:bg-indigo-50 cursor-pointer"
                        >
                            <Plus className="h-4 w-4" /> Add Business
                        </button>
                    ) : (
                        <form onSubmit={handleCreateBusiness} className="flex flex-col gap-2 p-1">
                            <input
                                type="text"
                                placeholder="Business Name"
                                value={newBusinessName}
                                onChange={(e) => setNewBusinessName(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Industry (optional)"
                                value={newIndustry}
                                onChange={(e) => setNewIndustry(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                            />
                            <div className="flex gap-2">
                                <button type="button" onClick={() => setIsCreating(false)} className="flex-1 rounded-lg bg-slate-100 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-200 cursor-pointer">Cancel</button>
                                <button type="submit" className="flex-1 rounded-lg bg-indigo-600 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer">Save</button>
                            </div>
                        </form>
                    )}
                </div>
            )}
        </div>
    );
};

export default BusinessProfileSelector;
