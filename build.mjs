import {build} from 'esbuild';
import {cpSync,rmSync,writeFileSync} from 'node:fs';
const url=(process.env.SUPABASE_URL||'').trim().replace(/\/$/,'');
const key=(process.env.SUPABASE_PUBLISHABLE_KEY||'').trim();
if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)||!/^sb_publishable_[\w-]+$/.test(key)){
 throw new Error('Add SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY (sb_publishable_…) in Cloudflare Pages before building. Never use a secret key.')
}
rmSync('dist',{recursive:true,force:true});cpSync('assets','dist',{recursive:true});
await build({entryPoints:['src/login.js','src/board.js'],bundle:true,format:'esm',splitting:true,outdir:'dist',minify:true,target:'es2022',define:{SITE_URL:JSON.stringify(url),PUBLIC_KEY:JSON.stringify(key)}});
writeFileSync('dist/_headers',`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Cache-Control: no-cache
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' ${url}; img-src 'self' blob: data:; font-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'
`);
