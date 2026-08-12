export type SocialProfile = {
  label: string;
  href: string | null;
};

export const SOCIAL_PROFILES = [
  {
    label: "Devfolio",
    href: "https://devfolio.co/@killerUG/readme-md",
  },
  {
    label: "GitHub",
    href: "https://github.com/guptaujjwal1128",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/ujjwal-gupta-671588154/",
  },
] satisfies readonly SocialProfile[];
