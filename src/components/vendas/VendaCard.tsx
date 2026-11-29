import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, StatusBadge } from '@/components/ui';
import { NOMES, dataBR } from '@/lib/format';
import type { Venda } from '@/lib/types';
import { colors, fontFamily, fontSize, radius, spacing } from '@/theme';
import { formatCurrency } from '@/utils/format';

type Props = {
  venda: Venda;
  podeRemover: boolean;
  removendo: boolean;
  onEditar?: () => void;
  onRemover: () => void;
};

export function VendaCard({ venda, podeRemover, removendo, onEditar, onRemover }: Props) {
  const avaliacao = Number.isInteger(venda.avaliacao) && venda.avaliacao >= 1 && venda.avaliacao <= 5
    ? venda.avaliacao : 0;
  return (
    <Card style={styles.card}>
      <View style={styles.topo}>
        <View style={styles.flex}>
          <Text style={styles.title}>Venda #{venda.numPedido ?? '—'}</Text>
          <Text style={styles.muted}>{venda.data ? dataBR(venda.data) : 'Data não informada'}</Text>
        </View>
        <StatusBadge status={venda.status || 'Não informado'} />
      </View>
      <Text style={styles.value}><Text style={styles.label}>Cliente: </Text>{venda.cliente || 'Não informado'}</Text>
      <View style={styles.products}>
        {venda.itens?.length ? venda.itens.map((item, index) => (
          <Text key={`${item.produtoId}-${index}`} style={styles.value}>
            {item.quantidade}x {item.descricao || 'Produto não informado'}
          </Text>
        )) : <Text style={styles.muted}>Nenhum item informado</Text>}
      </View>
      <View style={styles.row}>
        <Text style={[styles.value, styles.flex]}><Text style={styles.label}>Pagamento: </Text>{NOMES[venda.formaPagamento] || venda.formaPagamento || 'Não informado'}</Text>
        <Text style={styles.total}>{formatCurrency(venda.total)}</Text>
      </View>
      <View style={styles.rating}>
        <Text style={styles.label}>Avaliação</Text>
        {avaliacao ? <View style={styles.stars} accessible accessibilityLabel={`${avaliacao} de 5 estrelas`}>
          {Array.from({ length: 5 }, (_, index) => <SymbolView key={index} name={index < avaliacao ? { ios: 'star.fill', android: 'star', web: 'star' } : { ios: 'star', android: 'star_outline', web: 'star_outline' }} size={20} tintColor={colors.accentDark} />)}
        </View> : <Text style={styles.muted}>Sem avaliação</Text>}
      </View>
      <View style={styles.actions}>
        <Button label="Editar" onPress={onEditar} disabled={!onEditar} accessibilityHint={!onEditar ? 'Edição ainda indisponível' : undefined} fullWidth={false} style={styles.action} />
        {podeRemover ? <Pressable accessibilityRole="button" accessibilityLabel={`Remover venda ${venda.numPedido}`} accessibilityState={{ disabled: removendo }} disabled={removendo} onPress={onRemover} style={[styles.remove, removendo && styles.disabled]}><Text style={styles.removeText}>Remover</Text></Pressable> : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { borderColor: '#e9dfc8', shadowOpacity: 0, elevation: 0, gap: spacing.sm },
  topo: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  flex: { flex: 1 },
  title: { fontFamily: fontFamily.display, fontSize: fontSize.lg, color: colors.text },
  muted: { fontFamily: fontFamily.body, fontSize: fontSize.sm, color: colors.textMuted },
  products: { gap: spacing.xs, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#e9dfc8', paddingVertical: spacing.sm },
  label: { fontFamily: fontFamily.bodyBold, fontSize: fontSize.sm, color: colors.textMuted },
  value: { fontFamily: fontFamily.body, fontSize: fontSize.md, color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  total: { fontFamily: fontFamily.display, fontSize: fontSize.lg, color: colors.text },
  rating: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  stars: { flexDirection: 'row' },
  actions: { flexDirection: 'row', gap: spacing.sm, borderTopWidth: 1, borderTopColor: '#e9dfc8', paddingTop: spacing.md },
  action: { flex: 1 },
  remove: { flex: 1, minHeight: 46, borderWidth: 1.5, borderColor: colors.danger, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  removeText: { fontFamily: fontFamily.bodyBold, fontSize: fontSize.md, color: colors.danger },
  disabled: { opacity: 0.5 },
});
