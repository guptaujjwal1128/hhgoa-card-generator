import { ROUTES } from "@/utils/constants";
import type { BuilderTitleRequest, BuilderTitleResponse } from "@/utils/types";

export const requestBuilderTitle = async (input: BuilderTitleRequest) => {
  const response = await fetch(ROUTES.generateTitle, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = (await response.json()) as Partial<BuilderTitleResponse> & {
    error?: string;
  };

  if (!response.ok || !payload.title) {
    throw new Error(payload.error || "Title generation failed.");
  }

  return payload.title;
};
