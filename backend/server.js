const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Conexión a MongoDB
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('✅ Conectado a MongoDB Atlas exitosamente'))
.catch((error) => console.error('❌ Error conectando a MongoDB:', error));

// Esquema y modelo de Usuario
const usuarioSchema = new mongoose.Schema({
  nombreCompleto: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  edad: Number,
  activo: { type: Boolean, default: true },
  fechaCreacion: String
}, { timestamps: true });

const Usuario = mongoose.model('Usuario', usuarioSchema, 'usuarios');

// Rutas
app.get('/', (req, res) => res.json({ message: 'Servidor funcionando' }));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// CRUD básico
app.get('/api/users', async (req, res) => {
  const users = await Usuario.find();
  res.json(users);
});

app.post('/api/users', async (req, res) => {
  try {
    const nuevo = new Usuario(req.body);
    const guardado = await nuevo.save();
    res.status(201).json(guardado);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/users/:id', async (req, res) => {
  const user = await Usuario.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(user);
});

app.delete('/api/users/:id', async (req, res) => {
  await Usuario.findByIdAndDelete(req.params.id);
  res.json({ message: 'Usuario eliminado' });
});

app.listen(PORT, () => console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`));
