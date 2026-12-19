import React from 'react';
import {
  Download,
  Thermometer,
  Droplets,
  Waves,
  FlaskConical,
  Gauge,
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

export default function StatistikPage({
  latestData,
  chartData,
  chartRange,
  setChartRange,
  historyData,
  onExportCSV,
}) {
  const cards = latestData?.cards;
  const latestRow = historyData?.[0];

  const calcStats = (key, fallbackMin, fallbackAvg, fallbackMax, decimals = 1) => {
    const vals = chartData
      .map((d) => Number(d[key]))
      .filter((v) => !isNaN(v) && v !== null);

    if (vals.length === 0) {
      return { min: fallbackMin, avg: fallbackAvg, max: fallbackMax };
    }

    const min = Math.min(...vals).toFixed(decimals);
    const max = Math.max(...vals).toFixed(decimals);
    const avg = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(decimals);
    return { min, avg, max };
  };

  const sensorCharts = [
    {
      title: 'Suhu Udara',
      subtitle: 'Sensor DHT22',
      current: cards?.suhu_dht1?.value ?? latestRow?.suhu_dht1 ?? 28.6,
      unit: '°C',
      stats: calcStats('suhu_dht1', '24.8', '27.2', '30.1', 1),
      dataKey: 'suhu_dht1',
      color: '#f43f5e',
      gradId: 'gradSuhu',
      icon: Thermometer,
      iconBg: 'bg-rose-50 text-rose-500',
    },
    {
      title: 'Kelembapan Udara',
      subtitle: 'Sensor DHT22',
      current: cards?.rh_dht1?.value ?? latestRow?.rh_dht1 ?? 72,
      unit: '%',
      stats: calcStats('rh_dht1', '68', '72', '78', 0),
      dataKey: 'rh_dht1',
      color: '#3b82f6',
      gradId: 'gradRh',
      icon: Droplets,
      iconBg: 'bg-blue-50 text-blue-500',
    },
    {
      title: 'pH Air',
      subtitle: 'Sensor pH',
      current: cards?.ph_air?.value ?? latestRow?.ph ?? 6.8,
      unit: 'pH',
      stats: calcStats('ph', '6.5', '6.8', '7.1', 2),
      dataKey: 'ph',
      color: '#a855f7',
      gradId: 'gradPh',
      icon: Droplets,
      iconBg: 'bg-purple-50 text-purple-500',
    },
    {
      title: 'Kekeruhan',
      subtitle: 'Sensor Turbidity',
      current: cards?.kekeruhan?.value ?? latestRow?.kekeruhan ?? 4.2,
      unit: 'NTU',
      stats: calcStats('kekeruhan', '3.8', '4.2', '4.7', 1),
      dataKey: 'kekeruhan',
      color: '#14b8a6',
      gradId: 'gradTurbidity',
      icon: Waves,
      iconBg: 'bg-teal-50 text-teal-500',
    },
    {
      title: 'Nutrisi Air',
      subtitle: 'Sensor TDS',
      current: cards?.tds?.value ?? latestRow?.tds ?? 820,
      unit: 'ppm',
      stats: calcStats('tds', '798', '826', '854', 0),
      dataKey: 'tds',
      color: '#f59e0b',
      gradId: 'gradTds',
      icon: FlaskConical,
      iconBg: 'bg-amber-50 text-amber-500',
    },
    {
      title: 'Level Tangki',
      subtitle: 'Sensor Ultrasonik',
      current: cards?.level_tangki?.value ?? latestRow?.level_tangki ?? 78,
      unit: '%',
      stats: calcStats('level_tangki', '68', '76', '84', 0),
      dataKey: 'level_tangki',
      color: '#10b981',
      gradId: 'gradTank',
      icon: Gauge,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
  ];

  const rangeLabel =
    chartRange === '1d' ? 'Hari ini' : chartRange === '7d' ? '7 Hari' : '30 Hari';

  const kpiCards = [
    { label: 'RATA-RATA DATA', value: '96.8%', sub: 'Kelengkapan' },
    { label: 'STATUS PEMBACAAN', value: '6 / 6', sub: 'Semua aktif' },
    { label: 'INTERVAL DATA', value: '30 mnt', sub: 'Pembaruan' },
    { label: 'TOTAL REKAMAN', value: chartData.length || historyData.length || '0', sub: rangeLabel },
  ];

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-widest text-emerald-700 uppercase">
            ANALISIS DATA
          </p>
          <h3 className="text-2xl font-bold text-slate-800 mt-0.5">
            Statistik Semua Sensor
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Analisis tren dan performa seluruh parameter greenhouse.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-white border border-slate-200/80 p-1 rounded-xl text-xs font-medium">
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
                    ? 'bg-slate-100 text-slate-800 font-semibold'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            onClick={onExportCSV}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1e563c] hover:bg-[#17442f] text-white text-xs font-semibold shadow-sm transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Data</span>
          </button>
        </div>
      </div>

      {/* 4 Kartu KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpiCards.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs"
          >
            <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase mb-2">
              {kpi.label}
            </p>
            <p className="text-2xl font-bold text-slate-800">{kpi.value}</p>
            <p className="text-xs text-slate-400 mt-1">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Grid Grafik Per Sensor (6 Parameter Tunggal) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {sensorCharts.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden"
            >
              {/* Atas Kartu */}
              <div className="p-6 flex items-center justify-between border-b border-slate-100">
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
                    <p className="text-xs text-slate-400">
                      {item.subtitle} • {rangeLabel}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xl font-bold text-slate-800">
                    {item.current}
                  </span>
                  <span className="text-xs text-slate-400 ml-1">{item.unit}</span>
                </div>
              </div>

              {/* Minimum / Rata-rata / Maksimum */}
              <div className="grid grid-cols-3 divide-x divide-slate-100 border-b border-slate-100 bg-slate-50/30">
                <div className="p-4">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase">
                    MINIMUM
                  </p>
                  <p className="text-sm font-bold text-slate-800 mt-1">
                    {item.stats.min}{' '}
                    <span className="text-xs font-normal text-slate-400">
                      {item.unit}
                    </span>
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase">
                    RATA-RATA
                  </p>
                  <p className="text-sm font-bold text-slate-800 mt-1">
                    {item.stats.avg}{' '}
                    <span className="text-xs font-normal text-slate-400">
                      {item.unit}
                    </span>
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase">
                    MAKSIMUM
                  </p>
                  <p className="text-sm font-bold text-slate-800 mt-1">
                    {item.stats.max}{' '}
                    <span className="text-xs font-normal text-slate-400">
                      {item.unit}
                    </span>
                  </p>
                </div>
              </div>

              {/* Grafik */}
              <div className="p-6 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id={item.gradId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={item.color} stopOpacity={0.22} />
                        <stop offset="95%" stopColor={item.color} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fill: '#94a3b8' }}
                    />
                    <YAxis domain={['auto', 'auto']} hide />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey={item.dataKey}
                      name={`${item.title} (${item.unit})`}
                      stroke={item.color}
                      strokeWidth={2}
                      fillOpacity={1}
                      fill={`url(#${item.gradId})`}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabel Ringkasan Statistik Per Sensor */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h4 className="text-sm font-bold text-slate-800">
            Ringkasan Statistik Per Sensor
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Perbandingan nilai saat ini, minimum, rata-rata, dan maksimum ({rangeLabel})
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <th className="py-3.5 px-6">Sensor</th>
                <th className="py-3.5 px-4">Saat Ini</th>
                <th className="py-3.5 px-4">Minimum</th>
                <th className="py-3.5 px-4">Rata-rata</th>
                <th className="py-3.5 px-4">Maksimum</th>
                <th className="py-3.5 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
              {sensorCharts.map((s) => (
                <tr key={s.title} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-6 font-bold text-slate-800">{s.title}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800">
                    {s.current} {s.unit}
                  </td>
                  <td className="py-3.5 px-4">
                    {s.stats.min} {s.unit}
                  </td>
                  <td className="py-3.5 px-4">
                    {s.stats.avg} {s.unit}
                  </td>
                  <td className="py-3.5 px-4">
                    {s.stats.max} {s.unit}
                  </td>
                  <td className="py-3.5 px-6">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                      NORMAL
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}