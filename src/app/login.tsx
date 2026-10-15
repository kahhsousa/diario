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

  // Armazena a senha somente durante o processo de login.
  const [senha, setSenha] = useState("");

  // Recupera a função de login e o estado de carregamento da autenticação.
  const { validarUsuario, carregando } = useAutenticacao();

  // Realiza o login do usuário com o Firebase.
  async function entrar() {
    // Verifica se os campos obrigatórios foram preenchidos.
    if (!email.trim() || !senha) {
      Alert.alert(
        "Campos obrigatórios",
        "Por favor, informe o e-mail e a senha."
      );
      return;
    }

    try {
      // Envia as credenciais para o Firebase.
      const retorno = await validarUsuario(email.trim(), senha);

      // Exibe a mensagem caso o login não seja realizado.
      if (!retorno.sucesso) {
        Alert.alert("Falha no login", retorno.mensagem);
        return;
      }

      // O Firebase atualiza o contexto de autenticação.
      // O app/_layout.tsx controla o redirecionamento das rotas.
    } catch (error) {
      // Registra erros inesperados para ajudar na identificação de problemas.
      console.error("Erro ao realizar login:", error);

      Alert.alert(
        "Falha no login",
        "Não foi possível entrar. Tente novamente."
      );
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
            source={require("../../assets/images/layout/logoPsicoAcessivel.png")}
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
            value={email}
            onChangeText={setEmail}
          />

          {/* Campo de senha */}
          <Text style={estilos.label}>Senha</Text>

          <TextInput
            style={estilos.input}
            placeholder="Digite sua senha"
            placeholderTextColor={Cores.basic}
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
          />

          {/* Link para recuperação de senha */}
          <Pressable
            onPress={() =>
              Alert.alert(
                "Recuperação de senha",
                "A recuperação de senha ainda precisa ser implementada."
              )
            }
          >
            <Text style={estilos.esqueciSenha}>
              Esqueci minha senha
            </Text>
          </Pressable>

          {/* Botão para entrar na conta */}
          <Pressable
            onPress={entrar}
            disabled={carregando}
          >
            <LinearGradient
              colors={[Cores.border1, Cores.border2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                estilos.botao,
                carregando && estilos.botaoDesabilitado,
              ]}
            >
              <Text style={estilos.textoBotao}>
                {carregando ? "Aguarde..." : "Entrar"}
              </Text>
            </LinearGradient>
          </Pressable>

          {/* Separador entre as opções de login */}
          <View style={estilos.separador}>
            <View style={estilos.linha} />

            <Text style={estilos.textoSeparador}>OU</Text>

            <View style={estilos.linha} />
          </View>

          {/* Opção de login com Google */}
          <Pressable
            style={estilos.botaoGoogle}
            onPress={() =>
              Alert.alert(
                "Login com Google",
                "A autenticação com Google ainda precisa ser implementada."
              )
            }
          >
            <Text style={estilos.textoGoogle}>
              Entrar com Google
            </Text>
          </Pressable>

          {/* Link para a página de cadastro */}
          <Pressable
            onPress={() => router.push("/cadastro" as Href)}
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

// Estilos visuais da tela de login.
const estilos = StyleSheet.create({
  // Estrutura principal da tela.
  container: {
    flex: 1,
    backgroundColor: Cores.fundo2,
  },

  // Fundo com gradiente e conteúdo centralizado.
  fundo: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  // Elemento decorativo no topo.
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

  // Elemento decorativo na parte inferior.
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

  // Cartão que contém o formulário.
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

  // Logotipo do aplicativo.
  logo: {
    width: 90,
    height: 90,
    alignSelf: "center",
    marginBottom: 15,
  },

  // Título principal.
  titulo: {
    color: Cores.basic,
    fontSize: Fontes.grande1,
    fontFamily: Fontes.logo,
    textAlign: "center",
    marginBottom: 8,
  },

  // Texto abaixo do título.
  subtitulo: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    textAlign: "center",
    marginBottom: 25,
    opacity: 0.85,
  },

  // Identificação dos campos.
  label: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseBold,
    marginBottom: 6,
    marginTop: 10,
  },

  // Aparência dos campos de entrada.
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

  // Link para recuperação de senha.
  esqueciSenha: {
    color: Cores.border2,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    textAlign: "right",
    marginBottom: 20,
  },

  // Botão principal.
  botao: {
    width: "100%",
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  // Aparência do botão enquanto está desabilitado.
  botaoDesabilitado: {
    opacity: 0.6,
  },

  // Texto do botão principal.
  textoBotao: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
  },

  // Organização do separador.
  separador: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },

  // Linhas laterais do separador.
  linha: {
    flex: 1,
    height: 1,
    backgroundColor: Cores.borderInput,
  },

  // Texto central do separador.
  textoSeparador: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    marginHorizontal: 10,
  },

  // Botão de login com Google.
  botaoGoogle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Cores.basic,
    borderRadius: 16,
    paddingVertical: 14,
    marginBottom: 20,
  },

  // Texto do botão de login com Google.
  textoGoogle: {
    color: Cores.fundo2,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseBold,
  },

  // Texto do link de cadastro.
  link: {
    textAlign: "center",
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
  },

  // Destaque do link de cadastro.
  linkDestaque: {
    color: Cores.border2,
    fontFamily: Fontes.baseBold,
  },
});