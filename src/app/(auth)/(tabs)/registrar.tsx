import { useCallback, useState } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import MaterialCommunityIcons from "@react-native-vector-icons/material-design-icons";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";

import {
  useLocalSearchParams,
  useRouter,
  type Href,
  useFocusEffect,
} from "expo-router";

import EmojiPickerModal, {
  emojiData,
} from "@hiraku-ai/react-native-emoji-picker";

import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";

import {
  salvarRegistro as salvarRegistroFirestore,
  atualizarRegistro as atualizarRegistroFirestore,
} from "@/services/RegistrosFirestore";

import { useAutenticacao } from "@/hooks/use.Autenticacao";

export default function Registrar() {
  const { usuarioContexto } = useAutenticacao();

  const router = useRouter();

  const parametros = useLocalSearchParams<{
    id?: string;
    modo?: string;
    data?: string;
    emoji?: string;
    emocao?: string;
    titulo?: string;
    texto?: string;
  }>();

  const idRegistro = parametros.id;

  const modoEdicao =
    parametros.modo === "editar" && Boolean(idRegistro);

  const [data, setData] = useState(new Date());
  const [mostrarCalendario, setMostrarCalendario] = useState(false);

  const [emojiSelecionado, setEmojiSelecionado] = useState("");
  const [mostrarEmojis, setMostrarEmojis] = useState(false);

  const [emocaoSelecionada, setEmocaoSelecionada] = useState("");
  const [mostrarEmocoes, setMostrarEmocoes] = useState(false);

  const [titulo, setTitulo] = useState("");
  const [registro, setRegistro] = useState("");

  const [salvando, setSalvando] = useState(false);

  const emocoesDisponiveis = [
    "Felicidade",
    "Tristeza",
    "Ansiedade",
    "Raiva",
    "Medo",
    "Calma",
    "Frustração",
    "Saudade",
    "Solidão",
    "Gratidão",
    "Esperança",
    "Outra emoção",
  ];

  // Limpa os campos para iniciar um novo registro.
  const limparFormulario = useCallback(() => {
    setTitulo("");
    setRegistro("");
    setEmojiSelecionado("");
    setEmocaoSelecionada("");
    setData(new Date());
    setMostrarCalendario(false);
    setMostrarEmojis(false);
    setMostrarEmocoes(false);
  }, []);

  // Converte e valida a data recebida pelos parâmetros.
  function converterData(dataRecebida: string): Date | null {
    let partes: number[];

    if (dataRecebida.includes("/")) {
      partes = dataRecebida.split("/").map(Number);

      if (partes.length !== 3) return null;

      const [dia, mes, ano] = partes;

      const dataConvertida = new Date(ano, mes - 1, dia);

      if (
        dataConvertida.getFullYear() !== ano ||
        dataConvertida.getMonth() !== mes - 1 ||
        dataConvertida.getDate() !== dia
      ) {
        return null;
      }

      return dataConvertida;
    }

    partes = dataRecebida.split("-").map(Number);

    if (partes.length !== 3) return null;

    const [ano, mes, dia] = partes;

    const dataConvertida = new Date(ano, mes - 1, dia);

    if (
      dataConvertida.getFullYear() !== ano ||
      dataConvertida.getMonth() !== mes - 1 ||
      dataConvertida.getDate() !== dia
    ) {
      return null;
    }

    return dataConvertida;
  }

  // Prepara o formulário sempre que a página recebe foco.
  useFocusEffect(
    useCallback(() => {
      if (!modoEdicao) {
        limparFormulario();
        return;
      }

      setTitulo(parametros.titulo ?? "");
      setRegistro(parametros.texto ?? "");
      setEmojiSelecionado(parametros.emoji ?? "");
      setEmocaoSelecionada(parametros.emocao ?? "");

      if (parametros.data) {
        const dataConvertida = converterData(parametros.data);

        setData(dataConvertida ?? new Date());
      } else {
        setData(new Date());
      }

      setMostrarCalendario(false);
      setMostrarEmojis(false);
      setMostrarEmocoes(false);
    }, [
      modoEdicao,
      parametros.data,
      parametros.emoji,
      parametros.emocao,
      parametros.titulo,
      parametros.texto,
      limparFormulario,
    ])
  );

  // Formata a data para exibição.
  function formatarData(dataSelecionada: Date) {
    return dataSelecionada.toLocaleDateString("pt-BR");
  }

  // Controla a seleção da data no calendário.
  function alterarData(
    evento: DateTimePickerEvent,
    dataSelecionada?: Date
  ) {
    setMostrarCalendario(false);

    if (evento.type === "set" && dataSelecionada) {
      setData(dataSelecionada);
    }
  }

  // Seleciona um emoji para o registro.
  function selecionarEmoji(emoji: string) {
    setEmojiSelecionado(emoji);
    setMostrarEmojis(false);
  }

  // Salva um novo registro ou atualiza um existente.
  async function salvarRegistro() {
    if (salvando) return;

    if (
      !emojiSelecionado ||
      !emocaoSelecionada ||
      !titulo.trim() ||
      !registro.trim()
    ) {
      Alert.alert(
        "Campos obrigatórios",
        "Selecione um emoji e uma emoção, informe o título e escreva seu registro."
      );

      return;
    }

    if (!usuarioContexto?.codigo) {
      Alert.alert(
        "Erro de autenticação",
        "Não foi possível identificar o usuário conectado."
      );

      return;
    }

    if (modoEdicao && !idRegistro) {
      Alert.alert(
        "Erro",
        "Não foi possível identificar o registro que será editado."
      );

      return;
    }

    const dadosRegistro = {
      usuario_id: usuarioContexto.codigo,
      titulo: titulo.trim(),
      texto: registro.trim(),
      data: [
        data.getFullYear(),
        String(data.getMonth() + 1).padStart(2, "0"),
        String(data.getDate()).padStart(2, "0"),
      ].join("-"),
      emoji: emojiSelecionado,
      emocao: emocaoSelecionada,
    };

    try {
      setSalvando(true);

      if (modoEdicao) {
        // Atualiza um registro existente.
        await atualizarRegistroFirestore(
          idRegistro!,
          usuarioContexto.codigo,
          dadosRegistro
        );

        Alert.alert(
          "Sucesso!",
          "Seu registro foi atualizado com sucesso.",
          [
            {
              text: "OK",
              onPress: () => {
                limparFormulario();

                // Retorna à lista de registros.
                router.replace("/(auth)/registros" as Href);
              },
            },
          ]
        );
      } else {
        // Salva um novo registro no Firestore.
        await salvarRegistroFirestore(dadosRegistro);

        Alert.alert(
          "Sucesso!",
          "Seu registro foi salvo com sucesso."
        );

        limparFormulario();
      }
    } catch (erro) {
      console.error(
        "Erro ao salvar ou atualizar registro:",
        erro
      );

      Alert.alert(
        "Erro",
        modoEdicao
          ? "Não foi possível atualizar seu registro. Verifique sua conexão e tente novamente."
          : "Não foi possível salvar seu registro. Verifique sua conexão e tente novamente."
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <SafeAreaView style={estilos.container}>
      <LinearGradient
        colors={[Cores.fundo2, Cores.fundo1]}
        style={estilos.fundo}
      >
        <LinearGradient
          colors={[Cores.border1, Cores.border2]}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={estilos.bolhaTopo}
        />

        <ScrollView
          style={estilos.rolagem}
          contentContainerStyle={estilos.conteudoRolagem}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={estilos.cabecalho}>
            <View style={estilos.iconeCabecalho}>
              <MaterialCommunityIcons
                name="book-edit-outline"
                size={30}
                color={Cores.basic}
              />
            </View>

            <Text style={estilos.titulo}>
              {modoEdicao ? "EDITAR REGISTRO" : "MEU DIÁRIO"}
            </Text>

            <Text style={estilos.subtitulo}>
              {modoEdicao
                ? "Faça as alterações que quiser no seu registro."
                : "Um espaço só seu para registrar o que está sentindo."}
            </Text>
          </View>

          <View style={estilos.aviso}>
            <MaterialCommunityIcons
              name="shield-lock-outline"
              size={23}
              color={Cores.border1}
            />

            <View style={estilos.textoAvisoContainer}>
              <Text style={estilos.tituloAviso}>
                Seu espaço pessoal
              </Text>

              <Text style={estilos.textoAviso}>
                Registre seus pensamentos no seu próprio ritmo.
              </Text>
            </View>
          </View>

          <View style={estilos.secao}>
            <View style={estilos.tituloSecaoLinha}>
              <MaterialCommunityIcons
                name="calendar-month-outline"
                size={22}
                color={Cores.border1}
              />

              <Text style={estilos.tituloSecao}>Quando foi?</Text>
            </View>

            <Text style={estilos.label}>Data do registro</Text>

            <Pressable
              style={estilos.campoData}
              onPress={() =>
                setMostrarCalendario(!mostrarCalendario)
              }
              accessibilityRole="button"
              accessibilityLabel="Selecionar data do registro"
            >
              <MaterialCommunityIcons
                name="calendar-blank-outline"
                size={22}
                color={Cores.border1}
              />

              <Text style={estilos.textoData}>
                {formatarData(data)}
              </Text>

              <MaterialCommunityIcons
                name={
                  mostrarCalendario
                    ? "chevron-up"
                    : "chevron-down"
                }
                size={22}
                color={Cores.basic}
              />
            </Pressable>

            {mostrarCalendario && (
              <View style={estilos.calendario}>
                <DateTimePicker
                  value={data}
                  mode="date"
                  display="default"
                  maximumDate={new Date()}
                  onChange={alterarData}
                />
              </View>
            )}
          </View>

          <View style={estilos.secao}>
            <View style={estilos.tituloSecaoLinha}>
              <MaterialCommunityIcons
                name="emoticon-outline"
                size={23}
                color={Cores.border1}
              />

              <Text style={estilos.tituloSecao}>
                Como você está?
              </Text>
            </View>

            <Text style={estilos.descricaoSecao}>
              Escolha um emoji que represente seu humor neste dia.
            </Text>

            <Pressable
              style={estilos.seletorEmoji}
              onPress={() => {
                setMostrarEmocoes(false);
                setMostrarEmojis(true);
              }}
              accessibilityRole="button"
              accessibilityLabel="Escolher emoji para representar seu humor"
            >
              <View style={estilos.caixaEmoji}>
                <Text style={estilos.emojiSelecionado}>
                  {emojiSelecionado || "＋"}
                </Text>
              </View>

              <View style={estilos.textosEmoji}>
                <Text style={estilos.tituloSeletorEmoji}>
                  {emojiSelecionado
                    ? "Emoji escolhido"
                    : "Escolher um emoji"}
                </Text>

                <Text style={estilos.subtituloSeletorEmoji}>
                  Toque aqui para abrir a biblioteca
                </Text>
              </View>

              <MaterialCommunityIcons
                name="chevron-right"
                size={24}
                color={Cores.basic}
              />
            </Pressable>

            <EmojiPickerModal
              visible={mostrarEmojis}
              onClose={() => setMostrarEmojis(false)}
              onEmojiSelect={selecionarEmoji}
              emojis={emojiData}
            />

            <Pressable
              style={[
                estilos.seletorEmoji,
                estilos.seletorEmocao,
              ]}
              onPress={() => {
                setMostrarEmojis(false);
                setMostrarEmocoes(!mostrarEmocoes);
              }}
              accessibilityRole="button"
              accessibilityLabel="Selecionar o nome da emoção"
            >
              <View style={estilos.caixaNomeEmocao}>
                <MaterialCommunityIcons
                  name="heart-outline"
                  size={25}
                  color={Cores.border1}
                />
              </View>

              <View style={estilos.textosEmoji}>
                <Text style={estilos.tituloSeletorEmoji}>
                  {emocaoSelecionada || "Escolher uma emoção"}
                </Text>

                <Text style={estilos.subtituloSeletorEmoji}>
                  Toque aqui para ver as opções
                </Text>
              </View>

              <MaterialCommunityIcons
                name={
                  mostrarEmocoes
                    ? "chevron-up"
                    : "chevron-right"
                }
                size={24}
                color={Cores.basic}
              />
            </Pressable>

            {mostrarEmocoes && (
              <View style={estilos.listaEmocoes}>
                {emocoesDisponiveis.map((emocao) => (
                  <Pressable
                    key={emocao}
                    style={[
                      estilos.opcaoEmocao,
                      emocaoSelecionada === emocao &&
                        estilos.opcaoEmocaoSelecionada,
                    ]}
                    onPress={() => {
                      setEmocaoSelecionada(emocao);
                      setMostrarEmocoes(false);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Selecionar emoção ${emocao}`}
                  >
                    <Text style={estilos.textoOpcaoEmocao}>
                      {emocao}
                    </Text>

                    {emocaoSelecionada === emocao && (
                      <MaterialCommunityIcons
                        name="check"
                        size={20}
                        color={Cores.border1}
                      />
                    )}
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          <View style={estilos.secao}>
            <View style={estilos.tituloSecaoLinha}>
              <MaterialCommunityIcons
                name="text-box-edit-outline"
                size={22}
                color={Cores.border1}
              />

              <Text style={estilos.tituloSecao}>
                Conte sua história
              </Text>
            </View>

            <Text style={estilos.label}>Título</Text>

            <TextInput
              style={estilos.input}
              placeholder="Dê um nome para este registro"
              placeholderTextColor={Cores.basic}
              value={titulo}
              onChangeText={setTitulo}
              maxLength={100}
              returnKeyType="next"
            />

            <Text style={estilos.contador}>
              {titulo.length}/100
            </Text>

            <Text style={estilos.label}>O que aconteceu?</Text>

            <TextInput
              style={estilos.inputGrande}
              placeholder="Escreva aqui seus sentimentos, emoções e pensamentos..."
              placeholderTextColor={Cores.basic}
              multiline
              textAlignVertical="top"
              value={registro}
              onChangeText={setRegistro}
              maxLength={5000}
            />

            <Text style={estilos.contador}>
              {registro.length}/5000
            </Text>
          </View>

          <Pressable
            onPress={salvarRegistro}
            disabled={salvando}
            accessibilityRole="button"
            accessibilityLabel={
              salvando
                ? "Salvando registro"
                : modoEdicao
                  ? "Salvar alterações do registro"
                  : "Salvar registro"
            }
            style={({ pressed }) => [
              estilos.areaBotao,
              pressed &&
                !salvando &&
                estilos.botaoPressionado,
              salvando && estilos.botaoDesabilitado,
            ]}
          >
            <LinearGradient
              colors={[Cores.border1, Cores.border2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={estilos.botao}
            >
              {salvando ? (
                <ActivityIndicator
                  size="small"
                  color={Cores.fundo2}
                />
              ) : (
                <MaterialCommunityIcons
                  name={
                    modoEdicao
                      ? "content-save-edit-outline"
                      : "content-save-outline"
                  }
                  size={23}
                  color={Cores.fundo2}
                />
              )}

              <Text style={estilos.textoBotao}>
                {salvando
                  ? "Salvando..."
                  : modoEdicao
                    ? "Salvar alterações"
                    : "Salvar registro"}
              </Text>
            </LinearGradient>
          </Pressable>

          <Text style={estilos.rodape}>
            Cada registro é uma oportunidade de olhar para si com carinho.
          </Text>
        </ScrollView>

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
  },
  rolagem: {
    flex: 1,
    zIndex: 2,
  },
  conteudoRolagem: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 35,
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
    opacity: 0.65,
    zIndex: 1,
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
    opacity: 0.65,
    zIndex: 1,
  },
  cabecalho: {
    alignItems: "center",
    marginBottom: 22,
    paddingHorizontal: 8,
  },
  iconeCabecalho: {
    width: 62,
    height: 62,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Cores.cards,
    borderWidth: 1,
    borderColor: Cores.border1,
    marginBottom: 14,
  },
  titulo: {
    color: Cores.basic,
    fontSize: Fontes.grande1,
    fontFamily: Fontes.logo,
    textAlign: "center",
    marginBottom: 8,
  },
  subtitulo: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    textAlign: "center",
    lineHeight: 22,
    opacity: 0.85,
  },
  aviso: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 18,
    backgroundColor: Cores.cards,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    marginBottom: 18,
  },
  textoAvisoContainer: {
    flex: 1,
    marginLeft: 12,
  },
  tituloAviso: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseBold,
    marginBottom: 4,
  },
  textoAviso: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    lineHeight: 19,
    opacity: 0.85,
  },
  secao: {
    backgroundColor: Cores.cards,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    padding: 17,
    marginBottom: 16,
  },
  tituloSecaoLinha: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  tituloSecao: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
    marginLeft: 9,
  },
  descricaoSecao: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    lineHeight: 19,
    marginBottom: 12,
    opacity: 0.85,
  },
  label: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseBold,
    marginTop: 8,
    marginBottom: 8,
  },
  campoData: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Cores.fundo1,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  textoData: {
    flex: 1,
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    marginLeft: 12,
  },
  calendario: {
    alignItems: "center",
    marginTop: 12,
  },
  seletorEmoji: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Cores.fundo1,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    borderRadius: 15,
    padding: 12,
  },
  caixaEmoji: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: Cores.cards,
    alignItems: "center",
    justifyContent: "center",
  },
  emojiSelecionado: {
    fontSize: 32,
    color: Cores.basic,
  },
  textosEmoji: {
    flex: 1,
    marginLeft: 12,
  },
  tituloSeletorEmoji: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseBold,
  },
  subtituloSeletorEmoji: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    marginTop: 4,
    opacity: 0.8,
  },
  seletorEmocao: {
    marginTop: 12,
  },
  caixaNomeEmocao: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: Cores.cards,
    alignItems: "center",
    justifyContent: "center",
  },
  listaEmocoes: {
    marginTop: 10,
    backgroundColor: Cores.fundo1,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    borderRadius: 14,
    overflow: "hidden",
  },
  opcaoEmocao: {
    minHeight: 46,
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: Cores.borderInput,
  },
  opcaoEmocaoSelecionada: {
    backgroundColor: Cores.cards,
  },
  textoOpcaoEmocao: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
  },
  input: {
    backgroundColor: Cores.fundo1,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
  },
  inputGrande: {
    backgroundColor: Cores.fundo1,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    height: 175,
  },
  contador: {
    color: Cores.basic,
    opacity: 0.65,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    textAlign: "right",
    marginTop: 5,
  },
  areaBotao: {
    marginTop: 2,
    borderRadius: 16,
    overflow: "hidden",
    elevation: 5,
  },
  botaoPressionado: {
    opacity: 0.8,
  },
  botaoDesabilitado: {
    opacity: 0.7,
  },
  botao: {
    width: "100%",
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  textoBotao: {
    color: Cores.fundo2,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
  },
  rodape: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    textAlign: "center",
    lineHeight: 20,
    opacity: 0.75,
    marginTop: 18,
    paddingHorizontal: 10,
  },
});