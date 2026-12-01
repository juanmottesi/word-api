import { spellCheckNormalized } from "@/utils/spell";
import { errorResponse, jsonResponse, optionsResponse } from "@/utils/api";

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const word = searchParams.get("word");
  if (!word) {
    return errorResponse(400, "Invalid request");
  }
  const isCorrect = await spellCheckNormalized(word);
  return jsonResponse({ exists: isCorrect});
}
