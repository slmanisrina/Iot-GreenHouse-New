import React, { useState } from 'react';
import { Camera } from 'lucide-react';

export default function WebcamPage({ webcam }) {
  const [streamUrl, setStreamUrl] = useState('rtsp://192.168.1.100/stream');
  const [cameraName, setCameraName] = useState('Kamera Utama');
  const [quality, setQuality] = useState('1080p — Full HD');
  const [isConnected, setIsConnected] = useState(webcam?.is_connected || false);

  const handleConnect = (e) => {
    e.preventDefault();
    setIsConnected(!isConnected);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-widest text-emerald-700 uppercase">
          PEMANTAUAN VISUAL
        </p>
        <h3 className="text-2xl font-bold text-slate-800 mt-0.5">
          Webcam Greenhouse
        </h3>
        <p className="text-xs text-slate-400 mt-0.5">
          Pantau kondisi tanaman dan area greenhouse secara langsung.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel Layar Kamera Utama (2 kolom) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-800">{cameraName}</h4>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isConnected ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
                <span>
                  {isConnected ? 'Terhubung' : 'Tidak terhubung'} • Kamera 01
                </span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-bold">
              HD 1080P
            </span>
          </div>

          <div className="relative h-[420px] rounded-2xl bg-[#163828] flex flex-col items-center justify-center text-center p-6 overflow-hidden">
            <span className="absolute top-4 left-4 px-2.5 py-1 rounded-md bg-black/50 text-white text-[10px] font-bold tracking-wider flex items-center gap-1.5">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isConnected ? 'bg-emerald-400' : 'bg-slate-400'
                }`}
              />
              {isConnected ? 'ONLINE' : 'OFFLINE'}
            </span>

            <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-white/80 mb-3">
              <Camera className="w-7 h-7" />
            </div>
            <p className="text-base font-semibold text-white">
              {isConnected
                ? `Menghubungkan ke ${streamUrl}...`
                : 'Webcam belum terhubung'}
            </p>
            <p className="text-xs text-emerald-100/60 mt-1 max-w-xs">
              Atur URL stream atau alamat IP kamera melalui panel konfigurasi.
            </p>

            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[10px] font-mono text-white/60">
              <span>CAM-01 • GREENHOUSE</span>
              <span>{new Date().toLocaleTimeString('id-ID')}</span>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Konfigurasi Kamera + Informasi Stream */}
        <div className="space-y-6">
          <form
            onSubmit={handleConnect}
            className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4"
          >
            <div>
              <h4 className="text-sm font-bold text-slate-800">
                Konfigurasi Kamera
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Masukkan sumber stream kamera.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                URL Stream / IP Camera
              </label>
              <input
                type="text"
                value={streamUrl}
                onChange={(e) => setStreamUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama Kamera
              </label>
              <input
                type="text"
                value={cameraName}
                onChange={(e) => setCameraName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kualitas Video
              </label>
              <select
                value={quality}
                onChange={(e) => setQuality(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white focus:outline-none focus:border-emerald-600"
              >
                <option>1080p — Full HD</option>
                <option>720p — HD</option>
                <option>480p — SD</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#1e563c] hover:bg-[#17442f] text-white text-xs font-semibold transition cursor-pointer"
            >
              {isConnected ? 'Putuskan Kamera' : 'Hubungkan Kamera'}
            </button>
          </form>

          {/* Informasi Stream */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
            <h4 className="text-sm font-bold text-slate-800 mb-2">
              Informasi Stream
            </h4>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Status</span>
              <span className="font-semibold text-slate-800">
                {isConnected ? 'Online' : 'Offline'}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Resolusi</span>
              <span className="font-semibold text-slate-800">
                {isConnected ? '1920x1080' : '—'}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Frame rate</span>
              <span className="font-semibold text-slate-800">
                {isConnected ? '30 fps' : '0 fps'}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Durasi</span>
              <span className="font-semibold text-slate-800">00:00:00</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}