import express from 'express';
import cors from 'cors';
import pg from 'pg';

const app = express();
app.use(cors());
app.use(express.json());

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// Bina jadual rekod utama secara automatik
const initDB = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS serepos_records (
      id SERIAL PRIMARY KEY,
      title VARCHAR(200) NOT NULL,
      description TEXT,
      status VARCHAR(50) DEFAULT 'Aktif',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
};
initDB().catch(err => console.error('Ralat DB Data:', err));

app.get('/', (req, res) => {
  res.json({ service: 'SEREPOS Data Service', status: 'Online' });
});

// API untuk Dapatkan Semua Rekod (GET)
app.get('/api/records', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM serepos_records ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API untuk Tambah Rekod Baru (POST)
app.post('/api/records', async (req, res) => {
  const { title, description, status } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO serepos_records (title, description, status) VALUES ($1, $2, $3) RETURNING *',
      [title, description, status || 'Aktif']
    );
    res.json({ success: true, record: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Data Service berjalan di port ${PORT}`));
