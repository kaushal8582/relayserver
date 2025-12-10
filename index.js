import express from 'express';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config({
  path: './.env',
});

const app = express();
app.use(express.json());

// Nodemailer transporter using Gmail App Password
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, 
  },
  tls: {
    rejectUnauthorized: false,
  },
});

app.get('/', (req, res)=> {
  res.send('Hello');
})

app.post('/send-mail', async (req, res) => {
  const { to, subject, html } = req.body;

  if (!to || !subject || !html) {
    return res.status(400).json({ success: false, error: 'Missing fields' });
  }

  try {
    const info = await transporter.sendMail({
      from: `"CodeVerse Security" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });

    // console.log(`✅ Email sent to ${to} | Message ID: ${info.messageId}`);
    res.json({ success: true, messageId: info.messageId });
  } catch (err) {
    console.error('❌ Relay email failed:', err.message || err);
    res.status(500).json({ success: false, error: err.message });
  }
});

const PORT = process.env.RELAY_SERVER_PORT || 5000;
app.listen(PORT, () => console.log(`Relay Server running on port ${PORT}`));
