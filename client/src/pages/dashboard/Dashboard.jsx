import { useEffect, useState } from 'react'
import { ToastContainer, toast, Bounce } from 'react-toastify';
import { useNavigate } from 'react-router';
import axios from 'axios';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import DashboardHome from '../../components/dashboard/DashboardHome';
import CreateLedgerPanel from '../../components/dashboard/CreateLedgerPanel';
import LedgerHistory from '../../components/dashboard/LedgerHistory';
import LedgerSummary from '../../components/dashboard/LedgerSummary';
import DashboardBottomNav from '../../components/dashboard/DashboardBottomNav';
import { apiUrl } from '../../utils/api';
import { getTranslation } from '../../utils/translations';

const Dashboard = () => {
  const dashboardUrl = apiUrl('getDashboard');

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
  
  const [dashboardData, setDashboardData] = useState({
    stats: { balance: 0, sales: 0, expenses: 0, weeklyTarget: 0, mood: '', moodNote: '' },
    summaryData: { targetPercent: 0, takeaways: [], note: '' },
    entries: []
  });

  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      toast.error('No token found. Please sign in again.', {
        position: "top-center",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: true,
        theme: "light",
        transition: Bounce,
      });
      setTimeout(() => navigate('/signin'), 1500);
      return;
    }

    axios.get(dashboardUrl, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then((result) => {
        if (result.status === 200) {
          setUser((current) => ({ ...current, ...result.data.user }));
          
          if (result.data.stats) {
              setDashboardData({
                  stats: result.data.stats,
                  summaryData: result.data.summaryData,
                  entries: result.data.entries
              });
          }
          
          setLoading(false);
          toast.success(`Welcome ${result.data.user?.username || 'User'}!`, {
            position: "top-center",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: false,
            pauseOnHover: true,
            draggable: true,
            theme: "light",
            transition: Bounce,
          });

        } else if (result.status === 401 || result.status === 500 || result.status === 404) {
          setLoading(false);
          toast.error(result.data.message, {
            position: "top-center",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: false,
            pauseOnHover: true,
            draggable: true,
            theme: "light",
            transition: Bounce,
          });
        } else {
          setLoading(false);
          toast.error('Unexpected server response. Try again later', {
            position: "top-center",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: false,
            pauseOnHover: true,
            draggable: true,
            theme: "light",
            transition: Bounce,
          });
        }
      })
      .catch((error) => {
        setLoading(false);
        toast.error(error?.response?.data?.message || 'Failed to fetch dashboard data', {
          position: "top-center",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: false,
          pauseOnHover: true,
          draggable: true,
          theme: "light",
          transition: Bounce,
        });
      })

  }, [dashboardUrl, navigate])

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Logged out successfully!', {
      position: "top-center",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: true,
      theme: "light",
      transition: Bounce,
    });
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
      return <CreateLedgerPanel />;
    }

    if (activeTab === 'history') {
      return <LedgerHistory entries={dashboardData.entries} appLanguage={appLanguage} />;
    }

    if (activeTab === 'summary') {
      return <LedgerSummary data={dashboardData.summaryData} appLanguage={appLanguage} />;
    }

    return <DashboardHome stats={dashboardData.stats} appLanguage={appLanguage} />;
  };

  return (
    <>
      <DashboardLayout userName={fallbackUser.username || fallbackUser.name} userEmail={fallbackUser.email} onLogout={handleLogout} appLanguage={appLanguage} setAppLanguage={setAppLanguage}>
        <div className="">{screen()}</div>
      </DashboardLayout>
      <DashboardBottomNav activeTab={activeTab} onChange={setActiveTab} />
      <ToastContainer position="top-center" theme="light" transition={Bounce} />
    </>
  )
}

export default Dashboard