import { useEffect, useState, useCallback } from 'react'
import { ToastContainer, toast, Bounce } from 'react-toastify';
import { useNavigate } from 'react-router';
import axios from 'axios';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DashboardHome from '../../components/dashboard/DashboardHome';
import CreateLedgerPanel from '../../components/dashboard/CreateLedgerPanel';
import LedgerHistory from '../../components/dashboard/LedgerHistory';
import LedgerSummary from '../../components/dashboard/LedgerSummary';
import DashboardBottomNav from '../../components/dashboard/DashboardBottomNav';
import TableSidebar from '../../components/dashboard/TableSidebar';
import { apiUrl } from '../../utils/api';
import { getTranslation } from '../../utils/translations';

const Dashboard = () => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || {};
    } catch {
      return {};
    }
  })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('home')
  const [appLanguage, setAppLanguage] = useState('en')
  
  const [businesses, setBusinesses] = useState([])
  const [activeBusiness, setActiveBusiness] = useState(null)
  const [tables, setTables] = useState([])
  const [activeTable, setActiveTable] = useState(null)

  const [dashboardData, setDashboardData] = useState({
    stats: { balance: 0, sales: 0, expenses: 0, weeklyTarget: 0, mood: '', moodNote: '' },
    summaryData: { targetPercent: 0, takeaways: [], note: '' },
    entries: []
  });

  const navigate = useNavigate()

  const fetchDashboard = useCallback(async (bId, tId) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    let url = apiUrl('getDashboard');
    const params = new URLSearchParams();
    if (bId) params.append('businessId', bId);
    if (tId) params.append('tableId', tId);
    if (params.toString()) url += `?${params.toString()}`;

    try {
      const result = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
      if (result.status === 200) {
        setUser((current) => ({ ...current, ...result.data.user }));
        if (result.data.stats) {
            setDashboardData({
                stats: result.data.stats,
                summaryData: result.data.summaryData,
                entries: result.data.entries
            });
        }
      }
    } catch (error) {
       console.error(error);
    }
  }, []);

  const fetchInitialData = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/signin');
      return;
    }
    
    setLoading(true);
    try {
      // Ensure backend creates default if empty by calling getDashboard first
      await fetchDashboard();
      
      const bRes = await axios.get(apiUrl('business-profiles'), { headers: { Authorization: `Bearer ${token}` } });
      const fetchedBusinesses = bRes.data.profiles || [];
      setBusinesses(fetchedBusinesses);
      
      let initialActiveBusiness = null;
      if (fetchedBusinesses.length > 0) {
         const def = fetchedBusinesses.find(b => b.isDefault) || fetchedBusinesses[0];
         initialActiveBusiness = def._id;
         setActiveBusiness(def._id);
      }

      if (initialActiveBusiness) {
         const tRes = await axios.get(apiUrl(`table-sessions?businessId=${initialActiveBusiness}`), { headers: { Authorization: `Bearer ${token}` } });
         const fetchedTables = tRes.data.tables || [];
         setTables(fetchedTables);
         
         if (fetchedTables.length > 0) {
            setActiveTable(fetchedTables[0]._id);
            // Fetch dashboard stats for this specific table
            await fetchDashboard(initialActiveBusiness, fetchedTables[0]._id);
         }
      }
    } catch (error) {
       console.error('Initial load failed', error);
    } finally {
       setLoading(false);
    }
  }, [fetchDashboard, navigate]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  // When activeBusiness changes, load its tables
  useEffect(() => {
     if (!activeBusiness) return;
     const token = localStorage.getItem('token');
     axios.get(apiUrl(`table-sessions?businessId=${activeBusiness}`), { headers: { Authorization: `Bearer ${token}` } })
       .then(res => {
          const tbs = res.data.tables || [];
          setTables(tbs);
          if (tbs.length > 0) {
             setActiveTable(tbs[0]._id);
          } else {
             setActiveTable(null);
          }
       });
  }, [activeBusiness]);

  // When activeTable changes, load dashboard for that table
  useEffect(() => {
      if (activeBusiness && activeTable) {
         fetchDashboard(activeBusiness, activeTable);
      }
  }, [activeTable, activeBusiness, fetchDashboard]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Logged out successfully!');
    setTimeout(() => navigate('/signin'), 1000);
  };

  if (loading) {
    return (
      <div className='min-h-screen w-full bg-[radial-gradient(90rem_90rem_at_10%_10%,rgba(251,191,36,0.22),transparent_45%),radial-gradient(70rem_70rem_at_90%_0%,rgba(244,63,94,0.18),transparent_40%),linear-gradient(135deg,#fff7ed_0%,#fff_40%,#fef3c7_100%)] flex items-center justify-center'>
        <div className='text-center space-y-4'>
          <div className='animate-spin rounded-full h-16 w-16 border-4 border-amber-200 border-t-amber-700 mx-auto'></div>
          <p className='text-amber-900 font-semibold'>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const fallbackUser = user || {};

  const screen = () => {
    if (activeTab === 'create') {
      return <CreateLedgerPanel 
               businessId={activeBusiness} 
               tableId={activeTable} 
               existingEntries={dashboardData.entries}
               onEntrySaved={() => fetchDashboard(activeBusiness, activeTable)} 
             />;
    }

    if (activeTab === 'history') {
      return <LedgerHistory entries={dashboardData.entries} appLanguage={appLanguage} activeTableName={tables.find(t => t._id === activeTable)?.name} />;
    }

    if (activeTab === 'summary') {
      return <LedgerSummary 
                data={dashboardData.summaryData} 
                entries={dashboardData.entries}
                tableId={activeTable}
                businessId={activeBusiness}
                appLanguage={appLanguage} 
             />;
    }

    return <DashboardHome stats={dashboardData.stats} appLanguage={appLanguage} />;
  };

  return (
    <>
      <DashboardLayout 
          userName={fallbackUser.username || fallbackUser.name} 
          userEmail={fallbackUser.email} 
          onLogout={handleLogout} 
          appLanguage={appLanguage} 
          setAppLanguage={setAppLanguage}
          businesses={businesses}
          activeBusiness={activeBusiness}
          setActiveBusiness={setActiveBusiness}
          onBusinessRefresh={fetchInitialData}
      >
        <div className="flex flex-col sm:flex-row gap-6 w-full">
            <TableSidebar 
                tables={tables}
                activeTable={activeTable}
                setActiveTable={setActiveTable}
                activeBusiness={activeBusiness}
                onRefresh={(newTableId) => {
                    const token = localStorage.getItem('token');
                    axios.get(apiUrl(`table-sessions?businessId=${activeBusiness}`), { headers: { Authorization: `Bearer ${token}` } })
                        .then(res => {
                            setTables(res.data.tables || []);
                            if (newTableId) setActiveTable(newTableId);
                        });
                }}
            />
            <div className="flex-1 w-full min-w-0">
                {screen()}
            </div>
        </div>
      </DashboardLayout>
      <DashboardBottomNav activeTab={activeTab} onChange={setActiveTab} />
      <ToastContainer position="top-center" theme="light" transition={Bounce} />
    </>
  )
}

export default Dashboard