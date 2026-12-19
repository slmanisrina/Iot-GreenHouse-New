import React, { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';

const API_BASE = 'http://localhost:5000';

export default function PengaturanPage() {
  const [ghName, setGhName] = useState('Greenhouse Utama');
  const [ghLocation, setGhLocation] = useState('Kebun Hidroponik A');
  const [timezone, setTimezone] = useState('WIB (UTC+7)');
  const [intervalText, setIntervalText] = useState('Setiap 30 menit');

  const [notifLimit, setNotifLimit] = useState(true);
  const [notifOffline, setNotifOffline] = useState(true);
  const [notifDaily, setNotifDaily] = useState(false);

  const [sensors, setSensors] = useState([]);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  // Ambil daftar batas sensor dari MySQL
  useEffect(() => {
    fetch(`${API_BASE}/api/settings`)
      .then((r) => r.json())
      .then((res) => {
        if (res?.data) setSensors(res.data);
      })
      .catch((err) => console.error('Gagal load pengaturan:', err));
  }, []);

  const handleInputChange = (index, field, value) => {
    const updated = [...sensors];
    updated[index] = { ...updated[index], [field]: value };
    setSensors(updated);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setSavedToast(false);
    try {
      await Promise.all(
        sensors.map((s) =>
          fetch(`${API_BASE}/api/settings/${s.parameter_key}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              min_optimal: Number(s.min_optimal),
              max_optimal: Number(s.max_optimal),
            }),
          })
        )
      );
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 3000);
    } catch (err) {
      console.error('Gagal menyimpan pengaturan:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-widest text-emerald-700 uppercase">
          KONFIGURASI SISTEM
        </p>
        <h3 className="text-2xl font-bold text-slate-800 mt-0.5">Pengaturan</h3>
        <p className="text-xs text-slate-400 mt-0.5">
          Kelola profil, batas sensor, dan preferensi notifikasi.
        </p>
      </div>

      {/* Baris Atas: Profil Greenhouse & Notifikasi */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profil Greenhouse */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <div>
            <h4 className="text-sm font-bold text-slate-800">
              Profil Greenhouse
            </h4>
            <p className="text-xs text-slate-400">
              Informasi dasar lokasi monitoring.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Nama Greenhouse
              </label>
              <input
                type="text"
                value={ghName}
                onChange={(e) => setGhName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Lokasi
              </label>
              <input
                type="text"
                value={ghLocation}
                onChange={(e) => setGhLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Zona waktu
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:border-emerald-600"
              >
                <option>WIB (UTC+7)</option>
                <option>WITA (UTC+8)</option>
                <option>WIT (UTC+9)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Interval pembacaan
              </label>
              <select
                value={intervalText}
                onChange={(e) => setIntervalText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:border-emerald-600"
              >
                <option>Setiap 30 menit</option>
                <option>Setiap 15 menit</option>
                <option>Setiap 5 detik (Live)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Kartu Notifikasi (Toggle Switch) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <div>
            <h4 className="text-sm font-bold text-slate-800">Notifikasi</h4>
            <p className="text-xs text-slate-400">
              Pilih kejadian yang ingin Anda pantau.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {[
              {
                title: 'Peringatan batas sensor',
                desc: 'Kirim notifikasi saat nilai di luar batas.',
                checked: notifLimit,
                toggle: () => setNotifLimit(!notifLimit),
              },
              {
                title: 'Sensor tidak terhubung',
                desc: 'Peringatan jika sensor offline lebih dari 5 menit.',
                checked: notifOffline,
                toggle: () => setNotifOffline(!notifOffline),
              },
              {
                title: 'Laporan harian',
                desc: 'Ringkasan kondisi setiap pukul 18:00.',
                checked: notifDaily,
                toggle: () => setNotifDaily(!notifDaily),
              },
            ].map((item) => (
              <div
                key={item.title}
                className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-bold text-slate-800">{item.title}</p>
                  <p className="text-[11px] text-slate-400">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={item.toggle}
                  className={`w-11 h-6 rounded-full p-0.5 transition cursor-pointer shrink-0 ${
                    item.checked ? 'bg-[#1e563c]' : 'bg-slate-200'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      item.checked ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Baris Bawah: Tabel Batas Optimal Sensor */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100">
          <div>
            <h4 className="text-sm font-bold text-slate-800">
              Batas Optimal Sensor
            </h4>
            <p className="text-xs text-slate-400">
              Atur rentang aman untuk masing-masing sensor.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {savedToast && (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                Tersimpan ke database
              </span>
            )}
            <button
              onClick={handleSaveAll}
              disabled={saving}
              className="px-4 py-2.5 rounded-xl bg-[#1e563c] hover:bg-[#17442f] disabled:opacity-60 text-white text-xs font-semibold transition cursor-pointer"
            >
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <th className="py-3.5 px-6">Sensor</th>
                <th className="py-3.5 px-4">Satuan</th>
                <th className="py-3.5 px-4">Minimum</th>
                <th className="py-3.5 px-4">Maksimum</th>
                <th className="py-3.5 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {sensors.map((s, idx) => (
                <tr key={s.parameter_key}>
                  <td className="py-3.5 px-6 font-bold text-slate-800">
                    {s.label}
                  </td>
                  <td className="py-3.5 px-4 text-slate-400">{s.satuan}</td>
                  <td className="py-3.5 px-4">
                    <input
                      type="number"
                      step="0.1"
                      value={s.min_optimal}
                      onChange={(e) =>
                        handleInputChange(idx, 'min_optimal', e.target.value)
                      }
                      className="w-24 px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-emerald-600"
                    />
                  </td>
                  <td className="py-3.5 px-4">
                    <input
                      type="number"
                      step="0.1"
                      value={s.max_optimal}
                      onChange={(e) =>
                        handleInputChange(idx, 'max_optimal', e.target.value)
                      }
                      className="w-24 px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-emerald-600"
                    />
                  </td>
                  <td className="py-3.5 px-6">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                      AKTIF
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