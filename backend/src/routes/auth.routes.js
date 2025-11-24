const express = require('express');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const User = require('../models/User');

const router = express.Router();

// Configuração do transporte de email (Hotmail/Outlook)
const transporter = nodemailer.createTransport({
  host: 'smtp.office365.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.MAIL_USER, // seu email Hotmail/Outlook
    pass: process.env.MAIL_PASS  // sua senha
  }
});

// Listar todos os usuários (sem mostrar senha)
router.get('/users', async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email']
    });
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar usuários' });
  }
});

// Cadastro
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({ error: 'Dados incompletos' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Senhas não coincidem' });
    }

    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(409).json({ error: 'Email já cadastrado' });

    const user = User.build({ name, email });
    await user.setPassword(password);
    await user.save();

    return res.status(201).json({ message: 'Usuário criado com sucesso' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erro interno' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) return res.status(400).json({ error: 'Dados incompletos' });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Credenciais inválidas' });

    const valid = await user.validatePassword(password);
    if (!valid) return res.status(401).json({ error: 'Credenciais inválidas' });

    const token = jwt.sign(
      { sub: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    return res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erro interno' });
  }
});

// Esqueci senha: gerar token e enviar email
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Informe o email' });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });

    const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '15m' });
    user.resetToken = token;
    await user.save();

    const resetLink = `http://localhost:5500/resetar-senha.html?token=${token}`;

    // Enviar email
    await transporter.sendMail({
      from: `"CodeHub" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Recuperação de senha - CodeHub",
      html: `
        <p>Você solicitou redefinição de senha.</p>
        <p>Clique no link abaixo para redefinir:</p>
        <a href="${resetLink}">${resetLink}</a>
        <p>Este link expira em 15 minutos.</p>
      `
    });

    res.json({ message: 'Email de recuperação enviado com sucesso!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro interno ao enviar email' });
  }
});

// Resetar senha com token
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) return res.status(400).json({ error: 'Dados incompletos' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.sub);
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });

    await user.setPassword(newPassword);
    user.resetToken = null;
    await user.save();

    res.json({ message: 'Senha redefinida com sucesso' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Token inválido ou expirado' });
  }
});

module.exports = router;