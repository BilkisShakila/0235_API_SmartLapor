const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { sequelize } = require('./models');
const authRoutes = require('./routes/authRoutes');
const reportRoutes = require('./routes/reportRoutes');
const responseRoutes = require('./routes/responseRoutes');
const announcementRoutes = require('./routes/announcementRoutes');
const userRoutes = require('./routes/userRoutes');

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
app.use('/api/reports', reportRoutes);
app.use('/api/responses', responseRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/users', userRoutes);

// Sinkronisasi model ke PostgreSQL & jalankan server
sequelize.sync({ alter: true })
  .then(() => {
    console.log('✅ Sinkronisasi 4 tabel ke PostgreSQL (smart_lapor) berhasil!');
    app.listen(PORT, () => {
      console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Gagal sinkronisasi database:', err.message);
  });