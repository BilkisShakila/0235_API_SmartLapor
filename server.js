const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { sequelize } = require('./models');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Endpoint cek server
app.get('/', (req, res) => {
  res.json({ message: 'API Smart Lapor berjalan dengan baik!' });
});

// Routes
app.use('/api/auth', authRoutes);

// Sinkronisasi model ke PostgreSQL & jalankan server
sequelize.sync({ alter: true })
  .then(() => {
    console.log('✅ Sinkronisasi 5 tabel ke PostgreSQL (smart_lapor) berhasil!');
    app.listen(PORT, () => {
      console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Gagal sinkronisasi database:', err.message);
  });