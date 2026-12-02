import type { APIRoute } from 'astro';
import { resolveBuildCommit } from '../../scripts/lib/release.mjs';

export const GET: APIRoute = () => new Response(JSON.stringify({ commit: resolveBuildCommit() }), {
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex',
  },
});
