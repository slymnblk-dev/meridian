// Packs the real app into one HTML file for a private preview link.
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const js = await build({ entryPoints: ['preview/entry.tsx'], bundle: true, minify: true, write: false, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, tsconfig: 'tsconfig.json' });
execFileSync('npx', ['@tailwindcss/cli', '-i', 'app/globals.css', '-o', 'preview/out.css', '--minify']);
const font = readFileSync('node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2').toString('base64');
const face = `@font-face{font-family:'Bricolage Grotesque Variable';font-weight:200 800;src:url(data:font/woff2;base64,${font}) format('woff2')}`;
writeFileSync('preview/meridian.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Meridian</title><meta name="claude:search" content="Meridian is a dark day planner. Add time blocks and see them on a 24 hour dial or as a list. Data stays in this browser."><style>${face}${readFileSync('preview/out.css', 'utf8')}</style></head><body><div id="root"></div><script>${js.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script></body></html>`);
