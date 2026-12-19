import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import mqtt from 'mqtt';
import { Parser } from 'json2csv';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ==========================================
// 1. KONFIGURASI MYSQL
// ==========================================
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || 'root123',
  database: process.env.DB_NAME || 'gh_monitor',
  waitForConnections: true,
  connectionLimit: 10,
});

// ==========================================
// 2. KONFIGURASI MQTT (HIVEMQ WEBSOCKETS)
// ==========================================
const MQTT_BROKER_URL = 'wss://broker.hivemq.com:8884/mqtt';
const mqttClient = mqtt.connect(MQTT_BROKER_URL, {
  clientId: `ghmonitor-test-001-${Math.floor(Math.random() * 1000)}`, // ditambah angka acak agar tidak bentrok jika buka 2 tab/client
  keepalive: 60,
  clean: true,
  reconnectPeriod: 3000,
});

// Penampung nilai terbaru dari MQTT
const liveMqttState = {
  suhu_dht1: 28.0,
  rh_dht1: 72,
  suhu_dht2: 28.0,
  rh_dht2: 72,
  ph: 6.8,
  kekeruhan: 4.0,
  tds: 820,
  level_tangki: 78,
  intensitas_cahaya: 500,
  pompa_air: 'OFF',
  system_status: 'Online',
  last_alert: null,
};

let hasNewMqttData = false;

const TOPICS = [
  'ghmonitor/sensor/suhu',
  'ghmonitor/sensor/ketinggian_air',
  'ghmonitor/sensor/turbidity',
  'ghmonitor/sensor/tds',
  'ghmonitor/sensor/intensitas_cahaya',
  'ghmonitor/sensor/ph',
  'ghmonitor/sensor/kelembapan',
  'ghmonitor/system/status',
  'ghmonitor/system/alert',
  'ghmonitor/actuator/pompa_air',
];

mqttClient.on('connect', () => {
  console.log('Terhubung ke MQTT Broker:', MQTT_BROKER_URL);
  mqttClient.subscribe(TOPICS, (err) => {
    if (!err) {
      console.log('Berhasil subscribe ke semua topic ghmonitor/*');
    } else {
      console.error('Gagal subscribe topic:', err.message);
    }
  });
});

mqttClient.on('message', (topic, message) => {
  const raw = message.toString().trim();
  console.log(`[MQTT IN] ${topic} => ${raw}`);

  // Mendukung format angka langsung ("28.5") maupun JSON ({"value": 28.5})
  let parsedValue = raw;
  try {
    const json = JSON.parse(raw);
    if (typeof json === 'object' && json !== null && json.value !== undefined) {
      parsedValue = json.value;
    }
  } catch {
    // Tetap gunakan string/angka mentah jika bukan JSON
  }

  const numVal = Number(parsedValue);

  switch (topic) {
    case 'ghmonitor/sensor/suhu':
      if (!isNaN(numVal)) {
        liveMqttState.suhu_dht1 = numVal;
        liveMqttState.suhu_dht2 = numVal;
        hasNewMqttData = true;
      }
      break;
    case 'ghmonitor/sensor/kelembapan':
      if (!isNaN(numVal)) {
        liveMqttState.rh_dht1 = numVal;
        liveMqttState.rh_dht2 = numVal;
        hasNewMqttData = true;
      }
      break;
    case 'ghmonitor/sensor/ph':
      if (!isNaN(numVal)) {
        liveMqttState.ph = numVal;
        hasNewMqttData = true;
      }
      break;
    case 'ghmonitor/sensor/turbidity':
      if (!isNaN(numVal)) {
        liveMqttState.kekeruhan = numVal;
        hasNewMqttData = true;
      }
      break;
    case 'ghmonitor/sensor/tds':
      if (!isNaN(numVal)) {
        liveMqttState.tds = numVal;
        hasNewMqttData = true;
      }
      break;
    case 'ghmonitor/sensor/ketinggian_air':
      if (!isNaN(numVal)) {
        liveMqttState.level_tangki = numVal;
        hasNewMqttData = true;
      }
      break;
    case 'ghmonitor/sensor/intensitas_cahaya':
      if (!isNaN(numVal)) {
        liveMqttState.intensitas_cahaya = numVal;
        hasNewMqttData = true;
      }
      break;
    case 'ghmonitor/system/status':
      liveMqttState.system_status = String(parsedValue);
      break;
    case 'ghmonitor/system/alert':
      liveMqttState.last_alert = {
        id: Date.now(),
        title: 'Peringatan Sistem (MQTT)',
        message: String(parsedValue),
        time: new Date().toTimeString().split(' ')[0],
      };
      break;
    case 'ghmonitor/actuator/pompa_air':
      liveMqttState.pompa_air = String(parsedValue);
      break;
  }
});

