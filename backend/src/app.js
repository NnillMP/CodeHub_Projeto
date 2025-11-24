require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database');
const User = require('./models/User'); // garante init do model
const authRoutes = require('./routes/auth.routes');
const auth = require('./middlewares/auth');

const app = express();

// Ajuste conforme portas/domínios do seu front
app.use(cors({ origin: ['http://localhost:5500', 'http://127.0.0.1:5500'], credentials: false }));
app.use(express.json());

// Rotas
app.use('/api/auth', authRoutes);

// Exemplo de rota protegida
app.get('/api/profile', auth, async (req, res) => {
  const user = await User.findByPk(req.user.id, { attributes: ['id', 'name', 'email'] });
  res.json({ user });
});

// Conexão e sync (dev)
(async () => {
  try {
    await sequelize.authenticate();
    // ⚡ aqui usamos alter:true para atualizar a tabela automaticamente
    await sequelize.sync({ alter: true });
    console.log('DB conectado e modelos sincronizados (alter aplicado)');
    
    // inicia servidor só depois de sincronizar
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  } catch (err) {
    console.error('Erro DB:', err);
  }
})();

module.exports = app;