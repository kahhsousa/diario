import { useEffect, useState } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import MaterialIcons from "@react-native-vector-icons/material-icons";

import {
  updateProfile,
  verifyBeforeUpdateEmail,
} from "firebase/auth";

import {
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";

import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";
import { useAutenticacao } from "@/hooks/use.Autenticacao";
import { autenticacao, bancoDados } from "@/services/Firebase";

// Estilos de avatares disponíveis
const avatares = [
  {
    id: "lorelei",
    nome: "Lorelei",
  },
  {
    id: "adventurer",
    nome: "Aventureiro",
  },
  {
    id: "pixel-art",
    nome: "Pixel Art",
  },
  {
    id: "avataaars",
    nome: "Avataaars",
  },
] as const;

type EstiloAvatar = typeof avatares[number]["id"];

type DadosPerfil = {
  apelido: string;
  dataNascimento: string;
  avatarEstilo: EstiloAvatar;
  fotoURL: string;
};

// Gera a URL do avatar usando o DiceBear
function gerarAvatar(
  estilo: EstiloAvatar,
  identificador: string
): string {
  return `https://api.dicebear.com/9.x/${estilo}/png?seed=${encodeURIComponent(identificador)}`;
}

export default function EditarPerfil() {
  const router = useRouter();

  const {
    usuarioContexto,
    logarContexto,
    carregando,
  } = useAutenticacao();

  // Informações pessoais
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [apelido, setApelido] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");

  // Avatar
  const [avatarEstilo, setAvatarEstilo] =
    useState<EstiloAvatar>("lorelei");

  // Estados de carregamento
  const [carregandoPerfil, setCarregandoPerfil] = useState(true);
  const [salvando, setSalvando] = useState(false);

  // Mensagens exibidas diretamente na tela
  const [mensagem, setMensagem] = useState("");
  const [tipoMensagem, setTipoMensagem] = useState<
    "sucesso" | "erro" | null
  >(null);

  const usuarioId = usuarioContexto?.codigo;

  // Gera o endereço do avatar selecionado
  const avatarAtual = usuarioId
    ? gerarAvatar(avatarEstilo, usuarioId)
    : "";

  // Carrega as informações do usuário
  useEffect(() => {
    let ativo = true;

    async function carregarPerfil() {
      setCarregandoPerfil(true);

      try {
        if (!usuarioId) {
          return;
        }

        const usuarioFirebase = autenticacao.currentUser;

        if (
          !usuarioFirebase ||
          usuarioFirebase.uid !== usuarioId
        ) {
          throw new Error("Usuário não identificado.");
        }

        const referenciaUsuario = doc(
          bancoDados,
          "usuarios",
          usuarioId
        );

        const documentoUsuario = await getDoc(
          referenciaUsuario
        );

        if (!ativo) {
          return;
        }

        setNome(usuarioContexto?.nome ?? "");
        setEmail(usuarioFirebase.email ?? "");

        if (documentoUsuario.exists()) {
          const dados = documentoUsuario.data();

          setApelido(
            typeof dados.apelido === "string"
              ? dados.apelido
              : ""
          );

          setDataNascimento(
            typeof dados.dataNascimento === "string"
              ? dados.dataNascimento
              : ""
          );

          const estiloSalvo = avatares.find(
            (avatar) => avatar.id === dados.avatarEstilo
          );

          const estilo = estiloSalvo?.id ?? "lorelei";

          setAvatarEstilo(estilo);
        } else {
          setApelido("");
          setDataNascimento("");
          setAvatarEstilo("lorelei");
        }
      } catch (erro) {
        console.error("Erro ao carregar o perfil:", erro);

        if (ativo) {
          setTipoMensagem("erro");
          setMensagem(
            "Não foi possível carregar as informações do perfil."
          );
        }
      } finally {
        if (ativo) {
          setCarregandoPerfil(false);
        }
      }
    }

    void carregarPerfil();

    return () => {
      ativo = false;
    };
  }, [usuarioId, usuarioContexto?.nome]);

  // Valida a data de nascimento
  function validarData(data: string): boolean {
    if (!data.trim()) {
      return true;
    }

    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data)) {
      return false;
    }

    const [dia, mes, ano] = data.split("/").map(Number);

    const dataInformada = new Date(ano, mes - 1, dia);

    const dataAtual = new Date();
    dataAtual.setHours(23, 59, 59, 999);

    return (
      dataInformada.getDate() === dia &&
      dataInformada.getMonth() === mes - 1 &&
      dataInformada.getFullYear() === ano &&
      dataInformada <= dataAtual
    );
  }

  // Seleciona outro estilo de avatar
  function selecionarAvatar(estilo: EstiloAvatar) {
    if (salvando) {
      return;
    }

    setAvatarEstilo(estilo);

    setMensagem("");
    setTipoMensagem(null);
  }

  // Salva as alterações do perfil
  async function salvarAlteracoes() {
    if (salvando || carregandoPerfil) {
      return;
    }

    setMensagem("");
    setTipoMensagem(null);

    if (!nome.trim()) {
      setTipoMensagem("erro");
      setMensagem("Informe seu nome para continuar.");
      return;
    }

    if (!email.trim()) {
      setTipoMensagem("erro");
      setMensagem("Informe seu e-mail.");
      return;
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      email.trim()
    );

    if (!emailValido) {
      setTipoMensagem("erro");
      setMensagem("Informe um endereço de e-mail válido.");
      return;
    }

    if (!validarData(dataNascimento)) {
      setTipoMensagem("erro");
      setMensagem(
        "Informe uma data válida no formato DD/MM/AAAA."
      );
      return;
    }

    if (!usuarioId || !usuarioContexto) {
      setTipoMensagem("erro");
      setMensagem(
        "Não foi possível identificar o usuário conectado."
      );
      return;
    }

    const usuarioFirebase = autenticacao.currentUser;

    if (
      !usuarioFirebase ||
      usuarioFirebase.uid !== usuarioId
    ) {
      setTipoMensagem("erro");
      setMensagem(
        "Sua sessão não foi identificada. Entre novamente."
      );
      return;
    }

    setSalvando(true);

    try {
      // Gera o endereço do avatar escolhido
      const novaFotoURL = gerarAvatar(
        avatarEstilo,
        usuarioId
      );

      // Atualiza o nome e o avatar no Authentication
      await updateProfile(usuarioFirebase, {
        displayName: nome.trim(),
        photoURL: novaFotoURL,
      });

      // Atualiza o contexto da autenticação
      logarContexto({
        ...usuarioContexto,
        nome: nome.trim(),
      });

      // Organiza os dados adicionais do perfil
      const dadosPerfil: DadosPerfil = {
        apelido: apelido.trim(),
        dataNascimento: dataNascimento.trim(),
        avatarEstilo,
        fotoURL: novaFotoURL,
      };

      // Salva os dados no Firestore
      const referenciaUsuario = doc(
        bancoDados,
        "usuarios",
        usuarioId
      );

      await setDoc(
        referenciaUsuario,
        dadosPerfil,
        { merge: true }
      );

      // Verifica se o usuário deseja alterar o e-mail
      const novoEmail = email.trim().toLowerCase();

      if (
        novoEmail !== usuarioFirebase.email?.toLowerCase()
      ) {
        try {
          await verifyBeforeUpdateEmail(
            usuarioFirebase,
            novoEmail
          );

          setTipoMensagem("sucesso");
          setMensagem(
            "Perfil atualizado! Enviamos um link para confirmar seu novo e-mail. O endereço só será alterado após a confirmação."
          );
        } catch (erroEmail) {
          console.error(
            "Erro ao solicitar alteração do e-mail:",
            erroEmail
          );

          setTipoMensagem("erro");
          setMensagem(
            "O perfil foi atualizado, mas não foi possível solicitar a alteração do e-mail. Verifique sua conexão e tente novamente."
          );
        }
      } else {
        setTipoMensagem("sucesso");
        setMensagem(
          "Suas informações foram atualizadas com sucesso!"
        );
      }
    } catch (erro) {
      console.error("Erro ao salvar o perfil:", erro);

      setTipoMensagem("erro");
      setMensagem(
        "Não foi possível salvar as alterações. Verifique sua conexão e tente novamente."
      );
    } finally {
      setSalvando(false);
    }
  }

  // Cancela a edição
  function cancelarEdicao() {
    if (salvando) {
      return;
    }

    router.back();
  }

  // Aguarda o carregamento da sessão e do perfil
  if (carregando || carregandoPerfil) {
    return (
      <SafeAreaView style={estilos.container}>
        <LinearGradient
          colors={[Cores.fundo2, Cores.fundo1]}
          style={estilos.carregamento}
        >
          <ActivityIndicator
            size="large"
            color={Cores.border1}
          />

          <Text style={estilos.textoCarregamento}>
            Carregando seu perfil...
          </Text>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  // Impede a edição sem um usuário identificado
  if (!usuarioContexto) {
    return (
      <SafeAreaView style={estilos.container}>
        <LinearGradient
          colors={[Cores.fundo2, Cores.fundo1]}
          style={estilos.carregamento}
        >
          <MaterialIcons
            name="person-outline"
            size={50}
            color={Cores.border1}
          />

          <Text style={estilos.textoCarregamento}>
            Não foi possível carregar seu perfil.
          </Text>

          <Pressable
            onPress={() => router.replace("/login")}
            style={estilos.botaoVoltarLogin}
          >
            <Text style={estilos.textoBotaoVoltarLogin}>
              Voltar para o login
            </Text>
          </Pressable>
        </LinearGradient>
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
          contentContainerStyle={estilos.conteudoRolagem}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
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
              <Text style={estilos.titulo}>
                EDITAR PERFIL
              </Text>

              <Text style={estilos.subtitulo}>
                Personalize suas informações.
              </Text>
            </View>
          </View>

          {/* Avatar */}
          <View style={estilos.cardFoto}>
            <View style={estilos.avatar}>
              {avatarAtual ? (
                <Image
                  source={{ uri: avatarAtual }}
                  style={estilos.imagemAvatar}
                />
              ) : (
                <MaterialIcons
                  name="person"
                  size={65}
                  color={Cores.border2}
                />
              )}
            </View>

            <Text style={estilos.nomeFoto}>
              Seu avatar
            </Text>

            <Text style={estilos.descricaoFoto}>
              Escolha um personagem para representar você.
            </Text>

            {/* Opções de avatar */}
            <View style={estilos.listaAvatares}>
              {avatares.map((avatar) => {
                const selecionado =
                  avatarEstilo === avatar.id;

                return (
                  <Pressable
                    key={avatar.id}
                    onPress={() =>
                      selecionarAvatar(avatar.id)
                    }
                    disabled={salvando}
                    style={[
                      estilos.opcaoAvatar,
                      selecionado &&
                        estilos.opcaoAvatarSelecionada,
                    ]}
                  >
                    <Image
                      source={{
                        uri: gerarAvatar(
                          avatar.id,
                          usuarioId ?? "usuario"
                        ),
                      }}
                      style={estilos.imagemOpcaoAvatar}
                    />

                    <Text style={estilos.textoOpcaoAvatar}>
                      {avatar.nome}
                    </Text>

                    {selecionado && (
                      <MaterialIcons
                        name="check-circle"
                        size={19}
                        color={Cores.border1}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Informações pessoais */}
          <View style={estilos.card}>
            <View style={estilos.tituloSecao}>
              <MaterialIcons
                name="person-outline"
                size={23}
                color={Cores.border1}
              />

              <Text style={estilos.tituloSecaoTexto}>
                INFORMAÇÕES PESSOAIS
              </Text>
            </View>

            {/* Nome */}
            <Text style={estilos.label}>
              Nome completo
            </Text>

            <View style={estilos.campo}>
              <MaterialIcons
                name="person"
                size={20}
                color={Cores.border2}
              />

              <TextInput
                style={estilos.input}
                placeholder="Digite seu nome"
                placeholderTextColor={Cores.basic}
                value={nome}
                onChangeText={setNome}
                autoCapitalize="words"
                maxLength={100}
                editable={!salvando}
              />
            </View>

            {/* Apelido */}
            <Text style={estilos.label}>
              Como deseja ser chamado(a)?
            </Text>

            <View style={estilos.campo}>
              <MaterialIcons
                name="face"
                size={20}
                color={Cores.border2}
              />

              <TextInput
                style={estilos.input}
                placeholder="Digite seu apelido"
                placeholderTextColor={Cores.basic}
                value={apelido}
                onChangeText={setApelido}
                autoCapitalize="words"
                maxLength={40}
                editable={!salvando}
              />
            </View>

            {/* Data de nascimento */}
            <Text style={estilos.label}>
              Data de nascimento
            </Text>

            <View style={estilos.campo}>
              <MaterialIcons
                name="calendar-today"
                size={19}
                color={Cores.border2}
              />

              <TextInput
                style={estilos.input}
                placeholder="DD/MM/AAAA"
                placeholderTextColor={Cores.basic}
                value={dataNascimento}
                onChangeText={setDataNascimento}
                keyboardType="numeric"
                maxLength={10}
                editable={!salvando}
              />
            </View>

            <Text style={estilos.observacao}>
              O preenchimento deste campo é opcional.
            </Text>

            {/* E-mail */}
            <Text style={estilos.label}>
              E-mail da conta
            </Text>

            <View style={estilos.campo}>
              <MaterialIcons
                name="mail-outline"
                size={20}
                color={Cores.border2}
              />

              <TextInput
                style={estilos.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Digite seu e-mail"
                placeholderTextColor={Cores.basic}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={150}
                editable={!salvando}
              />
            </View>

            <Text style={estilos.observacao}>
              A alteração do e-mail exige confirmação pelo endereço informado.
            </Text>
          </View>

          {/* Privacidade */}
          <View style={estilos.cardPrivacidade}>
            <MaterialIcons
              name="shield"
              size={27}
              color={Cores.border1}
            />

            <View style={estilos.textoPrivacidade}>
              <Text style={estilos.tituloPrivacidade}>
                Sua privacidade importa
              </Text>

              <Text style={estilos.descricaoPrivacidade}>
                Suas informações pessoais devem ser protegidas.
                Mantenha seus dados seguros e utilize o
                aplicativo de forma consciente.
              </Text>
            </View>
          </View>

          {/* Mensagem de sucesso ou erro */}
          {mensagem !== "" && (
            <View
              style={[
                estilos.caixaMensagem,
                tipoMensagem === "sucesso"
                  ? estilos.mensagemSucesso
                  : estilos.mensagemErro,
              ]}
            >
              <MaterialIcons
                name={
                  tipoMensagem === "sucesso"
                    ? "check-circle"
                    : "error-outline"
                }
                size={22}
                color={Cores.basic}
              />

              <Text style={estilos.textoMensagem}>
                {mensagem}
              </Text>
            </View>
          )}

          {/* Salvar alterações */}
          <Pressable
            onPress={() => {
              void salvarAlteracoes();
            }}
            disabled={salvando || carregandoPerfil}
            style={({ pressed }) => [
              estilos.areaBotao,
              pressed && estilos.pressionado,
              (salvando || carregandoPerfil) &&
                estilos.botaoDesabilitado,
            ]}
          >
            <LinearGradient
              colors={[Cores.border1, Cores.border2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={estilos.botaoSalvar}
            >
              {salvando ? (
                <ActivityIndicator
                  color={Cores.fundo2}
                  size="small"
                />
              ) : (
                <MaterialIcons
                  name="check-circle-outline"
                  size={23}
                  color={Cores.fundo2}
                />
              )}

              <Text style={estilos.textoBotaoSalvar}>
                {salvando
                  ? "Salvando..."
                  : "Salvar alterações"}
              </Text>
            </LinearGradient>
          </Pressable>

          {/* Cancelar edição */}
          <Pressable
            onPress={cancelarEdicao}
            disabled={salvando}
            style={({ pressed }) => [
              estilos.botaoCancelar,
              pressed && estilos.pressionado,
              salvando && estilos.botaoDesabilitado,
            ]}
          >
            <Text style={estilos.textoBotaoCancelar}>
              Cancelar
            </Text>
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
  container: {
    flex: 1,
    backgroundColor: Cores.fundo2,
  },

  fundo: {
    flex: 1,
  },

  carregamento: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
    gap: 15,
  },

  textoCarregamento: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    textAlign: "center",
  },

  botaoVoltarLogin: {
    backgroundColor: Cores.cards,
    borderWidth: 1,
    borderColor: Cores.border1,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginTop: 8,
  },

  textoBotaoVoltarLogin: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseBold,
  },

  rolagem: {
    flex: 1,
    zIndex: 2,
  },

  conteudoRolagem: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 35,
    gap: 18,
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
    zIndex: 1,
  },

  cabecalho: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 2,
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

  titulo: {
    color: Cores.basic,
    fontSize: Fontes.grande1,
    fontFamily: Fontes.logo,
    textAlign: "left",
  },

  subtitulo: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    marginTop: 5,
    opacity: 0.85,
  },

  cardFoto: {
    width: "100%",
    alignItems: "center",
    backgroundColor: Cores.cards,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Cores.border2,
    padding: 20,
    elevation: 8,
  },

  avatar: {
    width: 105,
    height: 105,
    borderRadius: 53,
    backgroundColor: Cores.fundo1,
    borderWidth: 2,
    borderColor: Cores.border1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    overflow: "hidden",
  },

  imagemAvatar: {
    width: "100%",
    height: "100%",
    borderRadius: 53,
  },

  nomeFoto: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseBold,
  },

  descricaoFoto: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    opacity: 0.8,
    marginTop: 5,
    textAlign: "center",
  },

  listaAvatares: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    marginTop: 18,
  },

  opcaoAvatar: {
    width: "47%",
    minHeight: 115,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    backgroundColor: Cores.fundo1,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    borderRadius: 15,
    padding: 9,
  },

  opcaoAvatarSelecionada: {
    borderWidth: 2,
    borderColor: Cores.border1,
  },

  imagemOpcaoAvatar: {
    width: 65,
    height: 65,
  },

  textoOpcaoAvatar: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseBold,
    textAlign: "center",
  },

  card: {
    width: "100%",
    backgroundColor: Cores.cards,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Cores.border2,
    padding: 20,
    elevation: 8,
  },

  tituloSecao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 8,
  },

  tituloSecaoTexto: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseBold,
    flex: 1,
  },

  label: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseBold,
    marginBottom: 8,
    marginTop: 14,
  },

  campo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Cores.fundo1,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 50,
  },

  input: {
    flex: 1,
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseRegular,
    paddingVertical: 12,
  },

  observacao: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    opacity: 0.7,
    marginTop: 7,
    lineHeight: 18,
  },

  cardPrivacidade: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: Cores.cards,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Cores.border1,
    padding: 17,
    elevation: 5,
  },

  textoPrivacidade: {
    flex: 1,
  },

  tituloPrivacidade: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseBold,
    marginBottom: 7,
  },

  descricaoPrivacidade: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    opacity: 0.85,
    lineHeight: 20,
  },

  caixaMensagem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },

  mensagemSucesso: {
    backgroundColor: "#245C46",
    borderColor: "#70D6A5",
  },

  mensagemErro: {
    backgroundColor: "#6A3038",
    borderColor: "#FF9AA5",
  },

  textoMensagem: {
    flex: 1,
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    lineHeight: 20,
  },

  areaBotao: {
    marginTop: 2,
  },

  botaoSalvar: {
    width: "100%",
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  textoBotaoSalvar: {
    color: Cores.fundo2,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
  },

  botaoCancelar: {
    width: "100%",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Cores.border2,
    backgroundColor: Cores.cards,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  textoBotaoCancelar: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseBold,
  },

  botaoDesabilitado: {
    opacity: 0.6,
  },

  pressionado: {
    opacity: 0.7,
  },

  rodape: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.logo,
    textAlign: "center",
    letterSpacing: 2,
    opacity: 0.7,
    marginTop: 3,
  },
});