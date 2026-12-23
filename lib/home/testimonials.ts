export type TestimonialItem = {
  quote: string;
  name: string;
  role: string;
  rating?: number;
  avatar?: string;
};

export type ReviewPlatform = "product-hunt" | "twitter" | "email";

export type HomeReview = Readonly<{
  quote: string;
  name: string;
  platform: ReviewPlatform;
  href: string;
  avatar: string;
  role?: string;
  rating?: number;
}>;

export const HOME_REVIEWS: HomeReview[] = [
  {
    quote:
      "The way each component feels cohesive without being overly uniform is genuinely impressive. Spacing, type, and interaction details across 33 categories usually fall apart at scale, but this holds together with real care.",
    name: "Niyazi Gözkenç",
    platform: "product-hunt",
    href: "https://www.producthunt.com/products/opensource-ui?comment=5555039",
    avatar: "/images/avatars/niyazi.webp",
  },
  {
    quote:
      "The attention to detail in each component really shows, especially how the spacing and typography stay consistent across so many categories. Feels like a curated set rather than a dump of files.",
    name: "Boran",
    platform: "product-hunt",
    href: "https://www.producthunt.com/products/opensource-ui?comment=5558524",
    avatar: "/images/avatars/woman.webp",
  },
  {
    quote:
      "I stumbled via Twitter on your component library. It's pretty neat. I ended up looking around your site and saw your device playground — that definitely got my attention.",
    name: "Seam",
    platform: "email",
    href: "https://www.seam.co/",
    avatar: "",
    role: "The CEO of Seam",
    rating: 5,
  },
  {
    quote: "pretty cool collection mate! upvoted",
    name: "Saïd Aitmbarek",
    platform: "twitter",
    href: "https://x.com/SaidAitmbarek/status/2075990328574616022?s=20",
    avatar: "https://unavatar.io/x/SaidAitmbarek",
    role: "The founder of Microlaunch",
    rating: 5,
  },
  {
    quote:
      "Genuinely well put together — 154 components across 26 categories is no joke, and the tone throughout feels intentional, not templated",
    name: "Patrick Chen",
    platform: "twitter",
    href: "https://x.com/sublimeartsio",
    avatar: "https://unavatar.io/x/sublimeartsio",
    role: "The founder of runs.space",
    rating: 5,
  },
  {
    quote:
      "Oh I've come across this site while looking for components. Nice one",
    name: "Harsh Mehta",
    platform: "twitter",
    href: "https://x.com/harsh30121/status/2094411780579848284?a=WhwqLfkcTXzpl-ufx6g&s=20",
    avatar: "https://unavatar.io/x/harsh30121",
    role: "@harsh30121",
    rating: 5,
  },
  {
    quote: "Beauty so stunning I get goosebumps just by a glance at it",
    name: "Abhishek Rathore",
    platform: "twitter",
    href: "https://x.com/abhiishek_raw/status/2095525105740976263?a=Fwc0FyPWMivgJ2cgyec&s=20",
    avatar: "https://unavatar.io/x/abhiishek_raw",
    role: "@abhiishek_raw",
    rating: 5,
  },
  {
    quote: "it's so good 🔥",
    name: "Avi Dwivedi",
    platform: "twitter",
    href: "https://x.com/whoavidwivedi/status/2095847586284630018?a=GsiLe_5Ex3s6IKq059o&s=20",
    avatar: "https://unavatar.io/x/whoavidwivedi",
    role: "@whoavidwivedi",
    rating: 5,
  },
  {
    quote: "it is crazy bro 🔥",
    name: "Dinil",
    platform: "twitter",
    href: "https://x.com/codebydinil/status/2095549083666841838?a=rweSlBIP16kf1dYlW3o&s=20",
    avatar: "https://unavatar.io/x/codebydinil",
    role: "@codebydinil",
    rating: 5,
  },
  {
    quote: "that windows 95 modal component is actually insane",
    name: "Sadok",
    platform: "twitter",
    href: "https://x.com/yesadok/status/2096050348498805236?a=uDmwP9ILEnMgfatMFPM&s=20",
    avatar: "https://unavatar.io/x/yesadok",
    role: "@yesadok",
    rating: 5,
  },
  {
    quote: "Thank you so much, for droping this 🙏, Nice work",
    name: "Keith Katale",
    platform: "twitter",
    href: "https://x.com/Keithkatale/status/2096280929010381309?a=Abzd5no_wbErLgkqCz0&s=20",
    avatar: "https://unavatar.io/x/Keithkatale",
    role: "@Keithkatale",
    rating: 5,
  },
  {
    quote:
      "you cooked with this one, redesigning my portfolio and using most of the components from this ;)",
    name: "dhru",
    platform: "twitter",
    href: "https://x.com/bydhruvil/status/2096873715434987875?a=NpY6NKxNSikVVZCyX60&s=20",
    avatar: "https://unavatar.io/x/bydhruvil",
    role: "@bydhruvil",
    rating: 5,
  },
  {
    quote: "this is sooo good 🔥",
    name: "Jay 🦀",
    platform: "twitter",
    href: "https://x.com/radiumcoders/status/2096535865044660603?a=mcUIU_3RMYXPsWeJj1k&s=20",
    avatar: "https://unavatar.io/x/radiumcoders",
    role: "@radiumcoders",
    rating: 5,
  },
  {
    quote: "Loved it 🔥",
    name: "notifyShivam",
    platform: "twitter",
    href: "https://x.com/notifyShivam/status/2096673276370313241?a=Tiza15J-fXzGrJnIHPk&s=20",
    avatar: "https://unavatar.io/x/notifyShivam",
    role: "@notifyShivam",
    rating: 5,
  },
  {
    quote:
      "Crazy hai bhaaai 🫶🏻 using it as a reference to create DS components for my project.",
    name: "Sanket Urane",
    platform: "twitter",
    href: "https://x.com/iamsanketu7/status/2097170170183868655?a=AuGwtcMhutgEN_x74Tw&s=20",
    avatar: "https://unavatar.io/x/iamsanketu7",
    role: "@iamsanketu7",
    rating: 5,
  },
  {
    quote: "so good. loved the apple devices mockup",
    name: "Gustavo",
    platform: "twitter",
    href: "https://x.com/im_gusye/status/2097227423448437046?a=O8bQIo_09gAbkUi-mDo&s=20",
    avatar: "https://unavatar.io/x/im_gusye",
    role: "@im_gusye",
    rating: 5,
  },
  {
    quote: "Good stuff bro, i have used some components in my product",
    name: "Avilio",
    platform: "twitter",
    href: "https://x.com/Avilio21x/status/2097995417522937950?a=EH6abYmclfAUcuqZE-4&s=20",
    avatar: "https://unavatar.io/x/Avilio21x",
    role: "@Avilio21x",
    rating: 5,
  },
  {
    quote: "Nice job with it, super clean design",
    name: "Simon Tomkins",
    platform: "twitter",
    href: "https://x.com/simontomkins/status/2098066178421711316?a=t82VJj5ZPXFC0AvK7NM&s=20",
    avatar: "https://unavatar.io/x/simontomkins",
    role: "@simontomkins",
    rating: 5,
  },
  {
    quote: "Looks clean as heck!",
    name: "amaaan",
    platform: "twitter",
    href: "https://x.com/amaaan_designs/status/2098328059481116895?a=A2clE5cwVGE1pR9KezU&s=20",
    avatar: "https://unavatar.io/x/amaaan_designs",
    role: "@amaaan_designs",
    rating: 5,
  },
  {
    quote: "had to admit that I liked ur minimal clean designs.",
    name: "bhushan",
    platform: "twitter",
    href: "https://x.com/bhushan4work/status/2099393925509472267?a=RLk43qYG1J9auxw0dIY&s=20",
    avatar: "https://unavatar.io/x/bhushan4work",
    role: "@bhushan4work",
    rating: 5,
  },
];

export const PRODUCT_HUNT_TESTIMONIALS: TestimonialItem[] = HOME_REVIEWS.filter(
  (review) => review.platform === "product-hunt",
).map((review) => ({
  quote: review.quote,
  name: review.name,
  role: "Product Hunt",
  rating: 5,
  avatar: review.avatar,
}));

export const PRODUCT_HUNT_URL =
  "https://www.producthunt.com/products/opensource-ui";
