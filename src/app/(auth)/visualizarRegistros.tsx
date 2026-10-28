import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useLocalSearchParams, type Href } from "expo-router";

import MaterialIcons from "@react-native-vector-icons/material-icons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";

export default function VisualizarRegistro() {
  const router = useRouter();

  const {
    id,
    data,
    emoji,
    emocao,
    titulo,
    texto,
  } = useLocalSearchParams<{
    id: string;
    data: string;
    emoji: string;
    emocao: string;
    titulo: string;
    texto: string;
  }>();

  // Organiza os dados recebidos pela navegação.
  const registro = {
    id: id ?? "",
    data: data ?? "",
    emoji: emoji ?? "",
    emocao: emocao ?? "",
    titulo: titulo ?? "",
    texto: texto ?? "",
  };

  // Converte a data para o formato brasileiro, quando necessário.
  function formatarData(dataRegistro: string): string {
    const partes = dataRegistro.split("-");

    if (partes.length !== 3) {
      return dataRegistro;
    }

    const [ano, mes, dia] = partes;

    return `${dia}/${mes}/${ano}`;
  }

  // Confirma a exclusão do registro.
  function confirmarExclusao() {
    Alert.alert(
      "Excluir registro",
      "Deseja excluir este registro da demonstração?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Excluir",
          style: "destructive",
          onPress: excluirRegistro,
        },
      ]
    );
  }

  // Simula a exclusão na versão de demonstração.
  function excluirRegistro() {
    Alert.alert(
      "Demonstração",
      "A exclusão não altera a lista de registros nesta versão.",
      [
        {
          text: "OK",
          onPress: () => {
            router.replace("/(auth)/registros" as Href);
          },
        },
      ]
    );
  }

  // Abre o formulário com os dados atuais para edição.
  function editarRegistro() {
    router.push({
      pathname: "/(auth)/registrar",
      params: {
        id: registro.id,
        data: registro.data,
        emoji: registro.emoji,
        emocao: registro.emocao,
        titulo: registro.titulo,
        texto: registro.texto,
        modo: "editar",
      },
    });
  }

  return (
    <SafeAreaView style={estilos.container}>
      <LinearGradient
        colors={[Cores.fundo2, Cores.fundo1]}
        style={estilos.fundo}
      >
        {/* Decoração superior */}
        <LinearGradient
          colors={[Cores.border1, Cores.border2]}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={estilos.bolhaTopo}
        />

        <ScrollView
          style={estilos.rolagem}
          contentContainerStyle={estilos.conteudo}
          showsVerticalScrollIndicator={false}
        >
          {/* Cabeçalho */}
          <View style={estilos.cabecalho}>
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [
                estilos.botaoVoltar,
                pressed && estilos.pressionado,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Voltar"
            >
              <MaterialIcons
                name="arrow-back"
                size={24}
                color={Cores.basic}
              />
            </Pressable>

            <View style={estilos.textosCabecalho}>
              <Text style={estilos.tituloPagina}>
                MEU REGISTRO
              </Text>

              <Text style={estilos.subtitulo}>
                Um espaço para lembrar e compreender seus sentimentos.
              </Text>
            </View>
          </View>

          {/* Mensagem se não houver dados */}
          {!registro.id ? (
            <View style={estilos.card}>
              <MaterialCommunityIcons
                name="file-question-outline"
                size={48}
                color={Cores.border1}
              />

              <Text style={estilos.tituloRegistro}>
                Registro indisponível
              </Text>

              <Text style={estilos.textoRegistro}>
                Não foi possível encontrar os dados deste registro.
              </Text>

              <Pressable
                onPress={() =>
                  router.replace("/(auth)/registros" as Href)
                }
                style={({ pressed }) => [
                  estilos.areaBotao,
                  pressed && estilos.pressionado,
                ]}
              >
                <LinearGradient
                  colors={[Cores.border1, Cores.border2]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={estilos.botaoEditar}
                >
                  <Text style={estilos.textoBotaoEditar}>
                    Voltar aos registros
                  </Text>
                </LinearGradient>
              </Pressable>
            </View>
          ) : (
            <>
              {/* Cartão do registro */}
              <View style={estilos.card}>
                {/* Data */}
                <View style={estilos.areaData}>
                  <MaterialCommunityIcons
                    name="calendar-month-outline"
                    size={20}
                    color={Cores.border1}
                  />

                  <Text style={estilos.data}>
                    {formatarData(registro.data)}
                  </Text>
                </View>

                {/* Emoji e emoção */}
                <View style={estilos.areaEmocao}>
                  <View style={estilos.circuloEmoji}>
                    <Text style={estilos.emoji}>
                      {registro.emoji}
                    </Text>
                  </View>

                  <Text style={estilos.nomeEmocao}>
                    {registro.emocao}
                  </Text>
                </View>

                {/* Título */}
                <Text style={estilos.tituloRegistro}>
                  {registro.titulo}
                </Text>

                {/* Divisor */}
                <LinearGradient
                  colors={[Cores.border1, Cores.border2]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={estilos.divisor}
                />

                {/* Conteúdo */}
                <Text style={estilos.textoRegistro}>
                  {registro.texto}
                </Text>
              </View>

              {/* Botão editar */}
              <Pressable
                onPress={editarRegistro}
                style={({ pressed }) => [
                  estilos.areaBotao,
                  pressed && estilos.pressionado,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Editar registro"
              >
                <LinearGradient
                  colors={[Cores.border1, Cores.border2]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={estilos.botaoEditar}
                >
                  <MaterialCommunityIcons
                    name="pencil-outline"
                    size={20}
                    color={Cores.basic}
                  />

                  <Text style={estilos.textoBotaoEditar}>
                    Editar registro
                  </Text>
                </LinearGradient>
              </Pressable>

              {/* Botão excluir */}
              <Pressable
                onPress={confirmarExclusao}
                style={({ pressed }) => [
                  estilos.botaoExcluir,
                  pressed && estilos.pressionado,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Excluir registro"
              >
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={20}
                  color={Cores.basic}
                />

                <Text style={estilos.textoBotaoExcluir}>
                  Excluir registro
                </Text>
              </Pressable>
            </>
          )}
        </ScrollView>

        {/* Decoração inferior */}
        <LinearGradient
          colors={[Cores.border2, Cores.border1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={estilos.bolhaBaixo}
        />
      </LinearGradient>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Cores.fundo2,
  },

  fundo: {
    flex: 1,
    position: "relative",
  },

  rolagem: {
    flex: 1,
    zIndex: 1,
  },

  conteudo: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },

  bolhaTopo: {
    position: "absolute",
    top: -70,
    left: -60,
    width: 230,
    height: 180,
    borderBottomRightRadius: 170,
    borderBottomLeftRadius: 90,
    borderTopRightRadius: 80,
    opacity: 0.8,
  },

  bolhaBaixo: {
    position: "absolute",
    bottom: -70,
    right: -60,
    width: 230,
    height: 180,
    borderTopLeftRadius: 170,
    borderTopRightRadius: 90,
    borderBottomLeftRadius: 80,
    opacity: 0.8,
    zIndex: 0,
  },

  cabecalho: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 25,
  },

  botaoVoltar: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: Cores.cards,
    borderWidth: 1,
    borderColor: Cores.border2,
    alignItems: "center",
    justifyContent: "center",
  },

  textosCabecalho: {
    flex: 1,
  },

  tituloPagina: {
    color: Cores.basic,
    fontSize: Fontes.grande1,
    fontFamily: Fontes.logo,
    textAlign: "left",
  },

  subtitulo: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    marginTop: 5,
    opacity: 0.85,
    lineHeight: 22,
  },

  card: {
    backgroundColor: Cores.cards,
    borderWidth: 2,
    borderColor: Cores.border2,
    borderRadius: 24,
    padding: 22,
    marginBottom: 25,
    elevation: 8,
    alignItems: "center",
  },

  areaData: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 22,
  },

  data: {
    color: Cores.border1,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseBold,
  },

  areaEmocao: {
    alignItems: "center",
    marginBottom: 22,
  },

  circuloEmoji: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: Cores.fundo1,
    borderWidth: 2,
    borderColor: Cores.border1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },

  emoji: {
    fontSize: 43,
  },

  nomeEmocao: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
  },

  tituloRegistro: {
    color: Cores.basic,
    fontSize: Fontes.grande2,
    fontFamily: Fontes.baseBold,
    textAlign: "center",
    marginBottom: 18,
  },

  divisor: {
    height: 2,
    borderRadius: 2,
    marginBottom: 20,
    width: "100%",
  },

  textoRegistro: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    lineHeight: 26,
    textAlign: "left",
    alignSelf: "stretch",
  },

  areaBotao: {
    marginBottom: 14,
    width: "100%",
  },

  botaoEditar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
  },

  textoBotaoEditar: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
  },

  botaoExcluir: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Cores.border2,
    backgroundColor: Cores.cards,
    width: "100%",
  },

  textoBotaoExcluir: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
  },

  pressionado: {
    opacity: 0.7,
  },
});
