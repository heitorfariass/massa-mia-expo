import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Card, Header, Screen } from "@/components/ui";
import { colors, fontFamily, fontSize, spacing } from "@/theme";

type Item = { titulo: string; descricao: string };

const PERFIS: Item[] = [
  {
    titulo: "Funcionário",
    descricao:
      "Registra, edita e remove as vendas do restaurante direto pelo celular.",
  },
  {
    titulo: "Proprietário",
    descricao:
      "Consulta as vendas e acompanha os indicadores do negócio nos relatórios.",
  },
];

const TECNOLOGIAS: Item[] = [
  {
    titulo: "Aplicativo",
    descricao: "Expo, React Native, Expo Router e TypeScript.",
  },
  {
    titulo: "Estado global",
    descricao: "Zustand, com a sessão do usuário salva no aparelho.",
  },
  {
    titulo: "Banco e regras",
    descricao: "Back4App (Parse Server e Cloud Code).",
  },
];

const EQUIPE: Item[] = [
  { titulo: "Camila Danielle Ramos Torquato", descricao: "RA 854556" },
  { titulo: "Heitor Farias Santos", descricao: "RA 853409" },
  {
    titulo: "Maria Clara Ribeiro Neves de A. Angelo",
    descricao: "RA 854922",
  },
  { titulo: "Nina Lira Henriques de Araújo", descricao: "RA 854887" },
  { titulo: "Rielly Luiza Duarte da Silva", descricao: "RA 854571" },
];

function Secao({ rotulo, itens }: { rotulo: string; itens: Item[] }) {
  return (
    <View style={styles.secao}>
      <Text style={styles.label}>{rotulo}</Text>
      <View style={styles.cards}>
        {itens.map((item, index) => (
          <Card key={item.titulo} style={styles.card}>
            <View style={styles.cardRow}>
              <View style={styles.numberCircle}>
                <Text style={styles.number}>
                  {String(index + 1).padStart(2, "0")}
                </Text>
              </View>
              <View style={styles.cardText}>
                <Text style={styles.cardTitle}>{item.titulo}</Text>
                <Text style={styles.cardDescription}>{item.descricao}</Text>
              </View>
            </View>
          </Card>
        ))}
      </View>
    </View>
  );
}

export default function Sobre() {
  const router = useRouter();

  return (
    <Screen
      edges={["top", "left", "right"]}
      style={styles.screen}
      header={
        <Header
          pagina="Sobre"
          onBack={() =>
            router.canGoBack() ? router.back() : router.replace("/")
          }
        />
      }
      contentContainerStyle={styles.content}
    >
      <View style={styles.heading}>
        <Text style={styles.label}>CONHEÇA O PROJETO</Text>
        <Text style={styles.title}>Sobre o Massa Mia</Text>
        <Text style={styles.description}>
          App de gestão de pizzaria feito na disciplina de Web Mobile: o
          funcionário registra as vendas do salão e o proprietário acompanha os
          resultados do negócio.
        </Text>
      </View>

      <Secao rotulo="QUEM USA" itens={PERFIS} />
      <Secao rotulo="TECNOLOGIAS" itens={TECNOLOGIAS} />
      <Secao rotulo="EQUIPE" itens={EQUIPE} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: "#FFEB88" },
  content: {
    flexGrow: 1,
    backgroundColor: colors.background,
    gap: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  heading: { gap: spacing.xs },
  secao: { gap: spacing.md },
  label: {
    fontFamily: fontFamily.bodyBold,
    fontSize: fontSize.xs,
    color: colors.danger,
    letterSpacing: 1,
  },
  title: {
    fontFamily: fontFamily.display,
    fontSize: fontSize.xxl,
    color: colors.text,
  },
  description: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.md,
    color: colors.textMuted,
  },
  cards: { gap: spacing.md },
  card: { borderColor: "#e9dfc8", shadowOpacity: 0, elevation: 0 },
  cardRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  numberCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFEB88",
    alignItems: "center",
    justifyContent: "center",
  },
  number: {
    color: colors.danger,
    fontFamily: fontFamily.bodyBold,
    fontSize: fontSize.sm,
  },
  cardText: { flex: 1, gap: spacing.xs },
  cardTitle: {
    color: colors.text,
    fontFamily: fontFamily.display,
    fontSize: fontSize.lg,
  },
  cardDescription: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    color: colors.primaryDark,
  },
});