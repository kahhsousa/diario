import {
  addDoc,
  collection,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
} from "firebase/firestore";

import { bancoDados } from "@/services/Firebase";

// Dados necessários para criar um registro
export type NovoRegistro = {
  usuario_id: string;
  titulo: string;
  texto: string;
  data: string;
  emoji: string;
  emocao: string;
};

// Dados de um registro salvo no Firestore
export type RegistroSalvo = NovoRegistro & {
  id: string;
};

// Caminho da coleção de registros de um usuário
function obterColecaoRegistros(usuarioId: string) {
  return collection(
    bancoDados,
    "usuarios",
    usuarioId,
    "registros"
  );
}

// Salva um novo registro
export async function salvarRegistro(
  registro: NovoRegistro
): Promise<string> {
  const colecao = obterColecaoRegistros(registro.usuario_id);

  const resultado = await addDoc(colecao, {
    titulo: registro.titulo,
    texto: registro.texto,
    data: registro.data,
    emoji: registro.emoji,
    emocao: registro.emocao,

  });

  return resultado.id;
}

// Busca os registros de um usuário
export async function buscarRegistros(
  usuarioId: string
): Promise<RegistroSalvo[]> {
  const consulta = query(
    obterColecaoRegistros(usuarioId),
    orderBy("data", "desc")
  );

  const resultado = await getDocs(consulta);

  return resultado.docs.map((documento) => ({
    id: documento.id,
    usuario_id: usuarioId,
    ...documento.data(),
  })) as RegistroSalvo[];
}

// Busca um registro específico
export async function buscarRegistroPorId(
  registroId: string,
  usuarioId: string
): Promise<RegistroSalvo | null> {
  const referencia = doc(
    bancoDados,
    "usuarios",
    usuarioId,
    "registros",
    registroId
  );

  const resultado = await getDoc(referencia);

  if (!resultado.exists()) {
    return null;
  }

  return {
    id: resultado.id,
    usuario_id: usuarioId,
    ...resultado.data(),
  } as RegistroSalvo;
}

// Atualiza um registro
export async function atualizarRegistro(
  registroId: string,
  usuarioId: string,
  registro: NovoRegistro
): Promise<void> {
  const referencia = doc(
    bancoDados,
    "usuarios",
    usuarioId,
    "registros",
    registroId
  );

  await updateDoc(referencia, {
    titulo: registro.titulo,
    texto: registro.texto,
    data: registro.data,
    emoji: registro.emoji,
    emocao: registro.emocao,

  });
}

// Exclui um registro
export async function excluirRegistro(
  registroId: string,
  usuarioId: string
): Promise<void> {
  const referencia = doc(
    bancoDados,
    "usuarios",
    usuarioId,
    "registros",
    registroId
  );

  await deleteDoc(referencia);
}
// EU SOU FODA DE MAIS 