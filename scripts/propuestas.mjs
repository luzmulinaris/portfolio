#!/usr/bin/env node
/**
 * Job proposals helper.
 *
 *   npm run propuestas:indice   → writes privado/indice.html (internal index:
 *                                 agency ↔ code, link and a ready email draft)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataPath = join(root, 'privado', 'propuestas.json');
const SITE = 'https://luzmulinaris.com';

const proposals = JSON.parse(readFileSync(dataPath, 'utf8'));

// Contact details come from the site's CV data so they never drift.
const cv = readFileSync(join(root, 'src', 'data', 'cv.ts'), 'utf8');
const email = cv.match(/email:\s*'([^']+)'/)?.[1] ?? '';
const phone = cv.match(/phone:\s*'([^']+)'/)?.[1] ?? '';

const codes = new Set();
for (const p of proposals) {
  if (!/^[a-z0-9]{5,12}$/.test(p.code)) throw new Error(`Código inválido: ${p.code}`);
  if (['es', 'en', 'projects', 'images'].includes(p.code)) throw new Error(`Código reservado: ${p.code}`);
  if (codes.has(p.code)) throw new Error(`Código repetido: ${p.code}`);
  codes.add(p.code);
}

const cmd = process.argv[2];

if (cmd === 'indice') {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);

  const rows = proposals.map((p) => {
    const url = `${SITE}/${p.code}/`;
    const body = [
      `Hola, equipo de ${p.agency}:`,
      '',
      `Soy Luz Mulinaris, diseñadora gráfica de Córdoba. ${p.email.hook}`,
      '',
      url,
      '',
      `Ahí cuento quién soy, qué trabajos míos se relacionan con lo que hacen y qué podría aportar como ${lower(p.role)}. Al final está el acceso a mi portfolio completo.`,
      '',
      '¡Muchas gracias por su tiempo!',
      '',
      'Luz Mulinaris',
      `${phone} · ${email}`,
    ].join('\n');
    return { p, url, body };
  });

  const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Índice privado de propuestas · Luz Mulinaris</title>
<style>
  :root { --ink:#161310; --cream:#edeade; --pink:#b83269; --line:#cdc7b4; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--cream); color:var(--ink); font:16px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; }
  main { max-width: 72rem; margin: 0 auto; padding: 3rem 1.5rem 5rem; }
  h1 { font-size: 2.2rem; margin: 0; letter-spacing: -0.02em; }
  .warn { margin: 1rem 0 2.5rem; padding: .9rem 1.1rem; border-left: 4px solid var(--pink); background:#f5f3ea; }
  table { width:100%; border-collapse: collapse; margin-bottom: 3rem; }
  th, td { text-align:left; padding:.7rem .6rem; border-bottom:1px solid var(--line); vertical-align: top; }
  th { font-size:.75rem; text-transform:uppercase; letter-spacing:.12em; color:#6b6557; }
  code { font: 600 1rem ui-monospace, Consolas, monospace; background:#fff; padding:.15rem .45rem; border-radius:4px; }
  a { color: var(--pink); }
  button { font: inherit; font-size:.8rem; cursor:pointer; border:1px solid var(--ink); background:transparent; border-radius:99px; padding:.25rem .8rem; }
  button.ok { background: var(--ink); color: var(--cream); }
  details { border-top: 1px solid var(--line); padding: 1rem 0; }
  summary { cursor:pointer; font-weight:600; }
  .meta { color:#6b6557; font-size:.9rem; margin:.5rem 0; }
  pre { white-space: pre-wrap; background:#fff; padding:1rem; border-radius:6px; font: .92rem/1.55 system-ui, sans-serif; }
  .row { display:flex; gap:.5rem; align-items:center; flex-wrap:wrap; }
</style>
</head>
<body>
<main>
  <h1>Índice privado de propuestas</h1>
  <p class="warn"><strong>Solo para uso interno.</strong> Este índice no se publica en el sitio. Mandá a cada agencia únicamente su propio link: ninguna página enlaza a las otras.</p>

  <table>
    <thead><tr><th>Agencia</th><th>Rol</th><th>Código</th><th>Link</th></tr></thead>
    <tbody>
${rows
  .map(
    ({ p, url }) => `      <tr>
        <td><strong>${esc(p.agency)}</strong></td>
        <td>${esc(p.role)}</td>
        <td><code>${esc(p.code)}</code></td>
        <td class="row"><a href="${url}" target="_blank" rel="noopener">${url}</a> <button data-copy="${esc(url)}">Copiar</button></td>
      </tr>`,
  )
  .join('\n')}
    </tbody>
  </table>

  <h2>Mails listos para enviar</h2>
${rows
  .map(
    ({ p, url, body }) => `  <details>
    <summary>${esc(p.agency)} · <code>${esc(p.code)}</code></summary>
    <p class="meta"><strong>Por dónde:</strong> ${esc(p.email.channel)}</p>
    <p class="row"><strong>Asunto:</strong> ${esc(p.email.subject)} <button data-copy="${esc(p.email.subject)}">Copiar asunto</button></p>
    <pre>${esc(body)}</pre>
    <p class="row"><button data-copy="${esc(body)}">Copiar mail</button> <a href="${url}" target="_blank" rel="noopener">Abrir la propuesta</a></p>
  </details>`,
  )
  .join('\n')}
</main>
<script>
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-copy]');
    if (!b) return;
    await navigator.clipboard.writeText(b.dataset.copy);
    const t = b.textContent; b.textContent = '¡Copiado!'; b.classList.add('ok');
    setTimeout(() => { b.textContent = t; b.classList.remove('ok'); }, 1400);
  });
</script>
</body>
</html>
`;
  const out = join(root, 'privado', 'indice.html');
  writeFileSync(out, html);
  console.log(`Índice: ${out} (${proposals.length} propuestas)`);
} else {
  console.log('Uso: node scripts/propuestas.mjs indice');
  process.exit(1);
}
