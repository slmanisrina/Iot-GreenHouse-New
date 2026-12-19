import React, { useState, useEffect, useRef } from 'react';
import Login from './Login';
import OverviewPage from './pages/OverviewPage';
import StatistikPage from './pages/StatistikPage';
import WebcamPage from './pages/WebcamPage';
import PengaturanPage from './pages/PengaturanPage';
import {
  LayoutGrid,
  BarChart2,
  Camera,
  Settings,
  Bell,
  Leaf,
  Menu,
  LogOut,
  AlertTriangle,
  CheckCheck,
  X,
} from 'lucide-react';

const API_BASE = 'http://localhost:5000';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('Overview');
  const [chartRange, setChartRange] = useState('1d');

  // State dari API Backend
  const [latestData, setLatestData] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [historyData, setHistoryData] = useState([]);
  const [systemStatus, setSystemStatus] = useState({
    online: true,
    title: 'Sistem Online',
    message: 'Semua sensor berfungsi dengan baik.',
    last_sync: '10:32:18',
  });
  const [webcam, setWebcam] = useState({
    camera_name: 'Kamera 01',
    is_connected: false,
    resolution: '1920 x 1080',
    fps: 0,
    message: 'Webcam belum terhubung',
  });

  // State Notifikasi Lonceng
  const [notifications, setNotifications] = useState([]);
  const [notifCount, setNotifCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  // State User Login
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('gh_user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogout = () => {
    localStorage.removeItem('gh_user');
    setUser(null);
  };

  const fetchAllData = async () => {
    try {
      const [resLatest, resHistory, resStatus, resWebcam, resNotif] =
        await Promise.all([
          fetch(`${API_BASE}/api/sensors/latest`).then((r) => r.json()),
          fetch(`${API_BASE}/api/sensors/history?limit=10`).then((r) => r.json()),
          fetch(`${API_BASE}/api/system/status`).then((r) => r.json()),
          fetch(`${API_BASE}/api/webcam`).then((r) => r.json()),
          fetch(`${API_BASE}/api/notifications`).then((r) => r.json()),
        ]);

      if (resLatest?.cards) setLatestData(resLatest);
      if (resHistory?.data) setHistoryData(resHistory.data);
      if (resStatus) setSystemStatus(resStatus);
      if (resWebcam) setWebcam(resWebcam);

      if (Array.isArray(resNotif?.data) && resNotif.data.length > 0) {
        setNotifications(resNotif.data);
        setNotifCount(resNotif.count ?? resNotif.data.length);
      } else if (typeof resNotif?.count === 'number' && resNotif.count > 0) {
        setNotifCount(resNotif.count);
        setNotifications([
          {
            id: 1,
            title: 'Peringatan Batas Sensor',
            message: 'Terdeteksi pembacaan sensor di luar rentang optimal.',
            time: resLatest?.last_update || 'Baru saja',
            type: 'warning',
          },
        ]);
      } else {
        setNotifications([]);
        setNotifCount(0);
      }
    } catch (err) {
      console.error('Gagal mengambil data dari backend:', err);
    }
  };

  const fetchChart = async (range) => {
    try {
      const res = await fetch(`${API_BASE}/api/sensors/chart?range=${range}`);
      const json = await res.json();
      if (json?.data) setChartData(json.data);
    } catch (err) {
      console.error('Gagal mengambil data grafik:', err);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchAllData();
    const interval = setInterval(fetchAllData, 5000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    fetchChart(chartRange);
  }, [chartRange, user]);

  // Tutup dropdown notifikasi jika klik di luar area lonceng
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) {
    return <Login onLoginSuccess={(loggedInUser) => setUser(loggedInUser)} />;
  }

  const handleExportCSV = () => {
    window.open(`${API_BASE}/api/sensors/export`, '_blank');
  };

  const handleMarkAllRead = () => {
    setNotifCount(0);
  };

  const todayText = new Date()
    .toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    .toUpperCase();

  const menuItems = [
    { name: 'Overview', icon: LayoutGrid },
    { name: 'Statistik', icon: BarChart2 },
    { name: 'Webcam', icon: Camera },
    { name: 'Pengaturan', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex bg-[#f6f8f7]">
      {/* SIDEBAR */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-white border-r border-slate-200/80 flex flex-col justify-between transition-all duration-200 shrink-0`}
      >
        <div className="p-4">
          {/* Logo */}
          <div
            className={`flex items-center ${
              sidebarOpen ? 'gap-3 px-2' : 'justify-center'
            } py-2 mb-4`}
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
              <Leaf className="w-5 h-5" />
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="font-bold text-slate-800 text-base leading-tight">
                  GH Monitor
                </h1>
                <p className="text-[10px] tracking-widest text-slate-400 font-semibold">
                  SMART GREENHOUSE
                </p>
              </div>
            )}
          </div>

          {/* Tombol Toggle Sidebar */}
          <div className={`mb-6 flex ${sidebarOpen ? 'w-full' : 'justify-center'}`}>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              title={sidebarOpen ? 'Tutup sidebar' : 'Buka sidebar'}
              className={
                sidebarOpen
                  ? 'w-full flex items-center justify-start gap-3 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition cursor-pointer'
                  : 'w-11 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition cursor-pointer'
              }
            >
              <Menu className="w-4 h-4 shrink-0 text-slate-500" />
              {sidebarOpen && <span>Tutup sidebar</span>}
            </button>
          </div>

          {/* Navigasi Menu */}
          <nav
            className={`flex flex-col ${
              sidebarOpen ? 'space-y-1.5' : 'items-center space-y-3'
            }`}
          >
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeMenu === item.name;

              if (!sidebarOpen) {
                return (
                  <button
                    key={item.name}
                    onClick={() => setActiveMenu(item.name)}
                    title={item.name}
                    className={`w-11 h-10 rounded-xl flex items-center justify-center transition cursor-pointer ${
                      isActive
                        ? 'bg-[#e8f3ee] text-[#1e6043] border border-[#c6e2d5]'
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              }

              return (
                <button
                  key={item.name}
                  onClick={() => setActiveMenu(item.name)}
                  className={`w-full flex items-center justify-start gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                    isActive
                      ? 'bg-[#e8f3ee] text-[#1e6043] font-semibold border-l-4 border-[#1e6043]'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Status Sistem Online */}
        {sidebarOpen && (
          <div className="p-4">
            <div className="p-4 rounded-2xl bg-[#f1f7f4] border border-[#dcebe4]">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    systemStatus.online ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
                <span className="text-sm font-semibold text-slate-800">
                  {systemStatus.title}
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed mb-3">
                {systemStatus.message}
              </p>
              <div className="w-full h-1 bg-emerald-100 rounded-full overflow-hidden">
                <div
                  className={`h-full ${
                    systemStatus.online ? 'bg-emerald-500 w-full' : 'bg-rose-500 w-1/3'
                  }`}
                />
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER */}
        <header className="bg-white/80 backdrop-blur border-b border-slate-200/70 px-8 py-4 flex flex-wrap items-center justify-between gap-4 relative z-30">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-slate-400">
              {todayText}
            </p>
            <h2 className="text-xl font-bold text-slate-800">
              Halo, {user.name}!
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-600 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live update</span>
              <span className="font-bold text-slate-800">
                {latestData?.last_update || systemStatus.last_sync}
              </span>
            </div>

            {/* TOMBOL LONCENG + DROPDOWN NOTIFIKASI */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                title="Notifikasi"
                className={`relative p-2.5 rounded-xl border transition cursor-pointer ${
                  notifOpen
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Bell className="w-4 h-4" />
                {notifCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">
                        Notifikasi Sistem
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        {notifCount > 0
                          ? `${notifCount} peringatan aktif`
                          : 'Semua kondisi normal'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {notifCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          title="Tandai semua dibaca"
                          className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          <span>Dibaca</span>
                        </button>
                      )}
                      <button
                        onClick={() => setNotifOpen(false)}
                        className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length > 0 ? (
                      notifications.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          className="p-3.5 hover:bg-slate-50 flex items-start gap-3"
                        >
                          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                            <AlertTriangle className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-800">
                              {item.title || 'Peringatan Sensor'}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                              {item.message || item.pesan}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-1">
                              {item.time || item.waktu || 'Hari ini'}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="py-8 px-4 text-center">
                        <p className="text-xs font-semibold text-slate-600">
                          Tidak ada notifikasi baru
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Semua 8 sensor berada dalam batas optimal.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 pl-2">
              <div className="w-9 h-9 rounded-full bg-[#1e563c] text-white font-bold text-xs flex items-center justify-center">
                {user.name?.slice(0, 2).toUpperCase() || 'AD'}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-800">{user.name}</p>
                <p className="text-[11px] text-slate-400">{user.role}</p>
              </div>
              <button
                onClick={handleLogout}
                title="Keluar"
                className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* AREA HALAMAN YANG BERGANTI SESUAI MENU SIDEBAR */}
        <main className="p-8 max-w-[1440px] w-full mx-auto flex-1">
          {activeMenu === 'Overview' && (
            <OverviewPage
              latestData={latestData}
              chartData={chartData}
              chartRange={chartRange}
              setChartRange={setChartRange}
              webcam={webcam}
              historyData={historyData}
              onExportCSV={handleExportCSV}
              onGoToWebcam={() => setActiveMenu('Webcam')}
            />
          )}

          {activeMenu === 'Statistik' && (
            <StatistikPage
              latestData={latestData}
              chartData={chartData}
              chartRange={chartRange}
              setChartRange={setChartRange}
              historyData={historyData}
              onExportCSV={handleExportCSV}
            />
          )}

          {activeMenu === 'Webcam' && <WebcamPage webcam={webcam} />}

          {activeMenu === 'Pengaturan' && <PengaturanPage />}
        </main>
      </div>
    </div>
  );
}