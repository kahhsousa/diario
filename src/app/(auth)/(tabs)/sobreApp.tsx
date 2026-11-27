import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import MaterialCommunityIcons from "@react-native-vector-icons/material-design-icons";
import { Cores } from "@/constants/Cores";
import { Fontes } from "@/constants/Fontes";

export default function Sobre() {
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
            <LinearGradient
              colors={[Cores.border1, Cores.border2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={estilos.iconeCabecalho}
            >
              <MaterialCommunityIcons
                name="book-heart-outline"
                size={38}
                color={Cores.basic}
              />
            </LinearGradient>

            <Text style={estilos.titulo}>SOBRE O PROJETO</Text>

            <Text style={estilos.subtitulo}>
              Conheça a ideia por trás do Psico-Acessível.
            </Text>
          </View>

          {/* Apresentação */}
          <View style={estilos.apresentacao}>
            <View style={estilos.linhaDestaque} />

            <View style={estilos.conteudoApresentacao}>
              <Text style={estilos.tituloSecao}>
                Nossa proposta
              </Text>

              <Text style={estilos.paragrafo}>
                O{" "}
                <Text style={estilos.negrito}>
                  Psico-Acessível
                </Text>{" "}
                é uma plataforma desenvolvida como Trabalho de
                Conclusão de Curso (TCC) com o propósito de tornar
                as informações sobre saúde mental mais acessíveis,
                confiáveis e de fácil compreensão para toda a
                população.
              </Text>

              <Text style={estilos.paragrafo}>
                A plataforma reúne uma biblioteca de conteúdos
                educativos, perguntas frequentes, informações sobre
                transtornos psicológicos, oficinas, indicação de
                profissionais e materiais de apoio, promovendo
                conscientização, acolhimento e incentivando a busca
                por ajuda quando necessário.
              </Text>

              <Text style={estilos.paragrafoFinal}>
                Nosso objetivo é contribuir para a redução do
                preconceito relacionado à saúde mental, aproximando
                as pessoas de informações de qualidade e oferecendo
                um ambiente digital acessível, intuitivo e pensado
                para atender diferentes públicos.
              </Text>
            </View>
          </View>

          {/* Objetivos */}
          <Text style={estilos.tituloSecaoPrincipal}>
            O que nos motiva
          </Text>

          <View style={estilos.objetivos}>
            <View style={estilos.objetivo}>
              <View style={estilos.iconeObjetivo}>
                <MaterialCommunityIcons
                  name="book-open-page-variant-outline"
                  size={27}
                  color={Cores.border2}
                />
              </View>

              <View style={estilos.textoObjetivoContainer}>
                <Text style={estilos.tituloObjetivo}>
                  Informação acessível
                </Text>

                <Text style={estilos.descricaoObjetivo}>
                  Facilitar o acesso a conteúdos educativos sobre
                  saúde mental.
                </Text>
              </View>
            </View>

            <View style={estilos.objetivo}>
              <View style={estilos.iconeObjetivo}>
                <MaterialCommunityIcons
                  name="heart-outline"
                  size={27}
                  color={Cores.border2}
                />
              </View>

              <View style={estilos.textoObjetivoContainer}>
                <Text style={estilos.tituloObjetivo}>
                  Acolhimento
                </Text>

                <Text style={estilos.descricaoObjetivo}>
                  Incentivar o cuidado emocional e a busca por
                  orientação quando necessário.
                </Text>
              </View>
            </View>

            <View style={estilos.objetivo}>
              <View style={estilos.iconeObjetivo}>
                <MaterialCommunityIcons
                  name="account-group-outline"
                  size={27}
                  color={Cores.border2}
                />
              </View>

              <View style={estilos.textoObjetivoContainer}>
                <Text style={estilos.tituloObjetivo}>
                  Conscientização
                </Text>

                <Text style={estilos.descricaoObjetivo}>
                  Contribuir para reduzir o preconceito relacionado
                  à saúde mental.
                </Text>
              </View>
            </View>
          </View>

          {/* Integrantes */}
          <View style={estilos.cabecalhoIntegrantes}>
            <View>
              <Text style={estilos.tituloSecaoPrincipal}>
                Quem somos
              </Text>

              <Text style={estilos.subtituloIntegrantes}>
                Conheça a equipe responsável pelo projeto.
              </Text>
            </View>

            <MaterialCommunityIcons
              name="account-multiple-outline"
              size={31}
              color={Cores.border2}
            />
          </View>

          {/* Integrante 1 */}
          <View style={estilos.cardIntegrante}>
            <Image
              source={require("../../../../assets/integrantes/integrante1.jpeg")}
              style={estilos.foto}
            />

            <View style={estilos.informacoes}>
              <Text style={estilos.nome}>
                Isabela Menezes
              </Text>

              <Text style={estilos.funcao}>
                Desenvolvedora Front-end
              </Text>
            </View>

            <MaterialCommunityIcons
              name="code-tags"
              size={25}
              color={Cores.border2}
            />
          </View>

          {/* Integrante 2 */}
          <View style={estilos.cardIntegrante}>
            <Image
              source={require("../../../../assets/integrantes/integrante2.jpeg")}
              style={estilos.foto}
            />

            <View style={estilos.informacoes}>
              <Text style={estilos.nome}>
                Leticia Rodrigues
              </Text>

              <Text style={estilos.funcao}>
                Desenvolvedora Front-end
              </Text>
            </View>

            <MaterialCommunityIcons
              name="code-tags"
              size={25}
              color={Cores.border2}
            />
          </View>

          {/* Integrante 3 */}
          <View style={estilos.cardIntegrante}>
            <Image
              source={require("../../../../assets/integrantes/integrante3.jpg")}
              style={estilos.foto}
            />

            <View style={estilos.informacoes}>
              <Text style={estilos.nome}>
                Karlene Sousa
              </Text>

              <Text style={estilos.funcao}>
                Desenvolvedora Back-end
              </Text>
            </View>

            <MaterialCommunityIcons
              name="database-outline"
              size={25}
              color={Cores.border2}
            />
          </View>

          {/* Rodapé */}
          <View style={estilos.rodape}>
            <MaterialCommunityIcons
              name="heart"
              size={20}
              color={Cores.border2}
            />

            <Text style={estilos.textoRodape}>
              Desenvolvido com dedicação para o nosso TCC.
            </Text>
          </View>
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
    position: "relative",
  },

  rolagem: {
    flex: 1,
    zIndex: 1,
  },

  conteudo: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 45,
  },

  cabecalho: {
    alignItems: "center",
    marginBottom: 30,
  },

  iconeCabecalho: {
    width: 78,
    height: 78,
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

  apresentacao: {
    flexDirection: "row",
    backgroundColor: Cores.cards,
    borderRadius: 18,
    padding: 18,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: Cores.borderInput,
  },

  linhaDestaque: {
    width: 4,
    borderRadius: 4,
    backgroundColor: Cores.border2,
    marginRight: 14,
  },

  conteudoApresentacao: {
    flex: 1,
  },

  tituloSecao: {
    color: Cores.border2,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
    marginBottom: 14,
  },

  paragrafo: {
    color: Cores.basic,
    fontFamily: Fontes.baseRegular,
    fontSize: Fontes.pequeno,
    lineHeight: 22,
    marginBottom: 15,
  },

  paragrafoFinal: {
    color: Cores.basic,
    fontFamily: Fontes.baseRegular,
    fontSize: Fontes.pequeno,
    lineHeight: 22,
  },

  negrito: {
    fontFamily: Fontes.baseBold,
    color: Cores.basic,
  },

  tituloSecaoPrincipal: {
    color: Cores.basic,
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
    marginBottom: 8,
  },

  objetivos: {
    marginBottom: 32,
    gap: 12,
  },

  objetivo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Cores.fundo1,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    padding: 15,
  },

  iconeObjetivo: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: Cores.cards,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },

  textoObjetivoContainer: {
    flex: 1,
  },

  tituloObjetivo: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseBold,
    marginBottom: 5,
  },

  descricaoObjetivo: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    lineHeight: 20,
    opacity: 0.85,
  },

  cabecalhoIntegrantes: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  subtituloIntegrantes: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    lineHeight: 20,
    opacity: 0.8,
  },

  cardIntegrante: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Cores.cards,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Cores.borderInput,
    padding: 14,
    marginBottom: 13,
  },

  foto: {
    width: 76,
    height: 76,
    borderRadius: 22,
    marginRight: 15,
  },

  informacoes: {
    flex: 1,
  },

  nome: {
    color: Cores.basic,
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseBold,
    marginBottom: 6,
  },

  funcao: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    lineHeight: 19,
    opacity: 0.85,
  },

  rodape: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 20,
    paddingHorizontal: 10,
  },

  textoRodape: {
    color: Cores.basic,
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    textAlign: "center",
    lineHeight: 20,
    opacity: 0.8,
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
    zIndex: 0,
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
});