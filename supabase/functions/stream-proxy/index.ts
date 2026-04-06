import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const { searchParams } = new URL(req.url);
  const target = searchParams.get("url");

  if (!target) {
    return new Response("Missing url param", { status: 400, headers: corsHeaders });
  }

  try {
    const decoded = decodeURIComponent(target);
    const base = new URL(decoded).origin;

    const upstream = await fetch(decoded, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
        "Referer": base,
      },
    });

    let html = await upstream.text();

    // Inject base tag so relative URLs resolve correctly
    html = html.replace(/<head>/i, `<head><base href="${base}">`);

    // Strip known ad/popup script patterns
    html = html
      .replace(/<script[^>]*>([\s\S]*?)(window\.open|popunder|pop\-under|advert|adsense|ad\.js|popads|popcash)([\s\S]*?)<\/script>/gi, "<!-- ad blocked -->")
      .replace(/window\.open\s*\(/g, "void(")
      .replace(/document\.location\s*=/g, "void(0)//")
      .replace(/top\.location\s*=/g, "void(0)//")
      .replace(/window\.location\s*=/g, "void(0)//");

    return new Response(html, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/html",
        "X-Frame-Options": "SAMEORIGIN",
      },
    });
  } catch (e) {
    return new Response(`Proxy error: ${e.message}`, { status: 500, headers: corsHeaders });
  }
});
