const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT_DIR = path.resolve(__dirname, '..');
const DOCS_OUTPUT_DIR = path.join(ROOT_DIR, 'documentation');
const TSCONFIG_PATH = path.join(ROOT_DIR, 'tsconfig.app.json');

const LANGUAGES = [
  {
    code: 'es',
    locale: 'es-ES',
    name: '🇪🇸 Español',
    includesDir: path.join(ROOT_DIR, 'docs', 'es'),
    includesName: 'Manuales de Usuario'
  },
  {
    code: 'en',
    locale: 'en-US',
    name: '🇺🇸 English',
    includesDir: path.join(ROOT_DIR, 'docs', 'en'),
    includesName: 'User Manuals'
  },
  {
    code: 'pt',
    locale: 'pt-BR',
    name: '🇧🇷 Português',
    includesDir: path.join(ROOT_DIR, 'docs', 'pt'),
    includesName: 'Manuais do Usuário'
  }
];

function log(msg) {
  console.log(`[DOCS-BUILD] ${msg}`);
}

function buildCompodocForLanguage(lang) {
  const outputDir = `documentation/${lang.code}`;
  const includesDir = `docs/${lang.code}`;
  log(`Iniciando compilacion Compodoc para ${lang.name} en ${outputDir}...`);

  const cmd = [
    'npx',
    '@compodoc/compodoc',
    '-p',
    'tsconfig.app.json',
    '-d',
    `"${outputDir}"`,
    '--language',
    lang.locale,
    '--includes',
    `"${includesDir}"`,
    '--includesName',
    `"${lang.includesName}"`,
    '--theme',
    'material',
    '--hideGenerator'
  ].join(' ');

  execSync(cmd, { cwd: ROOT_DIR, stdio: 'inherit' });
  log(`Compilacion completada con exito para ${lang.name}.`);
}

