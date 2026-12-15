/**
 * Site copy — edit this file to update headline, bio, and project blurbs.
 * Lines marked EDIT are drafts for Jesse to review.
 */

export const site = {
  name: 'Jesse Huss',
  url: 'https://jessehuss.com',
  emailDisplay: null as string | null, // never put personal Gmail in HTML
  social: {
    github: 'https://github.com/jessehuss',
    linkedin: 'https://www.linkedin.com/in/jhuss',
  },
  /** Path under /public — swap the file to change the photo */
  photo: {
    src: '/images/avatar.jpg',
    alt: 'Portrait of Jesse Huss',
  },
  // EDIT: headline
  headline: 'I build useful software.',
  // EDIT: short supporting line under the headline
  tagline:
    'Personal products and a small consulting practice for businesses that want technology that fits how they actually work.',
  // EDIT: about blurb (used on home + about). Lethbridge is public on hussconsultinggroup.com.
  bio: `I'm Jesse — a builder based in Lethbridge, Alberta. I make tools people actually use, and through Huss Consulting Group I help local businesses get websites and software that match the way they work.`,
  // EDIT: about page extended paragraph
  aboutExtended: `Lately I have been shipping my own apps: Cake & Beer for my soccer club, Wager for my golf group, SundayStack for our Sunday poker game, Ours for household records, ScriptureShelf for Bible reading, and dataBASED for checking Christian teaching against Scripture. Through Huss Consulting Group I build the same kind of software for businesses. I care about clear products, honest scope, and software that stays maintainable after launch.`,
  // EDIT: one generic line about earlier work. No client or product names.
  background: `Before founding Huss Consulting Group, I spent about eight years doing contract software development on SaaS and agriculture products.`,
  nav: [
    { label: 'Work', href: '/work' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ],
} as const;

export type ProjectStatus = 'live' | 'in-progress' | 'private';

export type Project = {
  id: string;
  name: string;
  summary: string;
  description: string;
  /** Public page to link to. Leave null for private, invite-only apps so we never link to a sign-in wall. */
  href: string | null;
  /** Shown in the browser bar when there is no public link. */
  hostLabel?: string;
  status: ProjectStatus;
  statusLabel: string;
  logo: string;
  logoAlt: string;
  image: string;
  imageAlt: string;
  accent: string;
};

const PRIVATE_LABEL = 'Private app, invite-only';

export const projects: Project[] = [
  {
    id: 'hcg',
    name: 'Huss Consulting Group',
    // EDIT
    summary: 'Websites, applications, and custom software for businesses, founded in Lethbridge, Alberta.',
    // EDIT
    description:
      'Huss Consulting Group is my consulting practice: websites, applications, automation, and custom software built around how a business actually works. The HCG site has services and selected work.',
    href: 'https://hussconsultinggroup.com',
    status: 'live',
    statusLabel: 'Live',
    logo: '/images/logos/hcg-mark.svg',
    logoAlt: 'Huss Consulting Group mark',
    image: '/images/work/hcg.webp',
    imageAlt: 'Huss Consulting Group website homepage',
    accent: '#17150F',
  },
  {
    id: 'cake-and-beer',
    name: 'Cake & Beer',
    // EDIT
    summary: 'A team app for my soccer club: games and RSVPs, fill-in requests, a team feed and push notifications.',
    // EDIT
    description:
      'Cake & Beer is the team site and app for the soccer club I play with, about 40 to 50 players across Tuesday and Thursday leagues, tournaments and socials. It has a public team page, invite-only member sign-in with Google and a shareable join link, league schedules synced from TeamLinkt, RSVPs, fill-in requests when a team is short, a team feed, admin tools and push notifications. It installs to the home screen like an app.',
    href: 'https://cakeandbeer.ca',
    status: 'live',
    statusLabel: 'Live · in use by the team',
    logo: '/images/logos/cake-and-beer.png',
    logoAlt: 'Cake & Beer logo',
    image: '/images/work/cake-and-beer.webp',
    imageAlt: 'Cake & Beer public team page with the next game and upcoming schedule, using demo data',
    accent: '#2f3a3a',
  },
  {
    id: 'scriptureshelf',
    name: 'ScriptureShelf',
    // EDIT
    summary: 'A quiet Bible reading tracker: mark chapters and watch a shelf of all 66 books fill.',
    // EDIT
    description:
      'ScriptureShelf is a free reading tracker built around a visual bookshelf of the whole Bible. Mark chapters as you go, start new read-throughs without losing your history, keep reading notes, earn achievements, and encourage friends who read alongside you.',
    href: 'https://scriptureshelf.com',
    status: 'live',
    statusLabel: 'Live',
    logo: '/images/logos/scriptureshelf.svg',
    logoAlt: 'ScriptureShelf logo',
    image: '/images/work/scriptureshelf-shot.webp',
    imageAlt: 'ScriptureShelf bookshelf showing Bible books filling as chapters are marked read',
    accent: '#2f4b3a',
  },
  {
    id: 'databased',
    name: 'dataBASED',
    // EDIT
    summary: 'A reference site that tests Christian teachers and ministry leaders against historic biblical orthodoxy, with a sourced case file for every record.',
    // EDIT
    description:
      'dataBASED is a reference site that evaluates Christian pastors, teachers, evangelists and ministry leaders against historic biblical orthodoxy and the biblical qualifications for those who lead and teach. Every record has a Based Meter score from 0 to 100, a verdict (Based, Caution, Not Based or Heretical), a confidence level and a sourced case file. You can search the scoreboard by name or filter it by verdict. A small group of signed-in editors adds and updates records, and every change is kept in a public change log. The About page sets out the standard, the nine evaluation categories and the research rules. It installs to the home screen like an app.',
    href: 'https://thedatabased.com',
    status: 'live',
    statusLabel: 'Live',
    logo: '/images/logos/databased.png',
    logoAlt: 'dataBASED logo',
    image: '/images/work/databased-v2.webp',
    imageAlt: 'dataBASED scoreboard ranking leaders by Based Meter score and verdict, with an open case file showing a score, verdict and confidence level',
    accent: '#12110e',
  },
  {
    id: 'wager',
    name: 'Wager',
    // EDIT
    summary: 'A scorebook for friendly bets, started for my golf group: who bet what, who won, and who owes whom.',
    // EDIT
    description:
      'Wager keeps the record for a group of golfers who like a little something on the round: head-to-head bets, Nassaus, team and points games, round summaries, settle-up between each pair of players, season stats and titles, bet editing with a change history, and push notifications. It is open to anyone now, so you can sign up with a Google account and bring your own group. It never takes bets or moves money.',
    href: 'https://wager.jessehuss.com',
    status: 'live',
    statusLabel: 'Live',
    logo: '/images/logos/wager.svg',
    logoAlt: 'Wager logo',
    image: '/images/work/wager.webp',
    imageAlt: 'Wager home screen with season net, balances and recent bets, using demo data with made-up players',
    accent: '#0A0F1C',
  },
  {
    id: 'sundaystack',
    name: 'SundayStack',
    // EDIT
    summary: 'A scorebook for our weekly home poker game: buy-ins, rebuys, the side pot and lifetime stats.',
    // EDIT
    description:
      'SundayStack runs the night for a Sunday home game of 6 to 12 friends: buy-ins and rebuys, a per-player side pot, a pot-style settle-up, and each player\'s session history. Stats cover the month, the year and all time, with a leaderboard and a cumulative plus/minus chart, and past results can be imported in CAD or USD. It never moves money.',
    href: null,
    hostLabel: 'Private app',
    status: 'private',
    statusLabel: PRIVATE_LABEL,
    logo: '/images/logos/sundaystack.png',
    logoAlt: 'SundayStack logo',
    image: '/images/work/sundaystack.webp',
    imageAlt: 'SundayStack stats and a settled poker night on a phone, using demo data with made-up players',
    accent: '#1f6b4a',
  },
  {
    id: 'ours',
    name: 'Ours',
    // EDIT
    summary: 'A private, zero-knowledge household vault for the things your family would need to find.',
    // EDIT
    description:
      'Ours replaces a manual "in case something happens" document with a shared vault for a two-person household: accounts and logins; bills, banking and investments; insurance, mortgage and taxes. Everything is encrypted on the device before it is saved, so the server only stores ciphertext. Sign-in uses passkeys, with a printed recovery kit and partner-assisted recovery, and trusted contacts can ask for emergency read-only access after a waiting period that either owner can deny.',
    href: null,
    hostLabel: 'Private app',
    status: 'private',
    statusLabel: PRIVATE_LABEL,
    logo: '/images/logos/ours.svg',
    logoAlt: 'Ours logo',
    image: '/images/work/ours.webp',
    imageAlt: 'Ours vault home and people screens on a phone, using a fictional household',
    accent: '#E8604C',
  },
];
