export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (url.pathname === "/send-photo" && request.method === "POST") {
      const token = env.TELEGRAM_BOT_TOKEN;
      const chatId = env.TELEGRAM_CHAT_ID;

      if (!token || !chatId) {
        return new Response(
          JSON.stringify({
            ok: false,
            error: "Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID",
          }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const incomingForm = await request.formData();
      const photo = incomingForm.get("photo");
      const caption = incomingForm.get("caption");

      if (!photo) {
        return new Response(
          JSON.stringify({ ok: false, error: "No photo provided" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const tgForm = new FormData();
      tgForm.append("chat_id", String(chatId).trim());
      tgForm.append("photo", photo, "capture.jpg");
      if (caption) {
        tgForm.append("caption", String(caption));
      }

      const tgRes = await fetch(
        `https://api.telegram.org/bot${String(token).trim()}/sendPhoto`,
        { method: "POST", body: tgForm }
      );
      const tgText = await tgRes.text();

      if (!tgRes.ok) {
        console.error("Telegram sendPhoto failed:", tgRes.status, tgText);
        return new Response(
          JSON.stringify({
            ok: false,
            status: tgRes.status,
            telegram: tgText,
          }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ ok: true, telegram: JSON.parse(tgText) }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response("Not found", { status: 404, headers: corsHeaders });
  },
};
