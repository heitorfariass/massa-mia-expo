// Lê as chaves dos arquivos locais e coloca em process.env.
// .env.local      -> App ID e JavaScript Key (as mesmas do app)
// .env.seed.local -> só a Master Key, usada por scripts administrativos (nunca no app)

const fs = require('node:fs');
const path = require('node:path');

const raiz = path.join(__dirname, '..');

for (const arquivo of ['.env.local', '.env.seed.local']) {
  const caminho = path.join(raiz, arquivo);
  if (!fs.existsSync(caminho)) continue;
  for (const linha of fs.readFileSync(caminho, 'utf8').split(/\r?\n/)) {
    const achado = linha.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)$/);
    if (!achado) continue;
    const [, nome, valor] = achado;
    if (!process.env[nome]) process.env[nome] = valor.trim().replace(/^["']|["']$/g, '');
  }
}

// Os nomes do app (EXPO_PUBLIC_*) viram os nomes usados pelos scripts.
process.env.PARSE_APP_ID = process.env.PARSE_APP_ID || process.env.EXPO_PUBLIC_PARSE_APP_ID;
process.env.PARSE_JS_KEY = process.env.PARSE_JS_KEY || process.env.EXPO_PUBLIC_PARSE_JS_KEY;
process.env.PARSE_SERVER_URL = process.env.PARSE_SERVER_URL || process.env.EXPO_PUBLIC_PARSE_SERVER_URL;
