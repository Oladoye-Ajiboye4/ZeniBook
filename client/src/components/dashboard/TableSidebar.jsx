import { useState } from 'react';
import { FileText, Plus, Edit2, Check } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { apiUrl } from '../../utils/api';

const TableSidebar = ({ tables, activeTable, setActiveTable, activeBusiness, onRefresh }) => {
    const [isEditing, setIsEditing] = useState(null);
    const [editName, setEditName] = useState('');
    const [isOpenMobile, setIsOpenMobile] = useState(false);

    const handleCreateTable = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(apiUrl('table-sessions'), {
                name: 'New Ledger Table',
                businessId: activeBusiness
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.status === 201) {
                toast.success('New table created');
                onRefresh(res.data.table._id);
                setIsOpenMobile(false);
            }
        } catch (error) {
            toast.error('Failed to create table');
        }
    };

    const handleUpdateTable = async (tableId) => {
        if (!editName) return setIsEditing(null);
        try {
            const token = localStorage.getItem('token');
            await axios.put(apiUrl(`table-sessions/${tableId}`), {
                name: editName
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            toast.success('Table renamed');
            setIsEditing(null);
            onRefresh(activeTable); // keep active table
        } catch (error) {
            toast.error('Failed to rename table');
        }
    };

    return (
        <div className="w-full sm:w-64 shrink-0 bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-4 shadow-sm sm:h-[600px] h-auto">
            {/* Mobile Header / Toggle */}
            <div className="flex sm:hidden items-center justify-between">
                <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-indigo-600" />
                    <span className="font-bold text-slate-800 text-sm truncate max-w-[150px]">
                        {tables?.find(t => t._id === activeTable)?.name || 'Select a table'}
                    </span>
                </div>
                <button 
                    onClick={() => setIsOpenMobile(!isOpenMobile)}
                    className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-200 transition"
                >
                    {isOpenMobile ? 'Hide' : 'Switch'}
                </button>
            </div>

            <div className={`flex-col gap-4 ${isOpenMobile ? 'flex' : 'hidden'} sm:flex h-full max-h-[400px] sm:max-h-full`}>
                <button
                    onClick={handleCreateTable}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-indigo-700 cursor-pointer shrink-0"
                >
                    <Plus className="h-5 w-5" /> New Table
                </button>
                
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 shrink-0">Previous Tables</div>
                
                <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1 min-h-0">
                    {tables?.map(table => (
                        <div 
                            key={table._id}
                            className={`group relative flex flex-col gap-1 rounded-xl p-3 border transition cursor-pointer shrink-0 ${
                                activeTable === table._id 
                                    ? 'border-indigo-200 bg-indigo-50 shadow-sm' 
                                    : 'border-transparent hover:bg-slate-50'
                            }`}
                            onClick={() => {
                                if (isEditing !== table._id) {
                                    setActiveTable(table._id);
                                    setIsOpenMobile(false);
                                }
                            }}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 overflow-hidden">
                                    <FileText className={`h-4 w-4 shrink-0 ${activeTable === table._id ? 'text-indigo-600' : 'text-slate-400'}`} />
                                    {isEditing === table._id ? (
                                        <input 
                                            type="text" 
                                            autoFocus
                                            value={editName}
                                            onChange={(e) => setEditName(e.target.value)}
                                            onBlur={() => handleUpdateTable(table._id)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleUpdateTable(table._id)}
                                            className="w-full bg-white px-1 py-0.5 text-sm font-semibold outline-none border border-indigo-300 rounded"
                                        />
                                    ) : (
                                        <span className={`truncate text-sm font-bold ${activeTable === table._id ? 'text-indigo-900' : 'text-slate-700'}`}>
                                            {table.name}
                                        </span>
                                    )}
                                </div>
                                
                                {!isEditing && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setIsEditing(table._id);
                                            setEditName(table.name);
                                        }}
                                        className={`shrink-0 rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 ${activeTable === table._id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition`}
                                    >
                                        <Edit2 className="h-3 w-3" />
                                    </button>
                                )}
                            </div>
                            <span className="text-[10px] font-medium text-slate-400 ml-6">
                                {new Date(table.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                    ))}
                    
                    {(!tables || tables.length === 0) && (
                        <div className="text-center text-sm text-slate-400 py-4">No tables found</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TableSidebar;
