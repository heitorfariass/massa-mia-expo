import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { AlertMessage, Button, ConfirmDialog, EmptyState, Header, Screen } from '@/components/ui';
import { VendaCard } from '@/components/vendas/VendaCard';
import type { Venda } from '@/lib/types';
import { useAuth } from '@/store/auth';
import { useDados } from '@/store/dados';
import { colors, fontFamily, fontSize, spacing } from '@/theme';

export default function VendasScreen() {
  const router = useRouter();
  const usuario = useAuth((state) => state.usuario);
  const hidratado = useAuth((state) => state.hidratado);
  const vendas = useDados((state) => state.vendas);
  const carregando = useDados((state) => state.carregando.vendas);
  const erro = useDados((state) => state.erros.vendas);
  const carregarVendas = useDados((state) => state.carregarVendas);
  const removerVenda = useDados((state) => state.removerVenda);
  const [selecionada, setSelecionada] = useState<Venda | null>(null);
  const [removendo, setRemovendo] = useState(false);
  const [erroRemocao, setErroRemocao] = useState<string | null>(null);
  const [iniciou, setIniciou] = useState(false);
  const operacao = useRef(false);
  const funcionario = usuario?.papel === 'funcionario';
  const painel = funcionario ? '/funcionario' : '/proprietario';

  const atualizar = useCallback(async () => {
    if (!usuario || operacao.current || useDados.getState().carregando.vendas) return;
    operacao.current = true;
    setIniciou(true);
    try { await carregarVendas(); } finally { operacao.current = false; }
  }, [usuario, carregarVendas]);

  useFocusEffect(useCallback(() => { void atualizar(); }, [atualizar]));

  async function confirmarRemocao() {
    if (!selecionada || !funcionario || operacao.current || useDados.getState().carregando.vendas) return;
    operacao.current = true;
    setRemovendo(true);
    setErroRemocao(null);
    try {
      await removerVenda(selecionada.objectId);
      setSelecionada(null);
    } catch (e) {
      setSelecionada(null);
      setErroRemocao(e instanceof Error ? e.message : 'Não foi possível remover a venda.');
    } finally {
      operacao.current = false;
      setRemovendo(false);
    }
  }

  return (
    <Screen scroll={false} padded={false} style={styles.screen} header={<Header area={usuario ? (funcionario ? 'Funcionário' : 'Proprietário') : undefined} pagina="Vendas" painel={painel} onBack={() => router.replace(usuario ? painel : '/')} />}>
      <FlatList
        data={usuario ? vendas : []}
        keyExtractor={(venda) => venda.objectId}
        contentContainerStyle={styles.content}
        refreshing={carregando && iniciou}
        onRefresh={() => void atualizar()}
        ListHeaderComponent={<View style={styles.heading}>
          <Text style={styles.eyebrow}>GESTÃO DO RESTAURANTE</Text>
          <Text style={styles.title}>Vendas registradas</Text>
          <Text style={styles.description}>Consulte as vendas realizadas no restaurante.</Text>
          {!usuario && hidratado ? <AlertMessage variant="error" message="Entre na sua conta para consultar as vendas." /> : null}
          {erroRemocao ? <AlertMessage variant="error" title="Erro ao remover venda" message={erroRemocao} /> : null}
          {erro && usuario ? <><AlertMessage variant="error" title="Não foi possível carregar as vendas" message={erro} /><Button label="Tentar novamente" variant="outline" onPress={() => void atualizar()} /></> : null}
          {usuario && (!iniciou || (carregando && vendas.length === 0)) ? <AlertMessage variant="loading" message="Carregando vendas..." /> : null}
        </View>}
        ListEmptyComponent={!!usuario && iniciou && !carregando && !erro ? <EmptyState title="Nenhuma venda encontrada" description="As vendas registradas aparecerão aqui." /> : undefined}
        renderItem={({ item }) => <VendaCard venda={item} podeRemover={funcionario} removendo={removendo || carregando} onEditar={() => router.push({ pathname: '/vendas/[id]', params: { id: item.objectId } })} onRemover={() => { setErroRemocao(null); setSelecionada(item); }} />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
      <ConfirmDialog visible={!!selecionada} title="Remover venda" message={`Deseja remover a venda #${selecionada?.numPedido ?? '—'}? Esta ação não pode ser desfeita.`} confirmLabel="Remover" destructive loading={removendo} onConfirm={() => void confirmarRemocao()} onCancel={() => { if (!removendo) setSelecionada(null); }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: '#FFEB88' },
  content: { flexGrow: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xxxl },
  heading: { gap: spacing.sm, marginBottom: spacing.xl },
  eyebrow: { fontFamily: fontFamily.bodyBold, fontSize: fontSize.xs, color: colors.danger, letterSpacing: 1 },
  title: { fontFamily: fontFamily.display, fontSize: fontSize.xxl, color: colors.text },
  description: { fontFamily: fontFamily.body, fontSize: fontSize.md, color: colors.textMuted },
  separator: { height: spacing.md },
});
