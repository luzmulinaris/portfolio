/**
 * Job proposals rendered at unlisted URLs: /<code>/.
 *
 * Content lives in privado/propuestas.json; `npm run propuestas:indice`
 * builds the internal index (privado/indice.html). The pages are noindex,
 * left out of the sitemap and never linked from the site or from each other.
 */

export interface ProposalStep {
  /** Project slug under /es/work/<slug>/ (optional for work without a page, e.g. FiAD). */
  project?: string;
  /** Small mono label: project · year · kind. */
  label: string;
  title: string;
  body: string;
  /** Public image path (e.g. /projects/x.png). Omit to show a typographic card. */
  image?: string;
  imageAlt?: string;
  images?: { src: string; alt: string }[];
  imageLayout?: 'stack';
  /** Typographic card used when there is no image. */
  card?: { big: string; chips: string[] };
}

export interface Proposal {
  /** Short alphanumeric slug: the page lives at /<code>/. */
  code: string;
  agency: string;
  role: string;
  /** Dark accent colour (cream text must stay readable on it). */
  accent: string;
  date: string;
  hero: { title: string[]; lede: string; images: string[] };
  seen: { kicker: string; text: string };
  who: { text: string[]; tools: string[] };
  fit: { title: string; intro: string; steps: ProposalStep[] };
  can: { title: string; items: string[] };
  statement: string;
  next: { title: string; body: string; projects: string[] };
  /** Only used by the internal index (never rendered on the page). */
  email: { subject: string; hook: string; channel: string };
}

const files = import.meta.glob<{ default: Proposal[] }>('../../privado/propuestas.json', {
  eager: true,
});

export const proposals: Proposal[] = Object.values(files).flatMap((m) => m.default);
