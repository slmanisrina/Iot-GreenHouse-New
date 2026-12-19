import React from 'react';
import {
  Download,
  Thermometer,
  Droplets,
  Waves,
  FlaskConical,
  Gauge,
  Camera,
  Maximize2,
  MoreHorizontal,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export default function OverviewPage({
  latestData,
  chartData,
  chartRange,
  setChartRange,
  webcam,
  historyData,
  onExportCSV,
  onGoToWebcam,
}) {
  const cards = latestData?.cards;
  const latestRow = historyData?.[0];

  const summaryItems = [
    {
      title: 'Suhu Udara',
      subtitle: 'Sensor DHT22',
      data: cards?.suhu_dht1 || {
        value: latestRow?.suhu_dht1 ?? '--',
        unit: '°C',
        change: '+0.0%',
      },
      icon: Thermometer,
      iconBg: 'bg-rose-50 text-rose-500',
      barColor: 'bg-rose-500',
      progress: '65%',
    },
    {
      title: 'Kelembapan Udara',
      subtitle: 'Sensor DHT22',
      data: cards?.rh_dht1 || {
        value: latestRow?.rh_dht1 ?? '--',
        unit: '%',
        change: '+0.0%',
      },
      icon: Droplets,
      iconBg: 'bg-blue-50 text-blue-500',
      barColor: 'bg-blue-500',
      progress: '72%',
    },
    {
      title: 'pH Air',
      subtitle: 'Sensor pH',
      data: cards?.ph_air || {
        value: latestRow?.ph ?? '--',
        unit: 'pH',
        change: '+0.0%',
      },
      icon: Droplets,
      iconBg: 'bg-purple-50 text-purple-500',
      barColor: 'bg-purple-500',
      progress: '58%',
    },
    {
      title: 'Kekeruhan',
      subtitle: 'Sensor Turbidity',
      data: cards?.kekeruhan || {
        value: latestRow?.kekeruhan ?? '--',
        unit: 'NTU',
        change: '+0.0%',
      },
      icon: Waves,
      iconBg: 'bg-teal-50 text-teal-500',
      barColor: 'bg-teal-500',
      progress: '42%',
    },
    {
      title: 'Nutrisi Air',
      subtitle: 'Sensor TDS',
      data: cards?.tds || {
        value: latestRow?.tds ?? '--',
        unit: 'ppm',
        change: '+0.0%',
      },
      icon: FlaskConical,
      iconBg: 'bg-amber-50 text-amber-500',
      barColor: 'bg-amber-500',
      progress: '60%',
    },
    {
      title: 'Level Tangki',
      subtitle: 'Sensor Ultrasonik',
      data: cards?.level_tangki || {
        value: latestRow?.level_tangki ?? '--',
        unit: '%',
        change: '+0.0%',
      },
      icon: Gauge,
      iconBg: 'bg-emerald-50 text-emerald-600',
      barColor: 'bg-emerald-500',
      progress: `${latestRow?.level_tangki ?? 75}%`,
    },
  ];

  return (
    <div className="space-y-8">
      {/* BAGIAN 1: RINGKASAN KONDISI (6 KARTU SENSOR TUNGGAL) */}
      <div>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-[11px] font-bold tracking-widest text-emerald-700 uppercase">
              MONITORING GREENHOUSE
            </p>
            <h3 className="text-2xl font-bold text-slate-800 mt-0.5">
              Ringkasan Kondisi
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Pantau kondisi greenhouse secara real-time.
            </p>
          </div>

          <button
            onClick={onExportCSV}
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#1e563c] hover:bg-[#17442f] text-white text-xs font-semibold shadow-sm transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Data</span>
            <span className="px-1.5 py-0.5 rounded bg-white/15 text-[10px]">
              CSV
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {summaryItems.map((item) => {
            const Icon = item.icon;
            const val = item.data?.value ?? '--';
            const unit = item.data?.unit ?? '';
            const change = item.data?.change ?? '+0.0%';
            const isNegative = String(change).startsWith('-');

            return (
              <div
                key={item.title}
                className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs"
              >
                <div className="flex items-start justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.iconBg}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-400">{item.subtitle}</p>
                    </div>
                  </div>
                  <MoreHorizontal className="w-4 h-4 text-slate-400" />
                </div>

                <div className="flex items-baseline justify-between mb-4">
                  <div>
                    <span className="text-3xl font-bold text-slate-800">
                      {val}
                    </span>
                    <span className="text-sm text-slate-400 ml-1">{unit}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      isNegative
                        ? 'bg-rose-50 text-rose-600'
                        : 'bg-emerald-50 text-emerald-600'
                    }`}
                  >
                    {change}
                  </span>
                </div>

                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full rounded-full ${item.barColor}`}
                    style={{ width: item.progress }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-semibold text-slate-400 tracking-wider">
                  <span>RENDAH</span>
                  <span>OPTIMAL</span>
                  <span>TINGGI</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* BAGIAN 2: STATISTIK LINGKUNGAN & LIVE WEBCAM */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-800">
                Statistik Lingkungan
              </h3>
              <p className="text-xs text-slate-400">
                Suhu dan kelembapan dalam 24 jam terakhir
              </p>
            </div>

            <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-medium">
              {[
                { key: '1d', label: 'Hari ini' },
                { key: '7d', label: '7 Hari' },
                { key: '30d', label: '30 Hari' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setChartRange(tab.key)}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    chartRange === tab.key
                      ? 'bg-white text-slate-800 shadow-2xs font-semibold'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs text-slate-600 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span>Suhu (°C)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span>Kelembapan (%)</span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSuhu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                />
                <YAxis hide />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="suhu"
                  name="Suhu (°C)"
                  stroke="#f43f5e"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorSuhu)"
                />
                <Area
                  type="monotone"
                  dataKey="kelembapan"
                  name="Kelembapan (%)"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fill="none"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Webcam Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-800">Live Webcam</h3>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>Live • {webcam.camera_name}</span>
              </div>
            </div>
            <button
              onClick={onGoToWebcam}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
            >
              <span>Layar penuh</span>
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="relative h-56 rounded-xl bg-[#163828] flex flex-col items-center justify-center text-center p-4 overflow-hidden">
            <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/40 text-white text-[10px] font-bold tracking-wider">
              LIVE
            </span>
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-white/80 mb-3">
              <Camera className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-white">{webcam.message}</p>
            <p className="text-xs text-emerald-100/60 mt-1">
              Streaming kamera akan tampil di sini
            </p>
            <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-black/40 text-white/80 text-[10px] font-mono">
              {webcam.resolution}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 mt-4">
            <span>
              Kualitas <strong className="text-slate-700">HD 1080p</strong>
            </span>
            <span>{webcam.fps} fps</span>
          </div>
        </div>
      </div>

      {/* BAGIAN 3: TABEL DATA SENSOR TERBARU (6 PARAMETER) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-6 flex items-center justify-between border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-800">
              Data Sensor Terbaru
            </h3>
            <p className="text-xs text-slate-400">
              Pembaruan data setiap 30 menit
            </p>
          </div>
          <button className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer">
            Lihat semua data →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <th className="py-3.5 px-6">Waktu</th>
                <th className="py-3.5 px-4">Suhu</th>
                <th className="py-3.5 px-4">Kelembapan</th>
                <th className="py-3.5 px-4">pH</th>
                <th className="py-3.5 px-4">Kekeruhan</th>
                <th className="py-3.5 px-4">Nutrisi (TDS)</th>
                <th className="py-3.5 px-6">Level Tangki</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
              {historyData.map((row, idx) => (
                <tr key={row.id || idx} className="hover:bg-slate-50/60">
                  <td className="py-4 px-6 font-semibold text-slate-800 flex items-center gap-2">
                    {idx === 0 && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    )}
                    {row.waktu}
                  </td>
                  <td className="py-4 px-4">{row.suhu_dht1} °C</td>
                  <td className="py-4 px-4">{row.rh_dht1}%</td>
                  <td className="py-4 px-4">{row.ph}</td>
                  <td className="py-4 px-4">{row.kekeruhan} NTU</td>
                  <td className="py-4 px-4">{row.tds} ppm</td>
                  <td className="py-4 px-6">{row.level_tangki}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}