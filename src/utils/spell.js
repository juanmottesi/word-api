import NSpell from "nspell";
import path from "node:path";
import fs from "node:fs/promises";

let spellPromise;
const exactResults = new Map();
const normalizedResults = new Map();

const normalize = (word) =>
  word.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const getSpell = () => {
  if (!spellPromise) {
    spellPromise = Promise.all([
      fs.readFile(path.join(process.cwd(), "public/index.aff")),
      fs.readFile(path.join(process.cwd(), "public/index.dic")),
    ]).then(([aff, dic]) => NSpell(aff, dic));
  }
  return spellPromise;
};

export const spellCheck = async (word) => {
  if (exactResults.has(word)) return exactResults.get(word);

  const spell = await getSpell();
  const result = spell.correct(word);
  exactResults.set(word, result);
  return result;
};

export const spellCheckNormalized = async (word) => {
  if (normalizedResults.has(word)) return normalizedResults.get(word);

  const spell = await getSpell();
  if (spell.correct(word)) {
    normalizedResults.set(word, true);
    return true;
  }

  const normalizedWord = normalize(word);
  const result = spell
    .suggest(word)
    .some((suggestion) => normalize(suggestion) === normalizedWord);

  normalizedResults.set(word, result);
  return result;
};
