import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import { useCallback, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import MaterialCommunityIcons from "@react-native-vector-icons/material-design-icons";
import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";
import { useAutenticacao } from "@/hooks/use.Autenticacao";

import {
  buscarRegistros,
  type RegistroSalvo,
} from "@/services/RegistrosFirestore";

export default function Registros() {
  const router = useRouter();

  const { usuarioContexto } = useAutenticacao();

  // Identificação do usuário autenticado.
  const usuarioId = usuarioContexto?.codigo;

  const [registros, setRegistros] = useState<RegistroSalvo[]>([]);
  const [carregandoRegistros, setCarregandoRegistros] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState(false);

  // Formata a data para o padrão brasileiro.
  function formatarData(data: string) {
    const partes = data.split("-");

    if (partes.length !== 3) {
      return data;
    }

    const [ano, mes, dia] = partes;

    return `${dia}/${mes}/${ano}`;
  }

  // Carrega os registros do usuário.
  const carregarRegistros = useCallback(
    async (verificarAtivo?: () => boolean) => {
      setCarregandoRegistros(true);
      setErroCarregamento(false);

      if (!usuarioId) {
        if (!verificarAtivo || verificarAtivo()) {
          setRegistros([]);
          setCarregandoRegistros(false);
        }

        return;
      }

      try {
        const registrosSalvos = await buscarRegistros(usuarioId);

        if (!verificarAtivo || verificarAtivo()) {
          setRegistros(registrosSalvos);
        }
      } catch (error) {
        console.error("Erro ao buscar registros:", error);

        if (!verificarAtivo || verificarAtivo()) {
          setErroCarregamento(true);
          setRegistros([]);
        }
      } finally {
        if (!verificarAtivo || verificarAtivo()) {
          setCarregandoRegistros(false);
        }
      }
    },
    [usuarioId]
  );

  // Carrega os registros sempre que a página recebe foco.
  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      void carregarRegistros(() => ativo);

      return () => {
        ativo = false;
      };
    }, [carregarRegistros])
  );

  // Tenta carregar os registros novamente.
  function tentarNovamente() {
    void carregarRegistros();
  }

  // Abre a página com os detalhes do registro selecionado.
  function visualizarRegistro(registro: RegistroSalvo) {
    router.push({
      pathname: "/(auth)/visualizarRegistros",
      params: {
        id: registro.id,
        titulo: registro.titulo,
        data: formatarData(registro.data),
        emoji: registro.emoji,
        emocao: registro.emocao,
        texto: registro.texto,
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

        {/* Decoração inferior */}
        <LinearGradient
          colors={[Cores.border2, Cores.border1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={estilos.bolhaBaixo}
        />

        <ScrollView
          style={estilos.rolagem}
          contentContainerStyle={estilos.conteudoRolagem}
          showsVerticalScrollIndicator={false}
        >
          {/* Cabeçalho */}
          <View style={estilos.cabecalho}>
            <Text style={estilos.titulo}>MEUS REGISTROS</Text>

            <Text style={estilos.subtitulo}>
              Relembre seus momentos e acompanhe suas emoções.
            </Text>
          </View>

          {/* Carregamento dos registros */}
          {carregandoRegistros ? (
            <View style={estilos.cardEstado}>
              <ActivityIndicator
                size="large"
                color={Cores.border2}
              />

              <Text style={estilos.tituloEstado}>
                Carregando registros...
              </Text>

              <Text style={estilos.textoEstado}>
                Aguarde enquanto buscamos suas experiências.
              </Text>
            </View>
          ) : erroCarregamento ? (
            /* Mensagem de erro */
            <View style={estilos.cardEstado}>
              <MaterialCommunityIcons
                name="cloud-alert-outline"
                size={45}
                color={Cores.basic}
              />

              <Text style={estilos.tituloEstado}>
                Não foi possível carregar
              </Text>

              <Text style={estilos.textoEstado}>
                Ocorreu um problema ao buscar seus registros.
                Verifique sua conexão e tente novamente.
              </Text>

              <Pressable
                onPress={tentarNovamente}
                style={({ pressed }) => [
                  estilos.areaBotao,
                  pressed && estilos.botaoPressionado,
                ]}
              >
                <LinearGradient
                  colors={[Cores.border1, Cores.border2]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={estilos.botao}
                >
                  <Text style={estilos.textoBotao}>
                    Tentar novamente
                  </Text>
                </LinearGradient>
              </Pressable>
            </View>
          ) : registros.length > 0 ? (
            /* Lista de registros */
            registros.map((registro) => (
              <View key={registro.id} style={estilos.card}>
                {/* Data e emoção */}
                <View style={estilos.informacoes}>
                  <View style={estilos.dataContainer}>
                    <MaterialCommunityIcons
                      name="calendar-month-outline"
                      size={18}
                      color={Cores.basic}
                    />

                    <Text style={estilos.data}>
                      {formatarData(registro.data)}
                    </Text>
                  </View>

                  <View style={estilos.emocao}>
                    {registro.emoji !== "" && (
                      <Text style={estilos.emoji}>
                        {registro.emoji}
                      </Text>
                    )}

                    <Text style={estilos.nomeEmocao}>
                      {registro.emocao}
                    </Text>
                  </View>
                </View>

                {/* Título */}
                <Text style={estilos.tituloRegistro}>
                  {registro.titulo}
                </Text>

                {/* Prévia do texto */}
                <Text
                  style={estilos.textoRegistro}
                  numberOfLines={3}
                >
                  {registro.texto}
                </Text>

                {/* Botão para visualizar */}
                <Pressable
                  onPress={() => visualizarRegistro(registro)}
                  style={({ pressed }) => [
                    estilos.areaBotao,
                    pressed && estilos.botaoPressionado,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`Ler registro: ${registro.titulo}`}
                >
                  <LinearGradient
                    colors={[Cores.border1, Cores.border2]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={estilos.botao}
                  >
                    <View style={estilos.conteudoBotao}>
                      <Text style={estilos.textoBotao}>
                        Ler registro
                      </Text>

                      <MaterialCommunityIcons
                        name="arrow-right"
                        size={22}
                        color={Cores.basic}
                      />
                    </View>
                  </LinearGradient>
                </Pressable>
              </View>
            ))
          ) : (
            /* Mensagem quando não existem registros */
            <View style={estilos.cardVazio}>
              <MaterialCommunityIcons
                name="book-open-page-variant-outline"
                size={45}
                color={Cores.basic}
              />

              <Text style={estilos.tituloVazio}>
                Nenhum registro ainda
              </Text>

              <Text style={estilos.textoVazio}>
                Seus registros aparecerão aqui depois que você
                escrever e salvar suas experiências.
              </Text>
            </View>
          )}

          {/* Mensagem informativa */}
          <View style={estilos.rodapeContainer}>
            <MaterialCommunityIcons
              name="heart-outline"
              size={20}
              color={Cores.basic}
            />

            <Text style={estilos.rodape}>
              Cada registro é uma oportunidade de conhecer melhor
              seus sentimentos.
            </Text>
          </View>
        </ScrollView>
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

  conteudoRolagem: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 25,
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
    marginBottom: 25,
    alignItems: "center",
  },

  titulo: {
    color: Cores.basic,
    fontSize: Fontes.grande1,
    fontFamily: Fontes.logo,
    textAlign: "center",
    marginBottom: 10,
  },

  subtitulo: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    textAlign: "center",
    lineHeight: 22,
    opacity: 0.85,
  },

  card: {
    backgroundColor: Cores.cards,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: Cores.border2,
    padding: 18,
    marginBottom: 20,
    elevation: 6,
  },

  informacoes: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 15,
  },

  dataContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  data: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
  },

  emocao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  emoji: {
    fontSize: 23,
  },

  nomeEmocao: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseBold,
  },

  tituloRegistro: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
    marginBottom: 10,
  },

  textoRegistro: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    lineHeight: 22,
    opacity: 0.85,
    marginBottom: 18,
  },

  areaBotao: {
    marginTop: 2,
    borderRadius: 14,
    overflow: "hidden",
  },

  botao: {
    width: "100%",
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  conteudoBotao: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  textoBotao: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
  },

  botaoPressionado: {
    opacity: 0.75,
  },

  cardVazio: {
    backgroundColor: Cores.cards,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: Cores.border2,
    padding: 25,
    marginBottom: 20,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
  },

  tituloVazio: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
    textAlign: "center",
    marginTop: 15,
    marginBottom: 8,
  },

  textoVazio: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    textAlign: "center",
    lineHeight: 22,
    opacity: 0.85,
  },

  cardEstado: {
    backgroundColor: Cores.cards,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: Cores.border2,
    padding: 25,
    marginBottom: 20,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
  },

  tituloEstado: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
    textAlign: "center",
    marginTop: 15,
    marginBottom: 8,
  },

  textoEstado: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    textAlign: "center",
    lineHeight: 22,
    opacity: 0.85,
    marginBottom: 15,
  },

  rodapeContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 5,
    marginBottom: 20,
  },

  rodape: {
    flex: 1,
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    textAlign: "center",
    lineHeight: 20,
    opacity: 0.8,
  },
});