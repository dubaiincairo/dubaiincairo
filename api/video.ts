export const config = {
  runtime: 'edge',
};

const VIDEO_URLS: Record<string, string> = {
  '1': 'https://tblfnxaedhmwydjqngnb.supabase.co/storage/v1/object/public/portal-videos/odoo-video-01.mp4',
  '2': 'https://github.com/dubaiincairo/dubaiincairobylovable/releases/download/v-odoo-training-videos/Odoo.s.Video.02.mp4',
  '3': 'https://github.com/dubaiincairo/dubaiincairobylovable/releases/download/v-odoo-training-videos/Odoo.s.Video.03.mp4',
  '4': 'https://github.com/dubaiincairo/dubaiincairobylovable/releases/download/v-odoo-training-videos/Odoo.s.Video.04.mp4',
  '5': 'https://github.com/dubaiincairo/dubaiincairobylovable/releases/download/v-odoo-training-videos/Odoo.s.Video.05.mp4',
  '6': 'https://github.com/dubaiincairo/dubaiincairobylovable/releases/download/v-odoo-training-videos/Odoo.s.Video.06.mp4',
  '7': 'https://github.com/dubaiincairo/dubaiincairobylovable/releases/download/v-odoo-training-videos/Odoo.s.Video.07.mp4',
  '8': 'https://github.com/dubaiincairo/dubaiincairobylovable/releases/download/v-odoo-training-videos/Odoo.s.Video.08.mp4',
  '9': 'https://github.com/dubaiincairo/dubaiincairobylovable/releases/download/v-odoo-training-videos/Odoo.s.Video.09.mp4',
};

// GitHub answers with a redirect to its file host, and with one more when the
// repository has been renamed. Follow them here, because fetch drops the Range
// header when it follows a redirect to another origin.
const MAX_REDIRECTS = 5;

async function resolveFileUrl(url: string): Promise<string> {
  let current = url;
  for (let i = 0; i < MAX_REDIRECTS && new URL(current).hostname === 'github.com'; i++) {
    const res = await fetch(current, { method: 'HEAD', redirect: 'manual' });
    const next = res.headers.get('location');
    if (!next) break;
    current = new URL(next, current).href;
  }
  return current;
}

// Client training videos. middleware.ts only lets a request through when the
// visitor's access code opens /portal/wdgroup/odooerp.
export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  }

  const id = new URL(req.url).searchParams.get('id') || '1';
  const targetUrl = Object.prototype.hasOwnProperty.call(VIDEO_URLS, id) ? VIDEO_URLS[id] : undefined;
  if (!targetUrl) {
    return new Response('Video not found', { status: 404 });
  }

  try {
    const upstream = await fetch(await resolveFileUrl(targetUrl), {
      method: req.method,
      headers: { range: req.headers.get('range') || 'bytes=0-' },
    });

    const headers = new Headers({
      'Content-Type': 'video/mp4',
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'private, max-age=3600',
    });
    for (const name of ['content-range', 'content-length', 'etag']) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }

    return new Response(req.method === 'HEAD' ? null : upstream.body, { status: upstream.status, headers });
  } catch (error) {
    console.error('Video proxy failed', error);
    return new Response('The video could not be loaded. Please try again.', { status: 502 });
  }
}
