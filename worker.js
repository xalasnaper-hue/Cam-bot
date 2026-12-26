export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "POST" && (url.pathname === "/send-photo" || url.pathname === "/api/send-photo")) {
      const token = env.TELEGRAM_BOT_TOKEN;
      const chatId = env.TELEGRAM_CHAT_ID;

      if (!token || !chatId) {
        return Response.json({ ok: false, error: "Missing Telegram env vars" }, { status: 500 });
      }

      try {
        const body = await request.json();
        const image = body?.image;
        if (!image) {
          return Response.json({ ok: false, error: "No image provided" }, { status: 400 });
        }

        const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
        const binary = atob(base64Data);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

        const formData = new FormData();
        formData.append("chat_id", chatId);
        formData.append("photo", new Blob([bytes], { type: "image/jpeg" }), "photo.jpg");

        const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, {
          method: "POST",
          body: formData,
        });
        const data = await tgRes.json();

        if (!data.ok) {
          return Response.json({ ok: false, error: data.description || "Telegram error" }, { status: 500 });
        }
        return Response.json({ ok: true });
      } catch (err) {
        return Response.json({ ok: false, error: err.message }, { status: 500 });
      }
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("Not found", { status: 404 });
  },
};
