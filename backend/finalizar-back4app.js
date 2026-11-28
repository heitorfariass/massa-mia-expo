// Finaliza a configuração do app novo no Back4App:
//   1. cria as colunas `papel` e `nome` na classe _User;
//   2. marca a conta "proprietario" com papel = proprietario;
//   3. confere o resultado.
//
// Precisa da Master Key em ../.env.seed.local (arquivo ignorado pelo git):
//   PARSE_MASTER_KEY=sua_master_key
//
// Uso: node backend/finalizar-back4app.js

require('./chaves.js');

const SERVIDOR = (process.env.PARSE_SERVER_URL || 'https://parseapi.back4app.com').replace(/\/+$/, '');
const APP_ID = process.env.PARSE_APP_ID;
const MASTER_KEY = process.env.PARSE_MASTER_KEY;

const CABECALHOS = {
  'X-Parse-Application-Id': APP_ID,
  'X-Parse-Master-Key': MASTER_KEY,
  'Content-Type': 'application/json',
};

async function pedir(metodo, caminho, corpo) {
  const resposta = await fetch(SERVIDOR + caminho, {
    method: metodo,
    headers: CABECALHOS,
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
    signal: AbortSignal.timeout(20000),
  });
  const texto = await resposta.text();
  let json = {};
  try {
    json = JSON.parse(texto);
  } catch {
    json = { erro: texto.slice(0, 200) };
  }
  if (!resposta.ok) {
    const erro = new Error(json.error || json.erro || 'falha desconhecida');
    erro.codigo = json.code;
    throw erro;
  }
  return json;
}

async function criarColunaSeFaltar(campo) {
  try {
    await pedir('PUT', '/schemas/_User', {
      className: '_User',
      fields: { [campo]: { type: 'String' } },
    });
    console.log(`- coluna ${campo}: criada`);
  } catch (erro) {
    // 255 = já existe
    if (erro.codigo === 255) console.log(`- coluna ${campo}: já existia`);
    else throw erro;
  }
}

async function usuarioPorNome(username) {
  const where = encodeURIComponent(JSON.stringify({ username }));
  const { results } = await pedir('GET', `/users?where=${where}&limit=1`);
  return results[0];
}

async function marcar(user) {
  await pedir('PUT', `/users/${user.objectId}`, {
    papel: user.username === 'proprietario' ? 'proprietario' : undefined,
    nome: user.username === 'proprietario' ? 'Proprietário' : 'Funcionário',
  });
}

async function manter() {
  if (!APP_ID) throw new Error('App ID não encontrado no .env.local.');
  if (!MASTER_KEY) {
    throw new Error(
      'Master Key não encontrada. Crie o arquivo .env.seed.local na raiz do projeto com:\n' +
        '  PARSE_MASTER_KEY=sua_master_key\n' +
        '(Back4App › App Settings/Settings › Master Key). O arquivo já é ignorado pelo git.'
    );
  }

  console.log('== colunas em _User ==');
  await criarColunaSeFaltar('papel');
  await criarColunaSeFaltar('nome');

  console.log('\n== contas ==');
  for (const username of ['proprietario', 'funcionario']) {
    const user = await usuarioPorNome(username);
    if (!user) {
      console.log(`- ${username}: não existe (crie pelo app ou pelo README)`);
      continue;
    }
    await marcar(user);
    console.log(`- ${username}: atualizado`);
  }

  console.log('\n== conferência ==');
  const where = encodeURIComponent(JSON.stringify({ papel: 'proprietario' }));
  const { count } = await pedir('GET', `/users?where=${where}&count=1&limit=0`);
  console.log(`- usuários com papel=proprietario: ${count}`);
}

manter().catch((erro) => {
  console.error('Erro:', erro.message);
  process.exit(1);
});
