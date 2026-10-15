import { useContext } from "react";
import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

import { autenticacao } from "@/services/Firebase";
import { AutenticacaoContexto } from "@/context/AutenticacaoContexto";

// Define o formato padronizado das respostas da autenticação.
export type ResultadoAutenticacao = {
  sucesso: boolean;
  mensagem: string;
  codigo?: string;
};

export function useAutenticacao() {
  // Recupera o contexto da autenticação.
  const autenticacaoContexto = useContext(AutenticacaoContexto);

  // Verifica se o Provider está envolvendo a aplicação.
  if (autenticacaoContexto === undefined) {
    throw new Error("Falta o <AutenticacaoProvider> na aplicação!");
  }

  const {
    usuarioContexto,
    carregando,
    logarContexto,
    deslogarContexto,
  } = autenticacaoContexto;

  // Cadastra um novo usuário no Firebase Authentication.
  const criarAutenticacaoUsuario = async (
    email: string,
    senha: string
  ): Promise<ResultadoAutenticacao> => {
    try {
      // Envia o e-mail e a senha para o Firebase.
      const resultado = await createUserWithEmailAndPassword(
        autenticacao,
        email.trim(),
        senha
      );

      // Retorna a confirmação e o identificador do usuário cadastrado.
      return {
        sucesso: true,
        mensagem: "Cadastro realizado com sucesso!",
        codigo: resultado.user.uid,
      };
    } catch (error) {
      // Trata erros conhecidos do Firebase.
      if (error instanceof FirebaseError) {
        switch (error.code) {
          case "auth/email-already-in-use":
            return {
              sucesso: false,
              mensagem: "E-mail já cadastrado.",
            };

          case "auth/invalid-email":
            return {
              sucesso: false,
              mensagem: "E-mail inválido.",
            };

          case "auth/weak-password":
            return {
              sucesso: false,
              mensagem: "A senha deve ter pelo menos 6 caracteres.",
            };

          default:
            return {
              sucesso: false,
              mensagem: `Erro: ${error.message}`,
            };
        }
      }

      // Trata erros inesperados.
      return {
        sucesso: false,
        mensagem: `Erro inesperado: ${String(error)}`,
      };
    }
  };

  // Autentica um usuário que já possui uma conta.
  const validarUsuario = async (
    email: string,
    senha: string
  ): Promise<ResultadoAutenticacao> => {
    try {
      // Verifica as credenciais no Firebase.
      const resultado = await signInWithEmailAndPassword(
        autenticacao,
        email.trim(),
        senha
      );

      // Retorna a confirmação e o identificador do usuário.
      return {
        sucesso: true,
        mensagem: "Login realizado com sucesso!",
        codigo: resultado.user.uid,
      };
    } catch (error) {
      // Trata erros conhecidos do Firebase.
      if (error instanceof FirebaseError) {
        switch (error.code) {
          case "auth/invalid-credential":
            return {
              sucesso: false,
              mensagem: "E-mail ou senha incorretos.",
            };

          case "auth/invalid-email":
            return {
              sucesso: false,
              mensagem: "E-mail inválido.",
            };

          case "auth/too-many-requests":
            return {
              sucesso: false,
              mensagem: "Muitas tentativas. Tente novamente mais tarde.",
            };

          default:
            return {
              sucesso: false,
              mensagem: `Erro: ${error.message}`,
            };
        }
      }

      // Trata erros inesperados.
      return {
        sucesso: false,
        mensagem: `Erro inesperado: ${String(error)}`,
      };
    }
  };

  // Encerra a sessão do usuário no Firebase.
  const deslogar = async (): Promise<ResultadoAutenticacao> => {
    try {
      await signOut(autenticacao);

      return {
        sucesso: true,
        mensagem: "Logout realizado com sucesso!",
      };
    } catch (error) {
      // Retorna uma mensagem caso o logout falhe.
      if (error instanceof FirebaseError) {
        return {
          sucesso: false,
          mensagem: `Erro ao sair: ${error.message}`,
        };
      }

      return {
        sucesso: false,
        mensagem: `Erro inesperado: ${String(error)}`,
      };
    }
  };

  // Disponibiliza as funções e os dados da autenticação.
  return {
    criarAutenticacaoUsuario,
    validarUsuario,
    deslogar,
    logarContexto,
    deslogarContexto,
    usuarioContexto,
    carregando,
  };
}