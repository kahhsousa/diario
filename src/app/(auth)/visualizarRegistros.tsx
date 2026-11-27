import { useCallback, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

import {
  useRouter,
  useLocalSearchParams,
  useFocusEffect,
  type Href,
} from "expo-router";

import MaterialCommunityIcons from "@react-native-vector-icons/material-design-icons";
import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";
import { useAutenticacao } from "@/hooks/use.Autenticacao";

import {
  buscarRegistroPorId,
  excluirRegistro,
  type RegistroSalvo,
} from "@/services/RegistrosFirestore";

export default function VisualizarRegistro() {
  const router = useRouter();

  const { usuarioContexto } = useAutenticacao();

  const parametros = useLocalSearchParams<{ id?: string }>();

  const registroId = parametros.id;
  const usuarioId = usuarioContexto?.codigo;

  const [registro, setRegistro] = useState<RegistroSalvo | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState(false);

  const [processandoAcao, setProcessandoAcao] = useState(false);

  // Consulta o registro no Firestore.
  const consultarRegistro = useCallback(
    async (verificarAtivo?: () => boolean) => {
      setCarregando(true);
      setErroCarregamento(false);
      setRegistro(null);

      if (!usuarioId || !registroId) {
        if (!verificarAtivo || verificarAtivo()) {
          setCarregando(false);
        }

        return;
      }

      try {
        const registroEncontrado = await buscarRegistroPorId(
          registroId,
          usuarioId
        );

        if (!verificarAtivo || verificarAtivo()) {
          setRegistro(registroEncontrado);
        }
      } catch (error) {
        console.error("Erro ao consultar registro:", error);

        if (!verificarAtivo || verificarAtivo()) {
          setErroCarregamento(true);
        }
      } finally {
        if (!verificarAtivo || verificarAtivo()) {
          setCarregando(false);
        }
      }
    },
    [registroId, usuarioId]
  );

  // Consulta novamente sempre que a página recebe foco.
  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      void consultarRegistro(() => ativo);

      return () => {
        ativo = false;
      };
    }, [consultarRegistro])
  );

  // Converte a data para o formato brasileiro.
  function formatarData(data: string): string {
    const partes = data.split("-");

    if (partes.length !== 3) {
      return data;
    }

    const [ano, mes, dia] = partes;

    if (
      !ano ||
      !mes ||
      !dia ||
      !/^\d{4}$/.test(ano) ||
      !/^\d{2}$/.test(mes) ||
      !/^\d{2}$/.test(dia)
    ) {
      return data;
    }

    const dataConvertida = new Date(
      Number(ano),
      Number(mes) - 1,
      Number(dia)
    );

    if (
      dataConvertida.getFullYear() !== Number(ano) ||
      dataConvertida.getMonth() !== Number(mes) - 1 ||
      dataConvertida.getDate() !== Number(dia)
    ) {
      return data;
    }

    return `${dia}/${mes}/${ano}`;
  }

  // Confirma a exclusão antes de remover o registro.
  function confirmarExclusao() {
    if (!registro || processandoAcao) {
      return;
    }

    Alert.alert(
      "Excluir registro",
      "Tem certeza de que deseja excluir este registro? Essa ação não poderá ser desfeita.",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => {
            void excluir();
          },
        },
      ]
    );
  }

  // Exclui o registro do Firestore.
  async function excluir() {
    if (!usuarioId || !registro || processandoAcao) {
      return;
    }

    try {
      setProcessandoAcao(true);

      // Confirma que o registro ainda existe.
      const registroAtual = await buscarRegistroPorId(
        registro.id,
        usuarioId
      );

      if (!registroAtual) {
        setRegistro(null);

        Alert.alert(
          "Registro não encontrado",
          "Este registro não existe ou não pertence à sua conta."
        );

        return;
      }

      await excluirRegistro(registro.id, usuarioId);

      setRegistro(null);

      Alert.alert(
        "Registro excluído",
        "O registro foi excluído com sucesso.",
        [
          {
            text: "OK",
            onPress: () => {
              router.replace("/(auth)/registros" as Href);
            },
          },
        ]
      );
    } catch (error) {
      console.error("Erro ao excluir registro:", error);

      Alert.alert(
        "Erro",
        "Não foi possível excluir o registro. Verifique sua conexão e tente novamente."
      );
    } finally {
      setProcessandoAcao(false);
    }
  }

  // Abre o registro para edição.
  async function editarRegistro() {
    if (!usuarioId || !registro || processandoAcao) {
      return;
    }

    try {
      setProcessandoAcao(true);

      // Confirma que o registro ainda existe.
      const registroAtual = await buscarRegistroPorId(
        registro.id,
        usuarioId
      );

      if (!registroAtual) {
        setRegistro(null);

        Alert.alert(
          "Registro não encontrado",
          "Este registro não existe ou não pertence à sua conta."
        );

        return;
      }

      router.push({
pathname: "/(auth)/(tabs)/registrar",        params: {
          id: registroAtual.id,
          data: registroAtual.data,
          emoji: registroAtual.emoji,
          emocao: registroAtual.emocao,
          titulo: registroAtual.titulo,
          texto: registroAtual.texto,
          modo: "editar",
        },
      });
    } catch (error) {
      console.error("Erro ao validar registro para edição:", error);

      Alert.alert(
        "Erro",
        "Não foi possível abrir o registro para edição. Tente novamente."
      );
    } finally {
      setProcessandoAcao(false);
    }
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
          {/* Cabeçalho com botão de voltar */}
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
              <MaterialCommunityIcons
                name="arrow-left"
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

          {/* Estado de carregamento */}
          {carregando && (
            <View style={estilos.estado}>
              <ActivityIndicator
                size="large"
                color={Cores.border1}
              />

              <Text style={estilos.textoEstado}>
                Carregando registro...
              </Text>
            </View>
          )}

          {/* Erro ao consultar o registro */}
          {!carregando && erroCarregamento && (
            <View style={estilos.card}>
              <MaterialCommunityIcons
                name="cloud-alert-outline"
                size={48}
                color={Cores.border1}
              />

              <Text style={estilos.tituloRegistro}>
                Não foi possível carregar
              </Text>

              <Text style={estilos.textoEstado}>
                Ocorreu um problema ao buscar seu registro. Verifique sua conexão e tente novamente.
              </Text>

              <Pressable
                onPress={() => void consultarRegistro()}
                style={({ pressed }) => [
                  estilos.areaBotao,
                  pressed && estilos.pressionado,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Tentar carregar o registro novamente"
              >
                <LinearGradient
                  colors={[Cores.border1, Cores.border2]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={estilos.botaoEditar}
                >
                  <MaterialCommunityIcons
                    name="refresh"
                    size={20}
                    color={Cores.basic}
                  />

                  <Text style={estilos.textoBotaoEditar}>
                    Tentar novamente
                  </Text>
                </LinearGradient>
              </Pressable>
            </View>
          )}

          {/* Registro não encontrado */}
          {!carregando && !erroCarregamento && !registro && (
            <View style={estilos.card}>
              <MaterialCommunityIcons
                name="file-question-outline"
                size={48}
                color={Cores.border1}
              />

              <Text style={estilos.tituloRegistro}>
                Registro indisponível
              </Text>

              <Text style={estilos.textoEstado}>
                Este registro não foi encontrado ou não pertence à sua conta.
              </Text>

              <Pressable
                onPress={() =>
                  router.replace("/(auth)/registros" as Href)
                }
                style={({ pressed }) => [
                  estilos.areaBotao,
                  pressed && estilos.pressionado,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Voltar aos registros"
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
          )}

          {/* Conteúdo do registro */}
          {!carregando && !erroCarregamento && registro && (
            <>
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

                {/* Emoji e nome da emoção */}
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
                onPress={() => {
                  void editarRegistro();
                }}
                disabled={processandoAcao}
                style={({ pressed }) => [
                  estilos.areaBotao,
                  pressed && estilos.pressionado,
                  processandoAcao && estilos.botaoDesabilitado,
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
                  {processandoAcao ? (
                    <ActivityIndicator
                      size="small"
                      color={Cores.basic}
                    />
                  ) : (
                    <MaterialCommunityIcons
                      name="pencil-outline"
                      size={20}
                      color={Cores.basic}
                    />
                  )}

                  <Text style={estilos.textoBotaoEditar}>
                    {processandoAcao ? "Aguarde..." : "Editar registro"}
                  </Text>
                </LinearGradient>
              </Pressable>

              {/* Botão excluir */}
              <Pressable
                onPress={confirmarExclusao}
                disabled={processandoAcao}
                style={({ pressed }) => [
                  estilos.botaoExcluir,
                  pressed && estilos.pressionado,
                  processandoAcao && estilos.botaoDesabilitado,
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

  estado: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    gap: 15,
  },

  textoEstado: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    textAlign: "center",
    lineHeight: 24,
  },

  pressionado: {
    opacity: 0.7,
  },

  botaoDesabilitado: {
    opacity: 0.6,
  },
});