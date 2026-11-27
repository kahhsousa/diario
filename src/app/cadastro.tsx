import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { router, Href } from "expo-router";
import { updateProfile } from "firebase/auth";

import type { UsuarioTipo } from "@/types/Usuario";
import { useAutenticacao } from "@/hooks/use.Autenticacao";
import { autenticacao } from "@/services/Firebase";
import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";

export default function Cadastro() {
  // Armazena os dados pessoais do usuário.
  const [usuario, setUsuario] = useState<UsuarioTipo>({
    codigo: "",
    nome: "",
    email: "",
  });

  // Armazena a senha somente durante o preenchimento do formulário.
  const [senha, setSenha] = useState("");

  // Armazena a confirmação da senha.
  const [confirmarSenha, setConfirmarSenha] = useState("");

  // Controla o estado de envio do formulário.
  const [salvando, setSalvando] = useState(false);

  // Recupera as funções de autenticação.
  const { criarAutenticacaoUsuario, logarContexto } = useAutenticacao();

  // Valida os campos e realiza o cadastro.
  async function salvar() {
    if (salvando) return;

    const nome = usuario.nome.trim();
    const email = usuario.email.trim();

    // Verifica se todos os campos foram preenchidos.
    if (!nome || !email || !senha || !confirmarSenha) {
      Alert.alert("Atenção", "Preencha todos os campos.");
      return;
    }

    // Verifica se as senhas são iguais.
    if (senha !== confirmarSenha) {
      Alert.alert("Erro", "As senhas não coincidem.");
      return;
    }

    // Verifica o tamanho mínimo da senha.
    if (senha.length < 6) {
      Alert.alert(
        "Senha inválida",
        "A senha deve ter pelo menos 6 caracteres."
      );
      return;
    }

    setSalvando(true);

    try {
      // Cria a conta utilizando o Firebase Authentication.
      const retorno = await criarAutenticacaoUsuario(email, senha);

      if (!retorno.sucesso) {
        Alert.alert("Erro no cadastro", retorno.mensagem);
        return;
      }

      // Recupera o usuário autenticado pelo Firebase.
      const usuarioFirebase = autenticacao.currentUser;

      if (!usuarioFirebase) {
        Alert.alert(
          "Conta criada",
          "Sua conta foi criada, mas não foi possível recuperar os dados da sessão."
        );
        return;
      }

      // Atualiza o nome de exibição no Firebase Authentication.
      try {
        await updateProfile(usuarioFirebase, {
          displayName: nome,
        });

        // Atualiza os dados do usuário no contexto da aplicação.
        await logarContexto({
          codigo: usuarioFirebase.uid,
          nome,
          email: usuarioFirebase.email ?? email,
        });

        Alert.alert(
          "Cadastro realizado",
          `Seja bem-vindo(a), ${nome}!`
        );
      } catch (error) {
        console.error("Erro ao atualizar o perfil:", error);

        Alert.alert(
          "Conta criada",
          "Sua conta foi criada, mas não foi possível salvar seu nome no perfil. Você poderá atualizar essa informação posteriormente."
        );
      }
    } catch (error) {
      console.error("Erro ao realizar cadastro:", error);

      Alert.alert(
        "Erro no cadastro",
        "Não foi possível concluir o cadastro. Verifique sua conexão e tente novamente."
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
        {/* Bolha decorativa superior */}
        <LinearGradient
          colors={[Cores.border1, Cores.border2]}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={estilos.bolhaTopo}
        />

        {/* Card principal do cadastro */}
        <View style={estilos.card}>
          {/* Título e descrição da página */}
          <Text style={estilos.titulo}>CRIAR CONTA</Text>

          <Text style={estilos.subtitulo}>
            Cadastre-se para acessar o Diário Digital.
          </Text>

          {/* Campo para o nome completo */}
          <Text style={estilos.label}>Nome completo</Text>

          <TextInput
            style={estilos.input}
            placeholder="Digite seu nome"
            placeholderTextColor={Cores.basic}
            autoCapitalize="words"
            autoComplete="name"
            value={usuario.nome}
            onChangeText={(valor) =>
              setUsuario({ ...usuario, nome: valor })
            }
            editable={!salvando}
          />

          {/* Campo para o e-mail */}
          <Text style={estilos.label}>E-mail</Text>

          <TextInput
            style={estilos.input}
            placeholder="Digite seu e-mail"
            placeholderTextColor={Cores.basic}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            value={usuario.email}
            onChangeText={(valor) =>
              setUsuario({ ...usuario, email: valor })
            }
            editable={!salvando}
          />

          {/* Campo para a senha */}
          <Text style={estilos.label}>Senha</Text>

          <TextInput
            style={estilos.input}
            placeholder="Digite sua senha"
            placeholderTextColor={Cores.basic}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            value={senha}
            onChangeText={setSenha}
            editable={!salvando}
          />

          {/* Campo para confirmar a senha */}
          <Text style={estilos.label}>Confirmar senha</Text>

          <TextInput
            style={estilos.input}
            placeholder="Confirme sua senha"
            placeholderTextColor={Cores.basic}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
            editable={!salvando}
          />

          {/* Botão para criar a conta */}
          <Pressable
            onPress={salvar}
            disabled={salvando}
          >
            <LinearGradient
              colors={[Cores.border1, Cores.border2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                estilos.botao,
                salvando && estilos.botaoDesabilitado,
              ]}
            >
              <Text style={estilos.textoBotao}>
                {salvando ? "Cadastrando..." : "Cadastrar"}
              </Text>
            </LinearGradient>
          </Pressable>

          {/* Link para a página de login */}
          <Pressable
            onPress={() => router.push("/login" as Href)}
            disabled={salvando}
          >
            <Text style={estilos.link}>
              Já possui uma conta?{" "}
              <Text style={estilos.linkDestaque}>Entrar</Text>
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

// Estilos visuais da tela de cadastro.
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

  // Elemento decorativo superior.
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

  // Elemento decorativo inferior.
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
    marginTop: 12,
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

  // Botão principal de cadastro.
  botao: {
    width: "100%",
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },

  // Aparência do botão durante o envio.
  botaoDesabilitado: {
    opacity: 0.6,
  },

  // Texto do botão principal.
  textoBotao: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
  },

  // Link para entrar em uma conta existente.
  link: {
    color: Cores.basic,
    textAlign: "center",
    marginTop: 18,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
  },

  // Destaque do link de login.
  linkDestaque: {
    color: Cores.border2,
    fontFamily: Fontes.baseBold,
  },
});