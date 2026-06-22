import NSpell from "nspell";
import path from 'path';
import fs from 'node:fs/promises'

import { errorResponse, jsonResponse, optionsResponse } from "@/utils/api";

const spellCheck = async (word) => {
  const aff = await fs.readFile(path.join(process.cwd(), 'public/index.aff'));
  const dic = await fs.readFile(path.join(process.cwd(), 'public/index.dic'));

  const spell = NSpell(aff, dic);

  if (spell.correct(word)) return true;

  // Si falla, buscar en las sugerencias si alguna matchea sin acentos
  const normalize = (w) => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const suggestions = spell.suggest(word);
  return suggestions.some((s) => normalize(s) === normalize(word));
}

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const word = searchParams.get("word");
  if (!word) {
    return errorResponse(400, "Invalid request");
  }
  const isCorrect = await spellCheck(word);
  return jsonResponse({ exists: isCorrect});
}
