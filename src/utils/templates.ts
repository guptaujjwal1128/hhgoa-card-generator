import greenFrame from "@/assets/cards/basic/pfp_green.png";
import pinkFrame from "@/assets/cards/basic/pfp_pink.png";
import yellowFrame from "@/assets/cards/basic/pfp_yellow.png";
import builderGreen from "@/assets/cards/builder/builder_card_green.png";
import builderPink from "@/assets/cards/builder/builder_card_pink.png";
import builderYellow from "@/assets/cards/builder/builder_card_yellow.png";
import { BUILDER_TEXT_LAYOUT } from "@/utils/constants";
import { TEXT } from "@/utils/texts";
import { THEME } from "@/utils/theme";
import type {
  BasicTemplate,
  BuilderOrientation,
  BuilderTemplate,
  CardFormat,
  CardTemplate,
  CardTheme,
} from "@/utils/types";

const BASIC_ASSETS = {
  green: greenFrame,
  pink: pinkFrame,
  yellow: yellowFrame,
} as const;

const createBasicTemplate = (theme: CardTheme): BasicTemplate => ({
  id: "basic",
  label: TEXT.format.basic,
  description: TEXT.format.basicDescription,
  theme,
  width: 1200,
  height: 1200,
  frameAsset: BASIC_ASSETS[theme],
  photoSlot: {
    x: 278,
    y: 276,
    width: 644,
    height: 644,
    radius: 322,
    shape: "circle",
  },
});

export const BASIC_TEMPLATES: Record<CardTheme, BasicTemplate> = {
  green: createBasicTemplate("green"),
  pink: createBasicTemplate("pink"),
  yellow: createBasicTemplate("yellow"),
};

export const BASIC_TEMPLATE = BASIC_TEMPLATES.green;

export const getBasicTemplate = (theme: CardTheme) => BASIC_TEMPLATES[theme];

const BUILDER_ASSETS = {
  green: builderGreen,
  pink: builderPink,
  yellow: builderYellow,
} as const;

const BUILDER_COLORS = {
  green: {
    textColor: THEME.colors.cream,
    accentColor: THEME.colors.yellow,
  },
  pink: {
    textColor: THEME.colors.cream,
    accentColor: THEME.colors.green,
  },
  yellow: {
    textColor: THEME.colors.green,
    accentColor: THEME.colors.pink,
  },
} as const;

const createBuilderTemplate = (
  theme: CardTheme,
  orientation: BuilderOrientation,
): BuilderTemplate => {
  const textLayout = BUILDER_TEXT_LAYOUT[orientation];
  const shared = {
    id: "builder" as const,
    label: TEXT.format.builder,
    description: TEXT.format.builderDescription,
    theme,
    orientation,
    frameAsset: BUILDER_ASSETS[theme],
    ...BUILDER_COLORS[theme],
  };

  if (orientation === "portrait") {
    return {
      ...shared,
      width: 720,
      height: 1280,
      rotateArtwork: true,
      photoSlot: {
        x: 230,
        y: 286,
        width: 261,
        height: 261,
        radius: 130.5,
        shape: "circle",
      },
      textSlots: {
        builderId: { ...textLayout, y: 605 },
        name: { ...textLayout, y: 690 },
        roleLabel: { ...textLayout, y: 737 },
        role: { ...textLayout, y: 774 },
        stackLabel: { ...textLayout, y: 823 },
        stack: { ...textLayout, y: 860 },
        titleLabel: { ...textLayout, y: 912 },
        title: { ...textLayout, y: 952 },
      },
    };
  }

  return {
    ...shared,
    width: 1280,
    height: 720,
    rotateArtwork: false,
    photoSlot: {
      x: 286,
      y: 229,
      width: 261,
      height: 261,
      radius: 130.5,
      shape: "circle",
    },
    textSlots: {
      builderId: { ...textLayout, y: 206 },
      name: { ...textLayout, y: 291 },
      roleLabel: { ...textLayout, y: 337 },
      role: { ...textLayout, y: 377 },
      stackLabel: { ...textLayout, y: 429 },
      stack: { ...textLayout, y: 469 },
      titleLabel: { ...textLayout, y: 523 },
      title: { ...textLayout, y: 568 },
    },
  };
};

export const BUILDER_TEMPLATES: Record<
  CardTheme,
  Record<BuilderOrientation, BuilderTemplate>
> = {
  green: {
    landscape: createBuilderTemplate("green", "landscape"),
    portrait: createBuilderTemplate("green", "portrait"),
  },
  pink: {
    landscape: createBuilderTemplate("pink", "landscape"),
    portrait: createBuilderTemplate("pink", "portrait"),
  },
  yellow: {
    landscape: createBuilderTemplate("yellow", "landscape"),
    portrait: createBuilderTemplate("yellow", "portrait"),
  },
};

export const getBuilderTemplate = (
  theme: CardTheme,
  orientation: BuilderOrientation,
) => BUILDER_TEMPLATES[theme][orientation];

export const CARD_TEMPLATES: Record<CardFormat, CardTemplate> = {
  basic: BASIC_TEMPLATE,
  builder: BUILDER_TEMPLATES.green.landscape,
};

export const CARD_TEMPLATE_LIST = Object.values(CARD_TEMPLATES);
