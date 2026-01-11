const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

const app = express();

// Чтобы сервер понимал JSON
app.use(express.json());

// Подключаем MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log("Mongo error:", err));

// 👉 Добавляем эту строку для отдачи всех статических файлов
app.use(express.static("public"));
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use('/src', express.static(path.join(__dirname, 'src')));

// Корневая страница
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'main.html'));
});

// Для любых других html-файлов
app.get('/:page', (req, res) => {
  const file = req.params.page;
  res.sendFile(path.join(__dirname, 'public', file));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server started on port", PORT);
});
