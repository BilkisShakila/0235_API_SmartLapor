const express = require('express');
const cors = require('cors');
require('dotenv').config();
const sequelize = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Endpoint cek server
app.get('/', (req, res) => {
  res.json({ message: 'API Smart Lapor berjalan dengan baik!' });
});

// Tes koneksi database & jalankan server
sequelize.authenticate()
  .then(() => {
    console.log('✅ Koneksi ke PostgreSQL (smart_lapor) berhasil!');
    app.listen(PORT, () => {
      console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Gagal konek ke database:', err.message);
  });