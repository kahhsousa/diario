import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import MaterialCommunityIcons from "@react-native-vector-icons/material-design-icons";
import emailjs from "@emailjs/react-native";

import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";

type TipoContato = "duvida" | "sugestao" | "problema";

export default function Contato() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [tipoContato, setTipoContato] = useState<TipoContato>("duvida");
  const [enviando, setEnviando] = useState(false);

  async function enviarMensagem() {
    if (!nome.trim() || !email.trim() || !mensagem.trim()) {
      Alert.alert(
        "Campos incompletos",
        "Preencha seu nome, e-mail e mensagem para continuar."
      );
      return;
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

    if (!emailValido) {
      Alert.alert(
        "E-mail inválido",
        "Digite um endereço de e-mail válido."
      );
      return;
    }

    const tipos = {
      duvida: "Dúvida",
      sugestao: "Sugestão",
      problema: "Problema técnico",
    };

    setEnviando(true);

    try {
      await emailjs.send(
        "diario_digital_gmail",
        "template_s4vxa4c",
        {
          nome: nome.trim(),
          email: email.trim(),
          tipo: tipos[tipoContato],
          mensagem: mensagem.trim(),
        },
        {
          publicKey: "znTEVOEGcIX3DVkBB",
        }
      );

      Alert.alert(
        "Mensagem enviada! 💙",
        `Obrigado por entrar em contato, ${nome.trim()}! Sua mensagem foi enviada com sucesso.`,
        [
          {
            text: "Entendi",
            onPress: () => {
              setNome("");
              setEmail("");
              setMensagem("");
              setTipoContato("duvida");
            },
          },
        ]
      );
    } catch (erro) {
      console.error("Erro ao enviar mensagem:", erro);

      Alert.alert(
        "Erro no envio",
        "Não foi possível enviar sua mensagem. Verifique sua conexão com a internet e tente novamente."
      );
    } finally {
      setEnviando(false);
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

        <KeyboardAvoidingView
          style={estilos.teclado}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={estilos.conteudo}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Cabeçalho */}
            <View style={estilos.cabecalho}>
              <LinearGradient
                colors={[Cores.border1, Cores.border2]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={estilos.iconeCabecalho}
              >
                <MaterialCommunityIcons
                  name="message-text-outline"
                  size={35}
                  color={Cores.basic}
                />
              </LinearGradient>

              <Text style={estilos.titulo}>FALE COM A GENTE</Text>

              <Text style={estilos.subtitulo}>
                Estamos aqui para ouvir você. Compartilhe suas dúvidas,
                ideias ou dificuldades com o Diário Digital.
              </Text>
            </View>

            {/* Opções de contato */}
            <Text style={estilos.tituloSecao}>
              COMO PODEMOS AJUDAR?
            </Text>

            <View style={estilos.opcoes}>
              <Pressable
                onPress={() => setTipoContato("duvida")}
                style={[
                  estilos.opcao,
                  tipoContato === "duvida" && estilos.opcaoSelecionada,
                ]}
                accessibilityRole="button"
                accessibilityState={{
                  selected: tipoContato === "duvida",
                }}
              >
                <MaterialCommunityIcons
                  name="help-circle-outline"
                  size={27}
                  color={Cores.border2}
                />

                <Text style={estilos.textoOpcao}>Dúvidas</Text>
              </Pressable>

              <Pressable
                onPress={() => setTipoContato("sugestao")}
                style={[
                  estilos.opcao,
                  tipoContato === "sugestao" && estilos.opcaoSelecionada,
                ]}
                accessibilityRole="button"
                accessibilityState={{
                  selected: tipoContato === "sugestao",
                }}
              >
                <MaterialCommunityIcons
                  name="lightbulb-outline"
                  size={27}
                  color={Cores.border2}
                />

                <Text style={estilos.textoOpcao}>Sugestões</Text>
              </Pressable>

              <Pressable
                onPress={() => setTipoContato("problema")}
                style={[
                  estilos.opcao,
                  tipoContato === "problema" && estilos.opcaoSelecionada,
                ]}
                accessibilityRole="button"
                accessibilityState={{
                  selected: tipoContato === "problema",
                }}
              >
                <MaterialCommunityIcons
                  name="tools"
                  size={27}
                  color={Cores.border2}
                />

                <Text style={estilos.textoOpcao}>Problemas</Text>
              </Pressable>
            </View>

            {/* Formulário */}
            <View style={estilos.formulario}>
              <View style={estilos.tituloFormularioContainer}>
                <View style={estilos.linhaDestaque} />

                <View style={estilos.tituloFormularioTexto}>
                  <Text style={estilos.tituloFormulario}>
                    Envie sua mensagem
                  </Text>

                  <Text style={estilos.descricaoFormulario}>
                    Preencha os campos abaixo.
                  </Text>
                </View>
              </View>

              <Text style={estilos.label}>Seu nome</Text>

              <View style={estilos.campo}>
                <MaterialCommunityIcons
                  name="account-outline"
                  size={21}
                  color={Cores.border2}
                />

                <TextInput
                  style={estilos.input}
                  placeholder="Como podemos chamar você?"
                  placeholderTextColor={Cores.basic}
                  value={nome}
                  onChangeText={setNome}
                  autoCapitalize="words"
                  maxLength={100}
                  returnKeyType="next"
                />
              </View>

              <Text style={estilos.label}>Seu e-mail</Text>

              <View style={estilos.campo}>
                <MaterialCommunityIcons
                  name="email-outline"
                  size={21}
                  color={Cores.border2}
                />

                <TextInput
                  style={estilos.input}
                  placeholder="seuemail@exemplo.com"
                  placeholderTextColor={Cores.basic}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={254}
                  returnKeyType="next"
                />
              </View>

              <Text style={estilos.label}>Sua mensagem</Text>

              <View style={estilos.campoMensagem}>
                <TextInput
                  style={estilos.inputMensagem}
                  placeholder="Escreva aqui o que você gostaria de compartilhar..."
                  placeholderTextColor={Cores.basic}
                  value={mensagem}
                  onChangeText={setMensagem}
                  multiline
                  textAlignVertical="top"
                  maxLength={1000}
                />
              </View>

              <Text style={estilos.contador}>
                {mensagem.length}/1000 caracteres
              </Text>

              {/* Botão de envio */}
              <Pressable
                onPress={enviarMensagem}
                disabled={enviando}
                style={({ pressed }) => [
                  estilos.areaBotao,
                  pressed && estilos.botaoPressionado,
                  enviando && estilos.botaoDesativado,
                ]}
                accessibilityRole="button"
                accessibilityState={{
                  disabled: enviando,
                  busy: enviando,
                }}
              >
                <LinearGradient
                  colors={[Cores.border1, Cores.border2]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={estilos.botao}
                >
                  <Text style={estilos.textoBotao}>
                    {enviando ? "Enviando..." : "Enviar mensagem"}
                  </Text>

                  <MaterialCommunityIcons
                    name="send-outline"
                    size={21}
                    color={Cores.basic}
                  />
                </LinearGradient>
              </Pressable>
            </View>

            {/* Rodapé */}
            <View style={estilos.rodape}>
              <MaterialCommunityIcons
                name="heart-outline"
                size={19}
                color={Cores.basic}
              />

              <Text style={estilos.textoRodape}>
                Diário Digital — um espaço para você.
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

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

  teclado: {
    flex: 1,
    zIndex: 1,
  },

  conteudo: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 30,
    paddingBottom: 28,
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
    opacity: 0.75,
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
    opacity: 0.7,
    zIndex: 0,
  },

  cabecalho: {
    alignItems: "center",
    marginBottom: 30,
  },

  iconeCabecalho: {
    width: 76,
    height: 76,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
    elevation: 6,
  },

  titulo: {
    color: Cores.basic,
    fontSize: Fontes.grande1,
    fontFamily: Fontes.logo,
    textAlign: "center",
    marginBottom: 12,
  },

  subtitulo: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    textAlign: "center",
    lineHeight: 23,
    opacity: 0.9,
  },

  tituloSecao: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseBold,
    marginBottom: 13,
  },

  opcoes: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 30,
  },

  opcao: {
    flex: 1,
    minHeight: 96,
    backgroundColor: Cores.fundo1,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    borderRadius: 17,
    paddingVertical: 14,
    paddingHorizontal: 5,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  opcaoSelecionada: {
    borderColor: Cores.border2,
    backgroundColor: Cores.cards,
    borderWidth: 2,
  },

  textoOpcao: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseBold,
    textAlign: "center",
  },

  formulario: {
    marginBottom: 20,
  },

  tituloFormularioContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  linhaDestaque: {
    width: 5,
    height: 45,
    backgroundColor: Cores.border2,
    borderRadius: 5,
    marginRight: 13,
  },

  tituloFormularioTexto: {
    flex: 1,
  },

  tituloFormulario: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
    marginBottom: 4,
  },

  descricaoFormulario: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    opacity: 0.75,
  },

  label: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseBold,
    marginBottom: 8,
    marginTop: 13,
  },

  campo: {
    minHeight: 53,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Cores.fundo1,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    borderRadius: 13,
    paddingHorizontal: 14,
  },

  input: {
    flex: 1,
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    paddingVertical: 13,
    paddingLeft: 10,
  },

  campoMensagem: {
    backgroundColor: Cores.fundo1,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },

  inputMensagem: {
    minHeight: 125,
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    paddingVertical: 10,
  },

  contador: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    textAlign: "right",
    opacity: 0.7,
    marginTop: 7,
    marginBottom: 20,
  },

  areaBotao: {
    borderRadius: 15,
    overflow: "hidden",
    elevation: 5,
  },

  botaoPressionado: {
    opacity: 0.8,
  },

  botaoDesativado: {
    opacity: 0.6,
  },

  botao: {
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 15,
  },

  textoBotao: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
  },

  rodape: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 5,
  },

  textoRodape: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    textAlign: "center",
    opacity: 0.8,
  },
});