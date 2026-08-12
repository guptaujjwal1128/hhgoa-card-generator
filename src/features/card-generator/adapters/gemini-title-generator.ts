import "server-only";
import {
  buildBuilderTitlePrompt,
  normalizeGeneratedTitle,
} from "@/features/card-generator/core/builder-title";
import {
  GEMINI_API_BASE_URL,
  GEMINI_MAX_OUTPUT_TOKENS,
  GEMINI_MODEL,
  GEMINI_REQUEST_TIMEOUT_MS,
  GEMINI_THINKING_LEVEL,
} from "@/utils/constants";
import type {
  BuilderTitleRequest,
  GeminiErrorResponse,
  GeminiGenerateContentResponse,
} from "@/utils/types";
import { generatedTitleSchema } from "@/utils/validation";

export const generateTitleWithGemini = async (
  input: BuilderTitleRequest,
  apiKey: string,
) => {
  const response = await fetch(
    `${GEMINI_API_BASE_URL}/${GEMINI_MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: buildBuilderTitlePrompt(input) }],
          },
        ],
        generationConfig: {
          candidateCount: 1,
          maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS,
          temperature: 0.9,
          thinkingConfig: { thinkingLevel: GEMINI_THINKING_LEVEL },
        },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(GEMINI_REQUEST_TIMEOUT_MS),
    },
  );

  if (!response.ok) {
    const payload = (await response
      .json()
      .catch(() => null)) as GeminiErrorResponse | null;
    const providerMessage = payload?.error?.message?.trim();

    throw new Error(
      `Gemini request failed with status ${response.status}${
        providerMessage ? `: ${providerMessage}` : "."
      }`,
    );
  }

  const payload = (await response.json()) as GeminiGenerateContentResponse;
  const rawTitle =
    payload.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("") ?? "";

  return generatedTitleSchema.parse(normalizeGeneratedTitle(rawTitle));
};
