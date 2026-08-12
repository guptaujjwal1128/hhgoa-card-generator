import { ROUTES, SHARE_HASHTAG } from "@/utils/constants";

type BuildXIntentOptions = {
  caption: string;
  shareUrl: string;
};

export const buildXIntentUrl = ({ caption, shareUrl }: BuildXIntentOptions) => {
  const url = new URL(ROUTES.xIntent);
  url.searchParams.set("text", caption);
  url.searchParams.set("url", shareUrl);
  url.searchParams.set("hashtags", SHARE_HASHTAG);
  return url.toString();
};
