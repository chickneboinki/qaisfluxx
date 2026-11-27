// Port of the SuperEmbed se_player.php script: resolves the player URL and redirects to it.
const SETTINGS = {
  player_font: "Poppins",
  player_bg_color: "000000",
  player_font_color: "ffffff",
  player_primary_color: "5b8def",
  player_secondary_color: "6900e0",
  player_loader: "1",
  preferred_server: "0",
  player_sources_toggle_type: "2",
};

const html = (msg: string) =>
  new Response(`<body style="background:#000;color:#f66;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0">${msg}</body>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } });

Deno.serve(async (req) => {
  const q = new URL(req.url).searchParams;
  const videoId = (q.get("video_id") ?? "").trim();
  if (!/^[a-zA-Z0-9]+$/.test(videoId)) return html("Missing video_id");
  const num = (v: string | null) => (v && /^\d+$/.test(v) ? v : "0");
  const params = new URLSearchParams({
    video_id: videoId,
    tmdb: num(q.get("tmdb")),
    season: num(q.get("season") ?? q.get("s")),
    episode: num(q.get("episode") ?? q.get("e")),
    ...SETTINGS,
  });
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 7000);
    const res = await fetch(`https://getsuperembed.link/?${params}`, { signal: ctrl.signal });
    clearTimeout(t);
    const body = (await res.text()).trim();
    if (body.startsWith("https://")) return Response.redirect(body, 302);
    return html(body ? body.replace(/[<>&]/g, "") : "Request server didn't respond");
  } catch {
    return html("Request server didn't respond");
  }
});
