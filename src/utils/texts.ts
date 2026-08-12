import { MAX_UPLOAD_LABEL } from "@/utils/constants";

export const TEXT = {
  metadata: {
    title: "Frame in Goa — HH Goa 2026 Card Generator",
    description:
      "Create your HH Goa 2026 PFP frame or Builder ID, then download it or share it on X.",
  },
  header: {
    eyebrow: "HH Goa 2026 · Builder task #01",
    titleTop: "Frame yourself.",
    titleAccent: "Ship the signal.",
    description:
      "Turn one photo into an HH Goa frame or Builder ID, ready to download and share.",
  },
  steps: {
    format: "01 · Pick a format",
    upload: "02 · Add your photo",
    adjust: "03 · Position your photo",
    details: "04 · Builder details",
  },
  format: {
    title: "What are you making?",
    basic: "PFP Frame",
    basicDescription: "A square profile-picture frame.",
    builder: "Builder ID",
    builderDescription: "A landscape or portrait builder card.",
  },
  upload: {
    title: "Choose a photo",
    description: `JPG, PNG, WebP, AVIF or iPhone HEIC · up to ${MAX_UPLOAD_LABEL}`,
    action: "Browse photo",
    replace: "Replace photo",
    decoding: "Bringing your photo into frame…",
  },
  builder: {
    title: "Tell us who is shipping",
    name: "Name",
    namePlaceholder: "Your name",
    role: "Role",
    rolePlaceholder: "Search or enter your role",
    stack: "Tech stack",
    stackPlaceholder: "Search or add a technology",
    generatedTitle: "Generated title",
    titleLabel: "Generated title · API-ready",
    titleEmpty: "Add a name to generate a title.",
    generateTitle: "Generate AI title",
    regenerateTitle: "Re-generate title",
    generatingTitle: "Generating title…",
    useCustom: "Use custom value",
    addCustom: "Add custom technology",
    noOptions: "Start typing to add a custom value.",
    stackLimit: "Maximum 5 technologies selected",
    orientation: "Card orientation",
    landscape: "Landscape",
    portrait: "Portrait",
    theme: "Card color",
    green: "Green",
    pink: "Pink",
    yellow: "Yellow",
  },
  adjust: {
    title: "Position your photo",
    help: "Use the controls to position and scale your photo in the card.",
    horizontal: "X position",
    vertical: "Y position",
    zoom: "Zoom",
    reset: "Reset position",
  },
  preview: {
    eyebrow: "Live postcard",
    basicTitle: "Your PFP",
    builderTitle: "Your Builder ID",
  },
  actions: {
    download: "Download PNG",
    exporting: "Preparing PNG…",
    share: "Share on X",
    publishing: "Creating share link…",
  },
  card: {
    event: "HACKER HOUSE GOA",
    edition: "BUILDER ID · 2026",
    location: "GOA, INDIA · 28–31 OCT 2026",
    builderId: "YOUR BUILDER ID",
    builderClass: "GENERATED TITLE",
    role: "ROLE",
    stack: "STACK",
    fallbackBuilderId: "HHG-000",
    fallbackName: "YOUR NAME",
    fallbackRole: "YOUR ROLE",
    fallbackTitle: "DISPLAY YOUR TITLE",
    footer: "BUILD · SHIP · REPEAT",
  },
  share: {
    caption:
      "Framed for HH Goa 2026. Building, shipping, and bringing the signal to Goa.",
    success: "Your share link is ready. Opening X…",
  },
  sharePage: {
    title: "A builder just framed it in Goa",
    description: "Made with the HH Goa 2026 Card Generator. #FrameInGoa",
    eyebrow: "Someone shipped the signal",
    heading: "Framed in Goa.",
    body: "This HH Goa 2026 card was made in-browser and shared straight to the timeline.",
    download: "Download card",
    create: "Make your own",
    unavailable: "This shared card is not available.",
  },
  footer: {
    event: "Goa, India · 28–31 Oct 2026",
    hashtag: "#FrameInGoa",
    socialLabel: "Social profiles",
  },
  titleGeneration: {
    instruction:
      "Create one playful 2-4 word event-badge title for an HH Goa builder. Use the context, but do not repeat the person's name or a supplied previous title. Return only the title with no quotes, emoji, punctuation, hashtag, or explanation.",
  },
  errors: {
    unsupported:
      "That file format is not supported. Choose a JPG, PNG, WebP, AVIF, HEIC, or HEIF photo.",
    tooLarge: `That photo is larger than ${MAX_UPLOAD_LABEL}. Choose a smaller image and try again.`,
    decode: "We could not read that photo. Try exporting it as a JPG or PNG.",
    download:
      "The PNG could not be created. Your preview is still safe—please try again.",
    requiredBuilderFields:
      "Add your name, role, and tech stack, then generate a title before exporting.",
    requiredTitleFields:
      "Add your name, role, and at least one technology before generating a title.",
    titleGeneration: "The AI title could not be generated. Please try again.",
    titleServiceUnavailable: "AI title generation is not configured yet.",
    tooManyTitleRequests:
      "Too many title requests. Wait a minute and try again.",
    publish:
      "The share link could not be created. Your card is still ready to download.",
    invalidShare: "That shared-card link is invalid.",
    storageUnavailable:
      "Share storage is not configured yet. Download still works normally.",
  },
} as const;
