import { TEXT } from "@/utils/texts";
import type { BuilderTitleRequest } from "@/utils/types";

export const buildBuilderTitlePrompt = ({
  name,
  role,
  stack,
  previousTitle,
}: BuilderTitleRequest) =>
  `${TEXT.titleGeneration.instruction}\nName: ${name.trim()}\nRole: ${role.trim()}\nTech: ${stack.trim()}${previousTitle?.trim() ? `\nPrevious: ${previousTitle.trim()}` : ""}`;

export const normalizeGeneratedTitle = (value: string) =>
  value
    .trim()
    .split(/\r?\n/, 1)[0]
    .replace(/^[#*_`"'\s]+|[#*_`"'\s]+$/g, "")
    .replace(/[.!?,;:]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