function generateRootIndex() {
  log('Generando archivo raiz documentation/index.html...');
  const htmlContent = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ATS Web App - Documentación Técnica y Manuales</title>
  <script>
    (function() {
      var savedLang = localStorage.getItem('compodoc_lang');
      var browserLang = (navigator.language || navigator.userLanguage || '').toLowerCase();
      var target = 'es';
      if (savedLang === 'en' || savedLang === 'pt' || savedLang === 'es') {
        target = savedLang;
      } else if (browserLang.startsWith('pt')) {
        target = 'pt';
      } else if (browserLang.startsWith('en')) {
        target = 'en';
      }
      window.location.replace('./' + target + '/index.html');
    })();
  </script>
</head>
<body style="font-family: system-ui, -apple-system, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #f8fafc; color: #1e293b;">
  <div style="text-align: center; padding: 2rem; background: white; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); max-width: 450px;">
    <h2 style="margin-top: 0;">ATS Web App Docs</h2>
    <p>Redirigiendo a la documentación...</p>
    <div style="margin-top: 1rem; display: flex; gap: 8px; justify-content: center;">
      <a href="./es/index.html" style="padding: 6px 12px; border: 1px solid #cbd5e1; border-radius: 6px; text-decoration: none; color: #0f172a;">🇪🇸 Español</a>
      <a href="./en/index.html" style="padding: 6px 12px; border: 1px solid #cbd5e1; border-radius: 6px; text-decoration: none; color: #0f172a;">🇺🇸 English</a>
      <a href="./pt/index.html" style="padding: 6px 12px; border: 1px solid #cbd5e1; border-radius: 6px; text-decoration: none; color: #0f172a;">🇧🇷 Português</a>
    </div>
  </div>
</body>
</html>`;

  fs.writeFileSync(path.join(DOCS_OUTPUT_DIR, 'index.html'), htmlContent, 'utf-8');
}

function getHtmlFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getHtmlFiles(fullPath));
    } else if (file.endsWith('.html')) {
      results.push(fullPath);
    }
  }
  return results;
}

function injectLanguageSelector() {
  log('Inyectando selector de idioma interactivo en todos los archivos HTML generados...');

  const injectionScriptAndStyle = `
<style id="compodoc-lang-custom-styles">
  .compodoc-lang-container {
    display: inline-flex;
    align-items: center;
    margin-left: 15px;
    margin-right: 15px;
    z-index: 1050;
  }
  .compodoc-lang-select {
    appearance: none;
    -webkit-appearance: none;
    -moz-appearance: none;
    background-color: #ffffff;
    color: #0f172a;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    padding: 4px 28px 4px 10px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23475569' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
    background-repeat: no-repeat;
    background-position: right 8px center;
    background-size: 14px;
    box-shadow: 0 1px 2px rgba(0,0,0,0.05);
    transition: all 0.2s ease-in-out;
  }
  .compodoc-lang-select:hover {
    border-color: #3b82f6;
  }
  body.dark .compodoc-lang-select,
  [data-theme="dark"] .compodoc-lang-select {
    background-color: #1e293b;
    color: #f8fafc;
    border-color: #334155;
    background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
  }
</style>
<script id="compodoc-lang-custom-script">
  function onCompodocLanguageChange(event) {
    var newLang = event.target.value;
    if (!newLang) return;
    localStorage.setItem('compodoc_lang', newLang);

    var currentPath = window.location.pathname;
    // Identificar el bloque /es/, /en/ o /pt/ en el path
    var match = currentPath.match(/(.*?\\/)(es|en|pt)(\\/.*)?$/);
    if (match) {
      var basePath = match[1];
      var restPath = match[3] || '/index.html';
      window.location.href = basePath + newLang + restPath;
    } else {
      window.location.href = '../' + newLang + '/index.html';
    }
  }
</script>
`;

  for (const lang of LANGUAGES) {
    const langDir = path.join(DOCS_OUTPUT_DIR, lang.code);
    if (!fs.existsSync(langDir)) continue;

    const htmlFiles = getHtmlFiles(langDir);
    log(`Procesando ${htmlFiles.length} archivos HTML para [${lang.code}]...`);

    const selectorHtml = `
      <div class="compodoc-lang-container">
        <select id="compodoc-lang-select" class="compodoc-lang-select" onchange="onCompodocLanguageChange(event)" aria-label="Idioma de documentacion">
          <option value="es" ${lang.code === 'es' ? 'selected' : ''}>🇪🇸 Español</option>
          <option value="en" ${lang.code === 'en' ? 'selected' : ''}>🇺🇸 English</option>
          <option value="pt" ${lang.code === 'pt' ? 'selected' : ''}>🇧🇷 Português</option>
        </select>
      </div>
    `;

    for (const filePath of htmlFiles) {
      let content = fs.readFileSync(filePath, 'utf-8');

      if (!content.includes('id="compodoc-lang-custom-styles"')) {
        content = content.replace('</head>', `${injectionScriptAndStyle}\n</head>`);
      }

      if (!content.includes('id="compodoc-lang-select"')) {
        // Inyectar en el header de navegacion
        if (content.includes('class="navbar-header"')) {
          content = content.replace(/(<div[^>]*class="navbar-header"[^>]*>)/i, `$1${selectorHtml}`);
        } else if (content.includes('class="navbar')) {
          content = content.replace(/(<nav[^>]*class="[^"]*navbar[^"]*"[^>]*>)/i, `$1${selectorHtml}`);
        } else if (content.includes('</header>')) {
          content = content.replace('</header>', `${selectorHtml}</header>`);
        } else {
          content = content.replace('<body>', `<body>${selectorHtml}`);
        }
      }

      fs.writeFileSync(filePath, content, 'utf-8');
    }
  }
  log('Selector de idioma inyectado correctamente en todas las paginas.');
}

function startServer(port = 8080) {
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf'
  };

  const server = http.createServer((req, res) => {
    let reqUrl = req.url.split('?')[0];
    if (reqUrl === '/') reqUrl = '/index.html';

    const filePath = path.join(DOCS_OUTPUT_DIR, decodeURIComponent(reqUrl));

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(`<h1>404 Not Found</h1><p>El archivo ${reqUrl} no existe.</p>`);
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = mimeTypes[ext] || 'application/octet-stream';
      res.setHeader('Content-Type', contentType);

      const stream = fs.createReadStream(filePath);
      stream.pipe(res);
    });
  });

  server.listen(port, () => {
    log(`Servidor local de documentacion iniciado en: http://localhost:${port}/`);
    log(`Presiona Ctrl+C para detener el servidor.`);
  });
}

function run() {
  const isServeOnly = process.argv.includes('--serve-only');
  const isServe = process.argv.includes('--serve') || process.argv.includes('-s');

  if (!isServeOnly) {
    if (!fs.existsSync(DOCS_OUTPUT_DIR)) {
      fs.mkdirSync(DOCS_OUTPUT_DIR, { recursive: true });
    }

    for (const lang of LANGUAGES) {
      buildCompodocForLanguage(lang);
    }

    generateRootIndex();
    injectLanguageSelector();
    log('Pipeline de documentacion multi-idioma finalizado con exito.');
  }

  if (isServe || isServeOnly) {
    startServer(8080);
  }
}

run();
