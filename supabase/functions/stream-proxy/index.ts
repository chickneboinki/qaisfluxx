import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Known ad script patterns to strip
const AD_SCRIPT_PATTERNS = [
  /popunder/i, /pop-under/i, /popads/i, /popcash/i, /popjs/i,
  /advert/i, /adsense/i, /ad\.js/i, /ads\.js/i, /ad-provider/i,
  /juicyads/i, /exoclick/i, /trafficjunky/i, /adsterra/i,
  /propellerads/i, /hilltopads/i, /clickadu/i, /monetag/i,
  /pushnotif/i, /push\.js/i, /sw\.js/i, /service-worker/i,
  /crypto-?min/i, /coin-?hive/i, /coinhive/i,
  /beacon\.js/i, /tracker\.js/i, /analytics\.js/i,
  /pop\d/i, /popup/i, /overlay-ad/i, /interstitial/i,
];

// Patterns to neuter in inline scripts
const INLINE_NEUTER_PATTERNS = [
  { find: /window\.open\s*\(/g, replace: "void(" },
  { find: /document\.location\s*=/g, replace: "void(0)//" },
  { find: /top\.location\s*=/g, replace: "void(0)//" },
  { find: /window\.location\s*=/g, replace: "void(0)//" },
  { find: /location\.href\s*=/g, replace: "void(0)//" },
  { find: /location\.replace\s*\(/g, replace: "void(" },
  { find: /window\.open/g, replace: "void" },
];

function isAdScript(tag: string): boolean {
  return AD_SCRIPT_PATTERNS.some(p => p.test(tag));
}

function sanitizeHtml(html: string, baseUrl: string): string {
  const base = new URL(baseUrl).origin;

  // 1. Inject base tag for relative URLs
  html = html.replace(/<head>/i, `<head><base href="${base}">`);

  // 2. Remove entire script tags that match ad patterns
  html = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, (match) => {
    if (isAdScript(match)) {
      return "<!-- ad-blocked -->";
    }
    // For non-ad scripts, neuter dangerous inline patterns
    let cleaned = match;
    for (const p of INLINE_NEUTER_PATTERNS) {
      cleaned = cleaned.replace(p.find, p.replace);
    }
    return cleaned;
  });

  // 3. Remove script tags with ad src attributes (self-closing or empty)
  html = html.replace(/<script[^>]+src\s*=\s*["'][^"']*["'][^>]*\/?\s*>/gi, (match) => {
    if (isAdScript(match)) {
      return "<!-- ad-blocked -->";
    }
    return match;
  });

  // 4. Neuter remaining inline patterns outside of script tags
  for (const p of INLINE_NEUTER_PATTERNS) {
    // Only apply outside of already-processed script tags
  }

  // 5. Remove onclick handlers that open popups
  html = html.replace(/onclick\s*=\s*["'][^"']*window\.open[^"']*["']/gi, 'onclick="void(0)"');
  html = html.replace(/onclick\s*=\s*["'][^"']*location[^"']*["']/gi, 'onclick="void(0)"');

  // 6. Remove target="_blank" from links
  html = html.replace(/target\s*=\s*["']_blank["']/gi, 'target="_self"');

  // 7. Inject anti-popup script at the end of head
  const antiPopupScript = `
<script>
(function(){
  window.open = function(){ return null; };
  var origCreate = document.createElement;
  document.createElement = function(tag) {
    var el = origCreate.call(document, tag);
    if (tag.toLowerCase() === 'a') {
      Object.defineProperty(el, 'target', { get: function(){ return '_self'; }, set: function(){} });
    }
    return el;
  };
  // Block popunder/popups via event listeners
  document.addEventListener('click', function(e) {
    var t = e.target;
    while(t && t !== document) {
      if (t.tagName === 'A' && t.getAttribute('target') === '_blank') {
        t.setAttribute('target', '_self');
      }
      t = t.parentElement;
    }
  }, true);
})();
</script>`;

  html = html.replace(/<\/head>/i, antiPopupScript + "</head>");

  return html;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const { searchParams } = new URL(req.url);
  const target = searchParams.get("url");

  if (!target) {
    return new Response("Missing url param", { status: 400, headers: corsHeaders });
  }

  try {
    const decoded = decodeURIComponent(target);

    const upstream = await fetch(decoded, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Referer": new URL(decoded).origin,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
      },
    });

    if (!upstream.ok) {
      // If proxy fetch fails, return a redirect page that loads the original URL directly
      return new Response(
        `<html><head><meta http-equiv="refresh" content="0;url=${decoded}"></head><body></body></html>`,
        { headers: { ...corsHeaders, "Content-Type": "text/html" }, status: 200 }
      );
    }

    const contentType = upstream.headers.get("content-type") || "";
    
    // Only sanitize HTML responses
    if (contentType.includes("text/html")) {
      const html = await upstream.text();
      const sanitized = sanitizeHtml(html, decoded);
      return new Response(sanitized, {
        headers: {
          ...corsHeaders,
          "Content-Type": "text/html; charset=utf-8",
        },
      });
    }

    // Pass through non-HTML content as-is
    const body = await upstream.arrayBuffer();
    return new Response(body, {
      headers: {
        ...corsHeaders,
        "Content-Type": contentType,
      },
    });
  } catch (e) {
    // On any error, return empty response so iframe doesn't break
    return new Response(
      `<html><body style="background:#000;color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif"><p>Loading player... If nothing appears, try another server.</p></body></html>`,
      { status: 200, headers: { ...corsHeaders, "Content-Type": "text/html" } }
    );
  }
});
