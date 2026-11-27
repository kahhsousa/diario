import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  StyleSheet,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { router, Href } from "expo-router";

import { useAutenticacao } from "@/hooks/use.Autenticacao";
import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";

export default function Login() {
  // Armazena o e-mail digitado pelo usuário.
  const [email, setEmail] = useState("");

  // Armazena a senha durante o processo de login.
  const [senha, setSenha] = useState("");

  // Controla o carregamento do login e da recuperação de senha.
  const [entrando, setEntrando] = useState(false);
  const [recuperando, setRecuperando] = useState(false);

  // Recupera as funções de autenticação.
  const { validarUsuario, recuperarSenha } = useAutenticacao();

  // Realiza o login do usuário com o Firebase.
  async function entrar() {
    if (entrando) return;

    // Verifica se os campos obrigatórios foram preenchidos.
    if (!email.trim() || !senha) {
      Alert.alert(
        "Campos obrigatórios",
        "Por favor, informe o e-mail e a senha."
      );
      return;
    }

    setEntrando(true);

    try {
      const retorno = await validarUsuario(email.trim(), senha);

      if (!retorno.sucesso) {
        Alert.alert("Falha no login", retorno.mensagem);
      }

      // O app/_layout.tsx controla o redirecionamento após a autenticação.
    } catch (error) {
      console.error("Erro ao realizar login:", error);

      Alert.alert(
        "Falha no login",
        "Não foi possível entrar. Tente novamente."
      );
    } finally {
      setEntrando(false);
    }
  }

  // Envia o e-mail de recuperação de senha.
  async function recuperar() {
    if (recuperando) return;

    // Verifica se o e-mail foi informado.
    if (!email.trim()) {
      Alert.alert(
        "E-mail obrigatório",
        "Informe seu e-mail para recuperar a senha."
      );
      return;
    }

    setRecuperando(true);

    try {
      const retorno = await recuperarSenha(email.trim());

      if (retorno.sucesso) {
        Alert.alert(
          "E-mail enviado",
          "Se o endereço estiver cadastrado, você receberá as instruções para redefinir sua senha."
        );
      } else {
        Alert.alert("Recuperação de senha", retorno.mensagem);
      }
    } catch (error) {
      console.error("Erro ao recuperar senha:", error);

      Alert.alert(
        "Erro",
        "Não foi possível solicitar a recuperação de senha. Tente novamente."
      );
    } finally {
      setRecuperando(false);
    }
  }

  return (
    <SafeAreaView style={estilos.container}>
      <LinearGradient
        colors={[Cores.fundo2, Cores.fundo1]}
        style={estilos.fundo}
      >
        {/* Bolha decorativa superior */}
        <LinearGradient
          colors={[Cores.border1, Cores.border2]}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={estilos.bolhaTopo}
        />

        {/* Card principal da tela de login */}
        <View style={estilos.card}>
          {/* Logotipo do aplicativo */}
          <Image
            source={require("../../assets/images/layout/StickerPsicoA.png")}
            style={estilos.logo}
            resizeMode="contain"
          />

          {/* Título e descrição da página */}
          <Text style={estilos.titulo}>ENTRAR</Text>

          <Text style={estilos.subtitulo}>
            Faça login para acessar seu Diário Digital.
          </Text>

          {/* Campo de e-mail */}
          <Text style={estilos.label}>E-mail</Text>

          <TextInput
            style={estilos.input}
            placeholder="Digite seu e-mail"
            placeholderTextColor={Cores.basic}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
            editable={!entrando && !recuperando}
          />

          {/* Campo de senha */}
          <Text style={estilos.label}>Senha</Text>

          <TextInput
            style={estilos.input}
            placeholder="Digite sua senha"
            placeholderTextColor={Cores.basic}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="current-password"
            value={senha}
            onChangeText={setSenha}
            editable={!entrando && !recuperando}
            onSubmitEditing={entrar}
            returnKeyType="done"
          />

          {/* Recuperação de senha */}
          <Pressable
            onPress={recuperar}
            disabled={entrando || recuperando}
          >
            <Text style={estilos.esqueciSenha}>
              {recuperando ? "Enviando..." : "Esqueci minha senha"}
            </Text>
          </Pressable>

          {/* Botão para entrar na conta */}
          <Pressable
            onPress={entrar}
            disabled={entrando || recuperando}
          >
            <LinearGradient
              colors={[Cores.border1, Cores.border2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                estilos.botao,
                (entrando || recuperando) && estilos.botaoDesabilitado,
              ]}
            >
              <Text style={estilos.textoBotao}>
                {entrando ? "Aguarde..." : "Entrar"}
              </Text>
            </LinearGradient>
          </Pressable>

          {/* Link para a página de cadastro */}
          <Pressable
            onPress={() => router.push("/cadastro" as Href)}
            disabled={entrando || recuperando}
          >
            <Text style={estilos.link}>
              Ainda não possui uma conta?{" "}
              <Text style={estilos.linkDestaque}>
                Criar conta
              </Text>
            </Text>
          </Pressable>
        </View>

        {/* Bolha decorativa inferior */}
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
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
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
    opacity: 0.8,
  },

  card: {
    width: "100%",
    backgroundColor: Cores.cards,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Cores.border2,
    padding: 24,
    elevation: 8,
    zIndex: 2,
  },

  logo: {
    width: 90,
    height: 90,
    alignSelf: "center",
    marginBottom: 15,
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
    marginBottom: 25,
    opacity: 0.85,
  },

  label: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseBold,
    marginBottom: 6,
    marginTop: 10,
  },

  input: {
    backgroundColor: Cores.fundo1,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    borderRadius: 14,
    paddingHorizontal: 15,
    paddingVertical: 13,
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    marginBottom: 10,
  },

  esqueciSenha: {
    color: Cores.border2,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    textAlign: "right",
    marginBottom: 20,
  },

  botao: {
    width: "100%",
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  botaoDesabilitado: {
    opacity: 0.6,
  },

  textoBotao: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
  },

  // Texto do link de cadastro.
  link: {
    textAlign: "center",
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    marginTop: 25,
  },

  linkDestaque: {
    color: Cores.border2,
    fontFamily: Fontes.baseBold,
  },
});