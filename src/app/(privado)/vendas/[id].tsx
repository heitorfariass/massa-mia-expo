import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AlertMessage, Button, Card, DateField, EmptyState, Header, ItemRow, Screen, SelectField, TextField } from '@/components/ui';
import { buscarVendaParaEdicao, listarProdutos, validarVenda } from '@/lib/backend';
import { FORMAS_PAGAMENTO, NOMES, STATUS_VENDA, real } from '@/lib/format';
import type { FormaPagamento, ItemEntrada, Produto, StatusVenda, VendaEdicao } from '@/lib/types';
import { useAuth } from '@/store/auth';
import { useDados } from '@/store/dados';
import { colors, fontFamily, fontSize, radius, spacing } from '@/theme';

const pagamentos = FORMAS_PAGAMENTO.map((value) => ({ value, label: NOMES[value] }));
const statusOpcoes = STATUS_VENDA.map((value) => ({ value, label: NOMES[value] }));
const avaliacoes = [...[5, 4, 3, 2, 1].map((nota) => ({ value: String(nota), label: `${nota} de 5` })), { value: '0', label: 'Sem avaliação' }];

export default function EditarVendaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const usuario = useAuth((state) => state.usuario);
  const [venda, setVenda] = useState<VendaEdicao | null>(null);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const voltar = useCallback(() => { if (router.canGoBack()) router.back(); else router.replace('/vendas'); }, [router]);

  useEffect(() => {
    let ativo = true;
    async function carregar() {
      setCarregando(true);
      setErro(null);
      try {
        const [vendaEncontrada, cardapio] = await Promise.all([buscarVendaParaEdicao(id), listarProdutos()]);
        if (!ativo) return;
        setVenda(vendaEncontrada);
        setProdutos(cardapio);
      } catch (e) {
        if (ativo) setErro(e instanceof Error ? e.message : 'Não foi possível carregar a venda.');
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    void carregar();
    return () => { ativo = false; };
  }, [id, tentativa]);

  const area = usuario?.papel === 'funcionario' ? 'Funcionário' : 'Proprietário';
  const painel = usuario?.papel === 'funcionario' ? '/funcionario' : '/proprietario';
  const header = <Header area={area} painel={painel} pagina="Editar venda" onBack={voltar} />;
  return (
    <Screen header={header}>
      <View style={styles.page}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>GESTÃO DO RESTAURANTE · VENDAS</Text>
          <Text style={styles.title}>Editar venda</Text>
          <Text style={styles.intro}>Atualize os dados do pedido.</Text>
        </View>
        {carregando ? <AlertMessage variant="loading" message="Carregando venda e cardápio..." /> :
          erro ? <><AlertMessage variant="error" title="Não foi possível carregar a venda" message={erro} /><Button label="Tentar novamente" variant="outline" onPress={() => setTentativa((n) => n + 1)} /><Button label="Voltar" variant="outline" onPress={voltar} /></> :
          !venda ? <EmptyState title="Venda não encontrada" description="A venda pode ter sido removida." actionLabel="Voltar às vendas" onAction={voltar} /> :
          <Formulario venda={venda} produtos={produtos} voltar={voltar} />}
      </View>
    </Screen>
  );
}

function Formulario({ venda, produtos, voltar }: { venda: VendaEdicao; produtos: Produto[]; voltar: () => void }) {
  const editarVenda = useDados((state) => state.editarVenda);
  const [data, setData] = useState(venda.data);
  const [cliente, setCliente] = useState(venda.cliente);
  const [pagamento, setPagamento] = useState<FormaPagamento>(venda.formaPagamento);
  const [status, setStatus] = useState<StatusVenda>(venda.status);
  const [avaliacao, setAvaliacao] = useState(String(venda.avaliacao ?? 5));
  const [motivo, setMotivo] = useState(venda.motivoCancelamento || '');
  const [itens, setItens] = useState<ItemEntrada[]>(() => venda.itens.map(({ produtoId, quantidade }) => ({ produtoId, quantidade })));
  const [produtoId, setProdutoId] = useState<string | null>(null);
  const [quantidade, setQuantidade] = useState('1');
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const enviando = useRef(false);
  const opcoesProduto = produtos.map((produto) => ({ value: produto.objectId, label: `${produto.descricao} — ${real(produto.preco)}` }));
  const produtoPorId = (id: string) => produtos.find((produto) => produto.objectId === id);
  const itemOriginal = (id: string) => venda.itens.find((item) => item.produtoId === id);
  const preco = (id: string) => itemOriginal(id)?.preco ?? produtoPorId(id)?.preco ?? 0;
  const total = itens.reduce((soma, item) => soma + preco(item.produtoId) * item.quantidade, 0);

  function adicionar() {
    const qtd = Number(quantidade);
    if (!produtoId) { setErro('Selecione o produto para adicionar.'); return; }
    if (!Number.isSafeInteger(qtd) || qtd < 1 || qtd > 999) { setErro('A quantidade deve ser de 1 a 999.'); return; }
    setErro(null);
    setItens((atuais) => atuais.some((item) => item.produtoId === produtoId)
      ? atuais.map((item) => item.produtoId === produtoId ? { ...item, quantidade: Math.min(item.quantidade + qtd, 999) } : item)
      : [...atuais, { produtoId, quantidade: qtd }]);
    setProdutoId(null);
    setQuantidade('1');
  }

  async function salvar() {
    if (enviando.current) return;
    const dados = { data, cliente: cliente.trim(), formaPagamento: pagamento, status, avaliacao: Number(avaliacao), motivoCancelamento: motivo.trim(), itens };
    const erroValidacao = validarVenda(dados, true);
    if (erroValidacao) { setErro(erroValidacao); return; }
    if (new Set(venda.itens.map((item) => item.produtoId)).size !== venda.itens.length) {
      setErro('Esta venda possui linhas repetidas do mesmo produto e não pode ser editada com segurança.');
      return;
    }
    enviando.current = true;
    setSalvando(true);
    setErro(null);
    try {
      await editarVenda(venda.objectId, dados, venda.itens);
      voltar();
    } catch (e) {
      setErro((e instanceof Error ? e.message : 'Não foi possível salvar a venda.') + ' Confira os dados na listagem antes de tentar novamente, pois parte da atualização pode ter sido salva.');
    } finally {
      enviando.current = false;
      setSalvando(false);
    }
  }

  return <>
    <Card title="Informações da venda" subtitle="* Campos obrigatórios">
      <View style={styles.numero}><Text style={styles.numeroLabel}>Número da venda</Text><Text style={styles.numeroValor}>{venda.numPedido ?? '—'}</Text></View>
      <DateField label="Data da venda" value={data} onChange={setData} required />
      <TextField label="Nome do cliente" value={cliente} onChangeText={setCliente} maxLength={100} autoComplete="name" required />
      <SelectField label="Forma de pagamento" value={pagamento} options={pagamentos} onChange={(valor) => setPagamento(valor as FormaPagamento)} />
      <SelectField label="Status da venda" value={status} options={statusOpcoes} onChange={(valor) => setStatus(valor as StatusVenda)} />
      {status === 'SERVIDO' ? <SelectField label="Avaliação do cliente" value={avaliacao} options={avaliacoes} onChange={setAvaliacao} /> : null}
    </Card>
    {status === 'SERVIDO' ? <Card title="Itens do pedido" subtitle="Escolha o produto e a quantidade.">
      <SelectField label="Produto" placeholder="Selecione o produto" value={produtoId} options={opcoesProduto} onChange={setProdutoId} emptyMessage="Nenhum produto encontrado" />
      <TextField label="Quantidade" value={quantidade} onChangeText={(texto) => setQuantidade(texto.replace(/\D/g, '').slice(0, 3))} keyboardType="number-pad" inputMode="numeric" maxLength={3} />
      <Button label="+ Adicionar item" variant="outline" onPress={adicionar} />
      {itens.length === 0 ? <AlertMessage variant="empty" message="Nenhum item adicionado ainda." /> : <View style={styles.itens}>{itens.map((item) => <ItemRow key={item.produtoId} produto={itemOriginal(item.produtoId)?.descricao ?? produtoPorId(item.produtoId)?.descricao ?? 'Produto'} quantidade={item.quantidade} precoUnitario={preco(item.produtoId)} subtotal={preco(item.produtoId) * item.quantidade} onRemove={() => setItens((atuais) => atuais.filter((atual) => atual.produtoId !== item.produtoId))} />)}</View>}
      <View style={styles.total}><Text style={styles.totalLabel}>Total da venda</Text><Text style={styles.totalValor}>{real(total)}</Text></View>
    </Card> : <Card title="Cancelamento"><TextField label="Motivo do cancelamento" placeholder="Ex.: Cliente desistiu" value={motivo} onChangeText={setMotivo} maxLength={200} multiline required /></Card>}
    {erro ? <AlertMessage variant="error" title="Não foi possível salvar" message={erro} /> : null}
    <Button label="Salvar alterações" variant="danger" size="lg" loading={salvando} disabled={salvando} onPress={() => void salvar()} />
    <Button label="Cancelar" variant="outline" disabled={salvando} onPress={voltar} />
  </>;
}

const styles = StyleSheet.create({
  page: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: spacing.xl, paddingBottom: spacing.xxl },
  heading: { gap: spacing.xs },
  eyebrow: { fontFamily: fontFamily.bodyBold, fontSize: fontSize.xs, letterSpacing: 0.6, color: colors.dangerDark },
  title: { fontFamily: fontFamily.displayBold, fontSize: fontSize.xxl, color: colors.text },
  intro: { fontFamily: fontFamily.body, fontSize: fontSize.md, lineHeight: 22, color: colors.textMuted },
  numero: { gap: 2, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.primaryLight, borderWidth: 1, borderColor: colors.border },
  numeroLabel: { fontFamily: fontFamily.bodyBold, fontSize: fontSize.xs, color: colors.textMuted },
  numeroValor: { fontFamily: fontFamily.display, fontSize: fontSize.lg, color: colors.text },
  itens: { gap: spacing.sm },
  total: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.accentLight, borderWidth: 1, borderColor: colors.accent },
  totalLabel: { fontFamily: fontFamily.bodyBold, fontSize: fontSize.md, color: colors.text },
  totalValor: { fontFamily: fontFamily.displayBold, fontSize: fontSize.xl, color: colors.dangerDark },
});
