import { UsuarioTipo } from "@/types/Usuario";
import { autenticacao } from "@/services/Firebase";
import {
  onAuthStateChanged,
  signOut,
  User,
} from "firebase/auth";
import {
  createContext,
  ReactNode,
  useEffect,
  useState,
} from "react";

interface AutenticacaoContextoObjeto {
  usuarioContexto: UsuarioTipo | null;
  carregando: boolean;
  logarContexto: (dadosUsuario: UsuarioTipo) => Promise<void>;
  deslogarContexto: () => Promise<void>;
}

export const AutenticacaoContexto = createContext<
  AutenticacaoContextoObjeto | undefined
>(undefined);

export function AutenticacaoProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [usuarioContexto, setUsuarioContexto] =
    useState<UsuarioTipo | null>(null);

  const [carregando, setCarregando] = useState(true);

  // Converte os dados do Firebase para o tipo do projeto.
  function converterUsuario(usuarioFirebase: User): UsuarioTipo {
    return {
      codigo: usuarioFirebase.uid,
      nome: usuarioFirebase.displayName ?? "",
      email: usuarioFirebase.email ?? "",
    };
  }

  // Acompanha a autenticação e a restauração da sessão.
  useEffect(() => {
    const cancelarObservacao = onAuthStateChanged(
      autenticacao,
      (usuarioFirebase) => {
        setUsuarioContexto(
          usuarioFirebase ? converterUsuario(usuarioFirebase) : null
        );

        setCarregando(false);
      },
      (erro) => {
        console.error("Erro ao verificar autenticação:", erro);
        setUsuarioContexto(null);
        setCarregando(false);
      }
    );

    return cancelarObservacao;
  }, []);

  // Atualiza o usuário no contexto após o login.
  async function logarContexto(dadosUsuario: UsuarioTipo) {
    setUsuarioContexto(dadosUsuario);
  }

  // Encerra a sessão no Firebase.
  async function deslogarContexto() {
    await signOut(autenticacao);
    setUsuarioContexto(null);
  }

  return (
    <AutenticacaoContexto.Provider
      value={{
        usuarioContexto,
        carregando,
        logarContexto,
        deslogarContexto,
      }}
    >
      {children}
    </AutenticacaoContexto.Provider>
  );
}