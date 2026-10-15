import { useCallback, useState } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  StyleSheet,
  ScrollView,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";

import {
  useLocalSearchParams,
  useRouter,
  Href,
  useFocusEffect,
} from "expo-router";

import EmojiPickerModal, {
  emojiData,
} from "@hiraku-ai/react-native-emoji-picker";

import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";

import {
  salvarRegistro as salvarRegistroBanco,
  atualizarRegistro as atualizarRegistroBanco,
} from "@/services/BancoDados";

import { useAutenticacao } from "@/hooks/use.Autenticacao";

export default function Registrar() {
  const { usuarioContexto } = useAutenticacao();

  const router = useRouter();

  const parametros = useLocalSearchParams<{
    id?: string;
    modo?: string;
    data?: string;
    emoji?: string;
    titulo?: string;
    texto?: string;
  }>();

  // Verifica se existe um ID válido para edição.
  const idRegistro = Number(parametros.id);

  const modoEdicao =
    parametros.modo === "editar" &&
    Boolean(parametros.id) &&
    Number.isInteger(idRegistro) &&
    idRegistro > 0;

  const [data, setData] = useState(new Date());
  const [mostrarCalendario, setMostrarCalendario] = useState(false);

  const [emojiSelecionado, setEmojiSelecionado] = useState("");
  const [mostrarEmojis, setMostrarEmojis] = useState(false);

  const [titulo, setTitulo] = useState("");
  const [registro, setRegistro] = useState("");

  // Limpa os campos para iniciar um novo registro.
  const limparFormulario = useCallback(() => {
    setTitulo("");
    setRegistro("");
    setEmojiSelecionado("");
    setData(new Date());
    setMostrarCalendario(false);
    setMostrarEmojis(false);
  }, []);

  // Prepara o formulário sempre que a página recebe foco.
  useFocusEffect(
    useCallback(() => {
      // Sem um ID válido de edição, inicia um formulário novo.
      if (!modoEdicao) {
        limparFormulario();
        return;
      }

      // Preenche os campos com os dados recebidos da tela anterior.
      setTitulo(parametros.titulo ?? "");
      setRegistro(parametros.texto ?? "");
      setEmojiSelecionado(parametros.emoji ?? "");

      // Converte a data recebida para um objeto Date.
      if (parametros.data) {
        let dataConvertida: Date;

        if (parametros.data.includes("/")) {
          // Formato DD/MM/AAAA.
          const [dia, mes, ano] = parametros.data
            .split("/")
            .map(Number);

          dataConvertida = new Date(ano, mes - 1, dia);
        } else {
          // Formato AAAA-MM-DD.
          const [ano, mes, dia] = parametros.data
            .split("-")
            .map(Number);

          dataConvertida = new Date(ano, mes - 1, dia);
        }

        if (!Number.isNaN(dataConvertida.getTime())) {
          setData(dataConvertida);
        } else {
          setData(new Date());
        }
      } else {
        setData(new Date());
      }

      setMostrarCalendario(false);
      setMostrarEmojis(false);
    }, [
      modoEdicao,
      parametros.id,
      parametros.data,
      parametros.emoji,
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
  function salvarRegistro() {
    if (!emojiSelecionado || !titulo.trim() || !registro.trim()) {
      Alert.alert(
        "Campos obrigatórios",
        "Selecione um emoji, informe o título e escreva seu registro."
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
    };

    try {
      // Atualiza um registro existente.
      if (modoEdicao) {
        const idAtualizar = Number(parametros.id);

        if (
          !parametros.id ||
          !Number.isInteger(idAtualizar) ||
          idAtualizar <= 0
        ) {
          Alert.alert(
            "Erro",
            "Não foi possível identificar o registro que será editado."
          );

          return;
        }

        const resultado = atualizarRegistroBanco(
          idAtualizar,
          usuarioContexto.codigo,
          dadosRegistro
        );

        if (resultado.changes === 0) {
          Alert.alert(
            "Registro não atualizado",
            "O registro não foi encontrado ou não pertence ao usuário conectado."
          );

          return;
        }

        Alert.alert(
          "Sucesso!",
          "Seu registro foi atualizado com sucesso.",
          [
            {
              text: "OK",
              onPress: () => {
                // Limpa os campos do formulário.
                limparFormulario();

                // Remove os parâmetros usados durante a edição.
                router.setParams({
                  id: "",
                  modo: "",
                  data: "",
                  emoji: "",
                  titulo: "",
                  texto: "",
                });

                // Retorna à lista de registros.
                router.replace("/(auth)/registros" as Href);
              },
            },
          ]
        );
      } else {
        // Salva um novo registro no SQLite.
        salvarRegistroBanco(dadosRegistro);

        Alert.alert(
          "Sucesso!",
          "Seu registro foi salvo com sucesso."
        );

        // Limpa os campos após salvar.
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
          ? "Não foi possível atualizar seu registro. Tente novamente."
          : "Não foi possível salvar seu registro. Tente novamente."
      );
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
              <Text style={estilos.tituloAviso}>Seu espaço pessoal</Text>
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
              onPress={() => setMostrarCalendario(!mostrarCalendario)}
              accessibilityRole="button"
              accessibilityLabel="Selecionar data do registro"
            >
              <MaterialCommunityIcons
                name="calendar-blank-outline"
                size={22}
                color={Cores.border1}
              />
              <Text style={estilos.textoData}>{formatarData(data)}</Text>
              <MaterialCommunityIcons
                name={mostrarCalendario ? "chevron-up" : "chevron-down"}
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
              <Text style={estilos.tituloSecao}>Como você está?</Text>
            </View>

            <Text style={estilos.descricaoSecao}>
              Escolha um emoji que represente seu humor neste dia.
            </Text>

            <Pressable
              style={estilos.seletorEmoji}
              onPress={() => setMostrarEmojis(true)}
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
                  {emojiSelecionado ? "Emoji escolhido" : "Escolher um emoji"}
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
          </View>

          <View style={estilos.secao}>
            <View style={estilos.tituloSecaoLinha}>
              <MaterialCommunityIcons
                name="text-box-edit-outline"
                size={22}
                color={Cores.border1}
              />
              <Text style={estilos.tituloSecao}>Conte sua história</Text>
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
            <Text style={estilos.contador}>{titulo.length}/100</Text>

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
            <Text style={estilos.contador}>{registro.length}/5000</Text>
          </View>

          <Pressable
            onPress={salvarRegistro}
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
              <MaterialCommunityIcons
                name={modoEdicao ? "content-save-edit-outline" : "content-save-outline"}
                size={23}
                color={Cores.fundo2}
              />
              <Text style={estilos.textoBotao}>
                {modoEdicao ? "Salvar alterações" : "Salvar registro"}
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