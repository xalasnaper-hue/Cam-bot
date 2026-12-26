const express = require("express");
const multer = require("multer");

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

app.use(express.static(__dirname));

app.post("/send-photo", upload.single("photo"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ ok: false, error: "وێنە نەهاتووە" });
    }
    if (!BOT_TOKEN || !CHAT_ID) {
      return res.status(500).json({ ok: false, error: "تۆکن یان Chat ID دیاری نەکراوە" });
    }

    const formData = new FormData();
    formData.append("chat_id", CHAT_ID);
    formData.append(
      "photo",
      new Blob([req.file.buffer], { type: req.file.mimetype || "image/jpeg" }),
      "capture.jpg"
    );

    const tgRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
      method: "POST",
      body: formData
    });

    const data = await tgRes.json();
    if (!data.ok) {
      return res.status(502).json({ ok: false, error: data.description });
    }

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
