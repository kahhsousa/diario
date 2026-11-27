import { useContext } from "react";
import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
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
  } = autenticacaoContexto;

  // Cadastra um novo usuário no Firebase Authentication.
  const criarAutenticacaoUsuario = async (
    email: string,
    senha: string
  ): Promise<ResultadoAutenticacao> => {
    try {
      const resultado = await createUserWithEmailAndPassword(
        autenticacao,
        email.trim(),
        senha
      );

      return {
        sucesso: true,
        mensagem: "Cadastro realizado com sucesso!",
        codigo: resultado.user.uid,
      };
    } catch (error) {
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
              mensagem: "Não foi possível realizar o cadastro. Tente novamente.",
            };
        }
      }

      return {
        sucesso: false,
        mensagem: "Ocorreu um erro inesperado. Tente novamente.",
      };
    }
  };

  // Autentica um usuário que já possui uma conta.
  const validarUsuario = async (
    email: string,
    senha: string
  ): Promise<ResultadoAutenticacao> => {
    try {
      const resultado = await signInWithEmailAndPassword(
        autenticacao,
        email.trim(),
        senha
      );

      return {
        sucesso: true,
        mensagem: "Login realizado com sucesso!",
        codigo: resultado.user.uid,
      };
    } catch (error) {
      if (error instanceof FirebaseError) {
        switch (error.code) {
          case "auth/invalid-credential":
          case "auth/user-not-found":
          case "auth/wrong-password":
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
              mensagem: "Não foi possível realizar o login. Tente novamente.",
            };
        }
      }

      return {
        sucesso: false,
        mensagem: "Ocorreu um erro inesperado. Tente novamente.",
      };
    }
  };

  // Envia o e-mail para recuperação de senha.
  const recuperarSenha = async (
    email: string
  ): Promise<ResultadoAutenticacao> => {
    try {
      await sendPasswordResetEmail(autenticacao, email.trim());

      return {
        sucesso: true,
        mensagem: "E-mail de recuperação enviado com sucesso!",
      };
    } catch (error) {
      if (error instanceof FirebaseError) {
        switch (error.code) {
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
              mensagem: "Não foi possível solicitar a recuperação de senha.",
            };
        }
      }

      return {
        sucesso: false,
        mensagem: "Ocorreu um erro inesperado. Tente novamente.",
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
      if (error instanceof FirebaseError) {
        return {
          sucesso: false,
          mensagem: "Não foi possível encerrar a sessão.",
        };
      }

      return {
        sucesso: false,
        mensagem: "Ocorreu um erro inesperado. Tente novamente.",
      };
    }
  };

  // Disponibiliza as funções e os dados da autenticação.
  return {
    criarAutenticacaoUsuario,
    validarUsuario,
    recuperarSenha,
    deslogar,
    logarContexto,
    usuarioContexto,
    carregando,
  };
}