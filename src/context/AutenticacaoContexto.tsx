import { UsuarioTipo } from "@/types/Usuario";
import { autenticacao } from "@/services/Firebase";

import {
  onAuthStateChanged,
  signOut,
} from "firebase/auth";

import type { User } from "firebase/auth";

import {
  createContext,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";

interface AutenticacaoContextoObjeto {
  usuarioContexto: UsuarioTipo | null;
  carregando: boolean;
  logarContexto: (dadosUsuario: UsuarioTipo) => void;
  deslogarContexto: () => Promise<void>;
}

// Converte os dados do Firebase para o tipo do projeto.
function converterUsuario(usuarioFirebase: User): UsuarioTipo {
  return {
    codigo: usuarioFirebase.uid,
    nome: usuarioFirebase.displayName ?? "",
    email: usuarioFirebase.email ?? "",
  };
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

  // Acompanha a autenticação e a restauração da sessão.
  useEffect(() => {
    const cancelarObservacao = onAuthStateChanged(
      autenticacao,
      (usuarioFirebase) => {
        setUsuarioContexto(
          usuarioFirebase
            ? converterUsuario(usuarioFirebase)
            : null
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

  // Atualiza o usuário no contexto.
  function logarContexto(dadosUsuario: UsuarioTipo) {
    setUsuarioContexto(dadosUsuario);
  }

  // Encerra a sessão no Firebase.
  async function deslogarContexto() {
    await signOut(autenticacao);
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