mqttClient.on('error', (err) => {
  console.error('MQTT Error:', err.message);
});

// Simpan snapshot data MQTT ke MySQL setiap 5 detik jika ada data baru masuk
setInterval(async () => {
  if (!hasNewMqttData) return;
  try {
    await db.execute(
      `INSERT INTO sensor_logs (suhu_dht1, rh_dht1, suhu_dht2, rh_dht2, ph, kekeruhan, tds, level_tangki) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        liveMqttState.suhu_dht1,
        liveMqttState.rh_dht1,
        liveMqttState.suhu_dht2,
        liveMqttState.rh_dht2,
        liveMqttState.ph,
        liveMqttState.kekeruhan,
        liveMqttState.tds,
        liveMqttState.level_tangki,
      ]
    );
    hasNewMqttData = false;
    console.log('[DB] Snapshot data MQTT tersimpan ke MySQL');
  } catch (err) {
    console.error('[DB] Gagal simpan data MQTT:', err.message);
  }
}, 5000);

// ==========================================
// 3. HELPER & ENDPOINT API
// ==========================================
const calcDiff = (current, previous) => {
  const curr = Number(current);
  const prev = Number(previous);
  if (!prev || prev === 0) return '+0.0%';
  const diff = ((curr - prev) / prev) * 100;
  return `${diff >= 0 ? '+' : ''}${diff.toFixed(1)}%`;
};

const getStatusLabel = (val, min, max) => {
  const num = Number(val);
  if (num < min) return 'RENDAH';
  if (num > max) return 'TINGGI';
  return 'OPTIMAL';
};

app.post('/api/sensors', async (req, res) => {
  try {
    const { suhu_dht1, rh_dht1, suhu_dht2, rh_dht2, ph, kekeruhan, tds, level_tangki } = req.body;
    const [result] = await db.execute(
      `INSERT INTO sensor_logs (suhu_dht1, rh_dht1, suhu_dht2, rh_dht2, ph, kekeruhan, tds, level_tangki) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [suhu_dht1, rh_dht1, suhu_dht2, rh_dht2, ph, kekeruhan, tds, level_tangki]
    );
    res.status(201).json({ message: 'Tersimpan ke MySQL', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/sensors/latest', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM sensor_logs ORDER BY created_at DESC LIMIT 2');
    const [settings] = await db.query('SELECT * FROM sensor_settings');

    if (rows.length === 0) return res.status(404).json({ message: 'Belum ada data' });

    const latest = rows[0];
    const prev = rows[1] || latest;
    const rules = Object.fromEntries(settings.map((s) => [s.parameter_key, s]));

    const buildCard = (key, value, unit) => ({
      value: Number(value),
      unit,
      change: calcDiff(value, prev[key]),
      status: rules[key] ? getStatusLabel(value, rules[key].min_optimal, rules[key].max_optimal) : 'OPTIMAL',
    });

    res.json({
      last_update: new Date(latest.created_at).toTimeString().split(' ')[0],
      mqtt_connected: mqttClient.connected,
      pompa_air: liveMqttState.pompa_air,
      cards: {
        suhu_dht1: buildCard('suhu_dht1', latest.suhu_dht1, '°C'),
        rh_dht1: buildCard('rh_dht1', latest.rh_dht1, '%'),
        suhu_dht2: buildCard('suhu_dht2', latest.suhu_dht2, '°C'),
        rh_dht2: buildCard('rh_dht2', latest.rh_dht2, '%'),
        ph_air: buildCard('ph', latest.ph, 'pH'),
        kekeruhan: buildCard('kekeruhan', latest.kekeruhan, 'NTU'),
        tds: buildCard('tds', latest.tds, 'ppm'),
        level_tangki: buildCard('level_tangki', latest.level_tangki, '%'),
        intensitas_cahaya: {
          value: liveMqttState.intensitas_cahaya,
          unit: 'lux',
          change: '+0.0%',
          status: 'OPTIMAL',
        },
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/sensors/chart', async (req, res) => {
  try {
    const range = req.query.range || '1d';
    let intervalSql = 'INTERVAL 1 DAY';
    if (range === '7d') intervalSql = 'INTERVAL 7 DAY';
    if (range === '30d') intervalSql = 'INTERVAL 30 DAY';

    const [rows] = await db.query(`
      SELECT 
        DATE_FORMAT(created_at, '%H:%i') AS label,
        suhu_dht1,
        rh_dht1,
        suhu_dht2,
        rh_dht2,
        ph,
        kekeruhan,
        tds,
        level_tangki,
        suhu_dht1 AS suhu,
        rh_dht1 AS kelembapan
      FROM sensor_logs
      WHERE created_at >= NOW() - ${intervalSql}
      ORDER BY created_at ASC
      LIMIT 100
    `);

    res.json({ range, data: rows });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil data grafik' });
  }
});

app.get('/api/sensors/history', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const [rows] = await db.query(
      `SELECT id, DATE_FORMAT(created_at, '%H:%i:%s') AS waktu,
              suhu_dht1, rh_dht1, suhu_dht2, rh_dht2, ph, kekeruhan, tds, level_tangki
       FROM sensor_logs
       ORDER BY created_at DESC
       LIMIT ?`,
      [limit]
    );
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/system/status', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT created_at FROM sensor_logs ORDER BY created_at DESC LIMIT 1');
    if (rows.length === 0) return res.json({ online: false, title: 'Sistem Offline' });

    const lastTime = new Date(rows[0].created_at);
    const diffMinutes = (Date.now() - lastTime.getTime()) / 60000;
    const isOnline = diffMinutes <= 30 || mqttClient.connected;

    res.json({
      online: isOnline,
      title: isOnline ? 'Sistem Online' : 'Sistem Offline',
      message: mqttClient.connected
        ? 'MQTT HiveMQ terhubung & sensor aktif.'
        : 'Tidak ada data masuk > 30 menit.',
      last_sync: lastTime.toTimeString().split(' ')[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Publish perintah ke Pompa Air via MQTT
app.post('/api/actuator/pompa', (req, res) => {
  const { status } = req.body; // contoh: "ON" atau "OFF"
  if (!mqttClient.connected) {
    return res.status(503).json({ message: 'Broker MQTT belum terhubung' });
  }
  mqttClient.publish('ghmonitor/actuator/pompa_air', String(status));
  liveMqttState.pompa_air = String(status);
  res.json({ message: `Perintah pompa ${status} terkirim ke MQTT`, status });
});

app.get('/api/sensors/export', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS waktu,
              suhu_dht1, rh_dht1, suhu_dht2, rh_dht2, ph, kekeruhan, tds, level_tangki
       FROM sensor_logs ORDER BY created_at DESC`
    );
    const parser = new Parser();
    const csv = parser.parse(rows);

    res.header('Content-Type', 'text/csv');
    res.attachment('gh-monitor-data.csv');
    return res.send(csv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/settings', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM sensor_settings');
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/settings/:key', async (req, res) => {
  try {
    const { min_optimal, max_optimal } = req.body;
    await db.execute(
      'UPDATE sensor_settings SET min_optimal = ?, max_optimal = ? WHERE parameter_key = ?',
      [min_optimal, max_optimal, req.params.key]
    );
    res.json({ message: 'Pengaturan berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await db.query(
      'SELECT id, name, email, role FROM users WHERE email = ? AND password = ?',
      [email, password]
    );
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Email atau password salah' });
    }
    res.json({ message: 'Login berhasil', user: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/notifications', async (req, res) => {
  try {
    const [logs] = await db.query('SELECT * FROM sensor_logs ORDER BY created_at DESC LIMIT 1');
    const [settings] = await db.query('SELECT * FROM sensor_settings');
    const alerts = [];

    if (liveMqttState.last_alert) {
      alerts.push(liveMqttState.last_alert);
    }

    if (logs.length > 0) {
      const latest = logs[0];
      const waktu = new Date(latest.created_at).toTimeString().split(' ')[0];

      settings.forEach((s, index) => {
        const val = Number(latest[s.parameter_key]);
        if (val < Number(s.min_optimal)) {
          alerts.push({
            id: index + 1,
            title: `${s.label} Rendah`,
            parameter: s.label,
            status: 'RENDAH',
            message: `${s.label} terlalu rendah (${val} ${s.satuan})`,
            time: waktu,
          });
        } else if (val > Number(s.max_optimal)) {
          alerts.push({
            id: index + 1,
            title: `${s.label} Tinggi`,
            parameter: s.label,
            status: 'TINGGI',
            message: `${s.label} terlalu tinggi (${val} ${s.satuan})`,
            time: waktu,
          });
        }
      });
    }

    res.json({ count: alerts.length, data: alerts, alerts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/webcam', (req, res) => {
  res.json({
    camera_name: 'Kamera 01',
    is_connected: false,
    stream_url: null,
    resolution: '1920 x 1080',
    fps: 0,
    message: 'Webcam belum terhubung',
  });
});

app.get('/', (req, res) => {
  res.json({
    status: 'OK',
    mqtt_connected: mqttClient.connected,
    broker: MQTT_BROKER_URL,
  });
});

app.listen(PORT, () => {
  console.log(`Server GH Monitor + MySQL berjalan di http://localhost:${PORT}`);
});