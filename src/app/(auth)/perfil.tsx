import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";

import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { router, Href } from "expo-router";
import MaterialIcons from "@react-native-vector-icons/material-icons";

import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";
import { useAutenticacao } from "@/hooks/use.Autenticacao";

export default function Perfil() {
  const {
    usuarioContexto,
    deslogar,
    deslogarContexto,
    carregando,
  } = useAutenticacao();

  const [saindo, setSaindo] = useState(false);

  // Encerra a sessão do usuário.
  async function sair() {
    if (saindo) return;

    setSaindo(true);

    try {
      const retorno = await deslogar();

      if (retorno.sucesso) {
        await deslogarContexto();
        router.replace("/login" as Href);
      } else {
        Alert.alert("Erro ao sair", retorno.mensagem);
      }
    } catch {
      Alert.alert(
        "Erro",
        "Não foi possível encerrar sua sessão. Tente novamente."
      );
    } finally {
      setSaindo(false);
    }
  }

  // Solicita confirmação antes de encerrar a sessão.
  function confirmarSaida() {
    Alert.alert(
      "Sair da conta",
      "Tem certeza de que deseja sair do Diário Digital?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Sair",
          style: "destructive",
          onPress: sair,
        },
      ]
    );
  }

  // Exibe informações sobre o aplicativo.
  function mostrarInformacoes() {
    Alert.alert(
      "Sobre o Diário Digital",
      "O Diário Digital foi desenvolvido como um espaço para registrar pensamentos, reconhecer sentimentos e acompanhar as próprias emoções."
    );
  }

  // Abre a tela de edição do perfil.
  function editarPerfil() {
    router.push("/(auth)/editarPerfil");
  }

  // Aguarda a restauração da sessão.
  if (carregando) {
    return (
      <SafeAreaView style={estilos.carregando}>
        <ActivityIndicator
          size="large"
          color={Cores.border2}
        />

        <Text style={estilos.textoCarregando}>
          Carregando perfil...
        </Text>
      </SafeAreaView>
    );
  }

  // Evita exibir um perfil sem usuário autenticado.
  if (!usuarioContexto) {
    return (
      <SafeAreaView style={estilos.carregando}>
        <MaterialIcons
          name="account-circle"
          size={55}
          color={Cores.border2}
        />

        <Text style={estilos.textoCarregando}>
          Nenhum usuário conectado.
        </Text>

        <Pressable
          onPress={() => router.replace("/login" as Href)}
          style={estilos.botaoLogin}
        >
          <Text style={estilos.textoBotaoLogin}>
            Ir para o login
          </Text>
        </Pressable>
      </SafeAreaView>
    );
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
          pointerEvents="none"
        />

        <ScrollView
          style={estilos.rolagem}
          contentContainerStyle={estilos.conteudo}
          showsVerticalScrollIndicator={false}
        >
          {/* Cabeçalho */}
          <View style={estilos.cabecalho}>
            <Text style={estilos.titulo}>
              MEU PERFIL
            </Text>

            <Text style={estilos.subtitulo}>
              Sua conta e suas preferências.
            </Text>
          </View>

          {/* Cartão do usuário */}
          <View style={estilos.cardPerfil}>
            <LinearGradient
              colors={[Cores.border1, Cores.border2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={estilos.areaAvatar}
            >
              <MaterialIcons
                name="person"
                size={45}
                color={Cores.basic}
              />
            </LinearGradient>

            <View style={estilos.dadosUsuario}>
              <Text
                style={estilos.nomeUsuario}
                numberOfLines={2}
              >
                {usuarioContexto.nome?.trim() || "Usuário"}
              </Text>

              <Text
                style={estilos.emailUsuario}
                numberOfLines={2}
              >
                {usuarioContexto.email || "E-mail não disponível"}
              </Text>

              <View style={estilos.identificacao}>
                <MaterialIcons
                  name="verified-user"
                  size={15}
                  color={Cores.border2}
                />

                <Text style={estilos.textoIdentificacao}>
                  Conta conectada
                </Text>
              </View>

              {/* Editar perfil */}
              <Pressable
                onPress={editarPerfil}
                style={({ pressed }) => [
                  estilos.botaoEditar,
                  pressed && estilos.botaoPressionado,
                ]}
                accessibilityRole="button"
              >
                <MaterialIcons
                  name="edit"
                  size={17}
                  color={Cores.border2}
                />

                <Text style={estilos.textoBotaoEditar}>
                  Editar perfil
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Resumo do diário */}
          <Text style={estilos.tituloSecao}>
            SEU DIÁRIO
          </Text>

          <View style={estilos.cardResumo}>
            <View style={estilos.iconeResumo}>
              <MaterialIcons
                name="menu-book"
                size={30}
                color={Cores.border2}
              />
            </View>

            <View style={estilos.textoResumo}>
              <Text style={estilos.tituloResumo}>
                Seus momentos importam
              </Text>

              <Text style={estilos.descricaoResumo}>
                Registre seus pensamentos, reconheça suas emoções
                e acompanhe sua jornada pessoal.
              </Text>
            </View>
          </View>

          {/* Conta e privacidade */}
          <Text style={estilos.tituloSecao}>
            CONTA E PRIVACIDADE
          </Text>

          <View style={estilos.cardOpcoes}>
            <Pressable
              style={({ pressed }) => [
                estilos.opcao,
                pressed && estilos.botaoPressionado,
              ]}
              onPress={mostrarInformacoes}
              accessibilityRole="button"
            >
              <View style={estilos.iconeOpcao}>
                <MaterialIcons
                  name="info-outline"
                  size={24}
                  color={Cores.border2}
                />
              </View>

              <View style={estilos.conteudoOpcao}>
                <Text style={estilos.tituloOpcao}>
                  Sobre o Diário Digital
                </Text>

                <Text style={estilos.descricaoOpcao}>
                  Conheça a finalidade do aplicativo.
                </Text>
              </View>

              <MaterialIcons
                name="chevron-right"
                size={25}
                color={Cores.basic}
              />
            </Pressable>

            <View style={estilos.divisor} />

            <View style={estilos.opcao}>
              <View style={estilos.iconeOpcao}>
                <MaterialIcons
                  name="lock-outline"
                  size={24}
                  color={Cores.border2}
                />
              </View>

              <View style={estilos.conteudoOpcao}>
                <Text style={estilos.tituloOpcao}>
                  Seus registros
                </Text>

                <Text style={estilos.descricaoOpcao}>
                  Seus relatos são pessoais. Proteja o acesso
                  à sua conta e ao seu dispositivo.
                </Text>
              </View>
            </View>
          </View>

          {/* Botão de sair */}
          <Pressable
            onPress={confirmarSaida}
            disabled={saindo}
            style={({ pressed }) => [
              estilos.areaBotaoSair,
              pressed && estilos.botaoPressionado,
              saindo && estilos.botaoDesabilitado,
            ]}
            accessibilityRole="button"
          >
            {saindo ? (
              <ActivityIndicator color={Cores.basic} />
            ) : (
              <>
                <MaterialIcons
                  name="logout"
                  size={22}
                  color={Cores.basic}
                />

                <Text style={estilos.textoBotaoSair}>
                  Sair da conta
                </Text>
              </>
            )}
          </Pressable>

          {/* Rodapé */}
          <Text style={estilos.rodape}>
            DIÁRIO DIGITAL
          </Text>
        </ScrollView>

        {/* Decoração inferior */}
        <LinearGradient
          colors={[Cores.border2, Cores.border1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={estilos.bolhaBaixo}
          pointerEvents="none"
        />
      </LinearGradient>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  // Estrutura principal
  container: {
    flex: 1,
    backgroundColor: Cores.fundo2,
  },

  fundo: {
    flex: 1,
  },

  carregando: {
    flex: 1,
    backgroundColor: Cores.fundo2,
    alignItems: "center",
    justifyContent: "center",
    gap: 15,
    padding: 25,
  },

  textoCarregando: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    textAlign: "center",
  },

  botaoLogin: {
    backgroundColor: Cores.fundo1,
    borderWidth: 1,
    borderColor: Cores.border2,
    borderRadius: 12,
    paddingHorizontal: 25,
    paddingVertical: 12,
    marginTop: 5,
  },

  textoBotaoLogin: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseBold,
  },

  rolagem: {
    flex: 1,
    zIndex: 1,
  },

  conteudo: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 60,
  },

  // Decoração superior
  bolhaTopo: {
    position: "absolute",
    top: -70,
    left: -60,
    width: 230,
    height: 180,
    borderBottomRightRadius: 170,
    borderBottomLeftRadius: 90,
    borderTopRightRadius: 80,
    opacity: 0.7,
    zIndex: 0,
  },

  // Decoração inferior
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

  // Cabeçalho
  cabecalho: {
    alignItems: "center",
    marginBottom: 25,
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
    opacity: 0.85,
  },

  // Cartão do usuário
  cardPerfil: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Cores.cards,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: Cores.border2,
    padding: 18,
    marginBottom: 28,
    gap: 15,
    elevation: 6,
  },

  areaAvatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: "center",
    justifyContent: "center",
  },

  dadosUsuario: {
    flex: 1,
  },

  nomeUsuario: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
    marginBottom: 5,
  },

  emailUsuario: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    opacity: 0.8,
    marginBottom: 9,
  },

  identificacao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  textoIdentificacao: {
    color: Cores.border2,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
  },

  // Botão de editar
  botaoEditar: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    marginTop: 12,
    paddingVertical: 6,
  },

  textoBotaoEditar: {
    color: Cores.border2,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseBold,
  },

  // Títulos das seções
  tituloSecao: {
    color: Cores.border2,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseBold,
    marginBottom: 12,
    marginLeft: 4,
  },

  // Resumo do diário
  cardResumo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Cores.cards,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    padding: 17,
    marginBottom: 28,
    gap: 14,
  },

  iconeResumo: {
    width: 55,
    height: 55,
    borderRadius: 16,
    backgroundColor: Cores.fundo1,
    alignItems: "center",
    justifyContent: "center",
  },

  textoResumo: {
    flex: 1,
  },

  tituloResumo: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
    marginBottom: 7,
  },

  descricaoResumo: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    lineHeight: 19,
    opacity: 0.85,
  },

  // Opções de conta e privacidade
  cardOpcoes: {
    backgroundColor: Cores.cards,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    paddingHorizontal: 15,
    marginBottom: 25,
  },

  opcao: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 17,
    gap: 12,
  },

  iconeOpcao: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: Cores.fundo1,
    alignItems: "center",
    justifyContent: "center",
  },

  conteudoOpcao: {
    flex: 1,
  },

  tituloOpcao: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseBold,
    marginBottom: 5,
  },

  descricaoOpcao: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    lineHeight: 18,
    opacity: 0.8,
  },

  divisor: {
    height: 1,
    backgroundColor: Cores.borderInput,
  },

  // Botão de sair
  areaBotaoSair: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Cores.fundo1,
    borderWidth: 1,
    borderColor: Cores.border2,
    borderRadius: 16,
    paddingVertical: 16,
  },

  textoBotaoSair: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
  },

  botaoDesabilitado: {
    opacity: 0.6,
  },

  botaoPressionado: {
    opacity: 0.7,
  },

  // Rodapé
  rodape: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseBold,
    textAlign: "center",
    marginTop: 25,
    opacity: 0.6,
    letterSpacing: 2,
  },
});