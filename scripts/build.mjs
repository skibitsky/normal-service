import { build } from 'esbuild';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const dev = process.argv.includes('--dev');
const fonts = [
  ['Barlow Condensed', 800],
  ['Barlow Condensed', 600],
  ['IBM Plex Mono', 500],
  ['Source Serif 4', 400],
  ['Source Serif 4', 400, 'italic'],
];
const fontCSS = (
  await Promise.all(
    fonts.map(async ([name, weight, style = 'normal']) => {
      const pkg = name.toLowerCase().replaceAll(' ', '-');
      const bytes = await readFile(
        'node_modules/@fontsource/' + pkg + '/files/' + pkg + '-latin-' + weight + '-' + style + '.woff2',
      );
      return `@font-face{font-family:"${name}";font-weight:${weight};font-style:${style};font-display:swap;src:url(data:font/woff2;base64,${bytes.toString('base64')}) format('woff2')}`;
    }),
  )
).join('\n');
const licenses =
  (await readFile('art/NOTICE.md', 'utf8')) +
  '\n' +
  (
    await Promise.all(
      ['three', ...new Set(fonts.map(([n]) => '@fontsource/' + n.toLowerCase().replaceAll(' ', '-')))].map(
        async (pkg) => pkg + '\n' + (await readFile('node_modules/' + pkg + '/LICENSE', 'utf8')),
      ),
    )
  ).join('\n\n');
async function page(debug) {
  const styles = await Promise.all(['src/theme.css', 'src/tools.css'].map((p) => readFile(p, 'utf8')));
  const css = styles.join('\n');
  const { outputFiles } = await build({
    entryPoints: ['src/index.ts'],
    format: 'iife',
    bundle: true,
    write: false,
    target: ['chrome110', 'safari16.4'],
    minify: !debug,
    legalComments: 'inline',
    loader: { '.wav': 'binary' },
    define: { __DEV__: debug ? 'true' : 'false' },
  });
  const js = outputFiles[0].text.replaceAll(/<\/script/gi, '<\\/script');
  return (await readFile('src/page.html', 'utf8'))
    .replace('/*STYLE*/', () => fontCSS)
    .replace('/*THEME*/', () => css)
    .replace('/*SCRIPT*/', () => js)
    .replace(
      '<!--LICENSES-->',
      () => '<template id="licences">' + licenses.replaceAll('&', '&amp;').replaceAll('<', '&lt;') + '</template>',
    );
}
if (dev) {
  createServer(async (req, res) => {
    try {
      if (req.url.startsWith('/favicon')) {
        res.writeHead(204);
        return res.end();
      }
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.end(await page(true));
    } catch (e) {
      console.error(e);
      res.writeHead(500);
      res.end(String(e));
    }
  }).listen(4177, '127.0.0.1', () => console.log('Normal Service at http://127.0.0.1:4177'));
} else {
  await mkdir('build', { recursive: true });
  await writeFile('build/dev.html', await page(true));
  const html = await page(false);
  await writeFile('Normal Service.html', html);
  await mkdir('docs', { recursive: true });
  const origin = 'https://skibitsky.github.io/normal-service/';
  const description =
    'Occupied Italy, April 1945. A radio worker has one night to fake the sound of peace. A half-hour story game with three endings.';
  const social = `<meta name="description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Radio San Vero">
<meta property="og:title" content="Normal Service">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${origin}">
<meta property="og:image" content="${origin}cover.jpg">
<meta property="og:image:width" content="1920">
<meta property="og:image:height" content="1080">
<meta property="og:image:alt" content="A red cable car passes over San Vero on an Italian lake">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Normal Service">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${origin}cover.jpg">`;
  await writeFile(
    'docs/index.html',
    html.replace('<title>Normal Service</title>', '<title>Normal Service</title>\n' + social),
  );
  console.log(
    'Normal Service.html • ' + (Buffer.byteLength(html) / 1024 / 1024).toFixed(2) + ' MiB, self-contained.',
  );
}
