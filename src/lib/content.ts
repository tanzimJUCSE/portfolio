import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

/* --------------------------------------------------------------------------
   Types
   -------------------------------------------------------------------------- */

export type PublicationStatus = 'published' | 'accepted' | 'under-review' | 'in-preparation';
export type PublicationType = 'journal' | 'conference' | 'workshop' | 'other';

export interface SiteLink {
  label: string;
  url: string;
  icon: string;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

/** A labelled outbound link attached to a single entry, e.g. an award or a talk. */
export interface EntryLink {
  label: string;
  url: string;
}

export interface PageIntro {
  title: string;
  intro?: string;
}

export interface SiteData {
  name: string;
  initials: string;
  role: string;
  affiliation: string;
  department: string;
  lab: string;
  advisor: string;
  url: string;
  email: string;
  phone: string;
  showPhone: boolean;
  photo: string;
  cv: string;
  tagline: string;
  intro: string;
  /**
   * The numbers a visitor should leave with. `count` names a live count (papers, patents, awards…);
   * `value` is a number typed by hand when there is no live count. `text` holds one fact per line.
   */
  highlights: { label: string; count: string; value: string; text: string; link: string }[];
  availability: string;
  bio: string;
  interests: string[];
  skills: SkillGroup[];
  links: SiteLink[];
  seoDescription: string;
  keywords: string[];
  ogImage: string;
  footerNote: string;
  pages: Record<string, PageIntro>;
}

export interface Publication {
  /** Stable identifier taken from the file name, used for #anchors. */
  slug: string;
  title: string;
  short: string;
  authors: string;
  venue: string;
  venueShort: string;
  year: number | string;
  type: PublicationType;
  status: PublicationStatus;
  theme: string;
  link: string;
  preprint: string;
  impactFactor: string;
  coreRank: string;
  note: string;
  /** One line, for the home page. */
  brief: string;
  /** Two or three sentences, for the research and publications pages. */
  summary: string;
  figure: string;
  figureAlt: string;
  restricted: boolean;
  featured: boolean;
  /** Position among the featured papers on the home page; lower comes first, 0 means unset. */
  order: number;
}

export interface Patent {
  /** Anchor on the publications page, e.g. "patent-63827407". */
  slug: string;
  title: string;
  inventors: string;
  status: string;
  number: string;
  year: number | string;
  note: string;
  theme: string;
  link: string;
}

export interface Theme {
  key: string;
  title: string;
  summary: string;
  figure: string;
  figureAlt: string;
  caption: string;
  source: string;
  sourceLink: string;
  layout: 'wide' | 'side' | 'compact';
  note: string;
}

export interface Education {
  degree: string;
  institution: string;
  location: string;
  period: string;
  detail: string;
  bullets: string[];
}

export interface Experience {
  role: string;
  org: string;
  location: string;
  period: string;
  detail: string;
  bullets: string[];
}

export interface Service {
  role: string;
  org: string;
  detail: string;
  date: string;
}

export interface TalkAppearance {
  format: string;
  venue: string;
  location: string;
  date: string;
}

export interface TalkGroup {
  title: string;
  appearances: TalkAppearance[];
  links: EntryLink[];
}

export interface Award {
  title: string;
  org: string;
  year: number | string;
  bullets: string[];
  links: EntryLink[];
}

export interface Certification {
  title: string;
  issuer: string;
  link: string;
}

export interface Project {
  title: string;
  category: string;
  description: string;
  bullets: string[];
  tags: string[];
  link: string;
}

export interface NewsItem {
  date: string;
  text: string;
  link: string;
}

export interface Venue {
  name: string;
  note: string;
}

export interface GalleryImage {
  src: string;
  caption: string;
}

export interface Hobby {
  title: string;
  body: string;
  images: GalleryImage[];
}

/* --------------------------------------------------------------------------
   Raw YAML loading
   -------------------------------------------------------------------------- */

const rawFiles = import.meta.glob('/src/data/**/*.yml', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function read(path: string, raw: string): unknown {
  if (raw.trim() === '') return undefined;
  try {
    return yaml.load(raw);
  } catch (error) {
    throw new Error(
      `Could not read ${path}. It probably has an unclosed quote or bad indentation.\n${(error as Error).message}`
    );
  }
}

/** Reads a single data file, e.g. `site` -> src/data/site.yml */
function parse(name: string): unknown {
  const path = `/src/data/${name}.yml`;
  const raw = rawFiles[path];
  if (typeof raw !== 'string') return undefined;
  return read(path, raw);
}

/** Reads every file in a data folder, e.g. `publications` -> src/data/publications/*.yml */
function parseFolder(folder: string): { slug: string; data: unknown }[] {
  const prefix = `/src/data/${folder}/`;
  return Object.keys(rawFiles)
    .filter((path) => path.startsWith(prefix))
    .sort()
    .map((path) => ({
      slug: path.slice(prefix.length).replace(/\.ya?ml$/, ''),
      data: read(path, rawFiles[path]),
    }))
    .filter((entry) => entry.data !== undefined && entry.data !== null);
}

/* --------------------------------------------------------------------------
   Coercion helpers - every field gets a safe default so a half-filled CMS
   entry renders instead of crashing the build.
   -------------------------------------------------------------------------- */

const str = (value: unknown, fallback = ''): string => {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return fallback;
};

const bool = (value: unknown, fallback = false): boolean =>
  typeof value === 'boolean' ? value : typeof value === 'string' ? value.toLowerCase() === 'true' : fallback;

const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

const strList = (value: unknown): string[] =>
  list(value)
    .map((item) => str(item))
    .filter(Boolean);

const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

/** Accepts either a bare URL string or a `{ label, url }` pair; drops entries with no URL. */
const linkList = (value: unknown): EntryLink[] =>
  list(value)
    .map((entry) => {
      if (typeof entry === 'string') return { label: '', url: entry.trim() };
      const item = record(entry);
      return { label: str(item.label), url: str(item.url) };
    })
    .filter((link) => link.url !== '')
    .map((link) => ({ ...link, label: link.label || 'View' }));

/** A single YAML file holding a top-level list. */
function collection<T>(name: string, map: (row: Record<string, unknown>) => T): T[] {
  return list(parse(name)).map((row) => map(record(row)));
}

/* --------------------------------------------------------------------------
   Site settings
   -------------------------------------------------------------------------- */

function buildSite(): SiteData {
  const raw = record(parse('site'));
  const name = str(raw.name, 'Your Name');
  const pagesRaw = record(raw.pages);
  const pages: Record<string, PageIntro> = {};
  for (const [key, value] of Object.entries(pagesRaw)) {
    const page = record(value);
    pages[key] = { title: str(page.title, key), intro: str(page.intro) };
  }

  return {
    name,
    initials:
      str(raw.initials) ||
      name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join(''),
    role: str(raw.role),
    affiliation: str(raw.affiliation),
    department: str(raw.department),
    lab: str(raw.lab),
    advisor: str(raw.advisor),
    url: str(raw.url, 'https://example.com').replace(/\/+$/, ''),
    email: str(raw.email),
    phone: str(raw.phone),
    showPhone: bool(raw.showPhone),
    photo: str(raw.photo),
    cv: str(raw.cv),
    tagline: str(raw.tagline),
    intro: str(raw.intro),
    highlights: list(raw.highlights)
      .map((entry) => {
        const item = record(entry);
        return {
          label: str(item.label),
          count: str(item.count),
          value: str(item.value),
          text: str(item.text),
          link: str(item.link),
        };
      })
      .filter((item) => item.label || item.text),
    availability: str(raw.availability),
    bio: str(raw.bio),
    interests: strList(raw.interests),
    skills: list(raw.skills)
      .map((group) => {
        const item = record(group);
        return { label: str(item.label), items: strList(item.items) };
      })
      .filter((group) => group.label && group.items.length),
    links: list(raw.links)
      .map((link) => {
        const item = record(link);
        return { label: str(item.label), url: str(item.url), icon: str(item.icon, 'link') };
      })
      .filter((link) => link.url !== ''),
    seoDescription: str(raw.seoDescription),
    keywords: strList(raw.keywords),
    ogImage: str(raw.ogImage),
    footerNote: str(raw.footerNote),
    pages,
  };
}

export const site = buildSite();

export function page(key: string, fallbackTitle: string): PageIntro {
  return site.pages[key] ?? { title: fallbackTitle, intro: '' };
}

/**
 * Splits a `text` field into paragraphs.
 *
 * The same content reaches us in two shapes depending on how the YAML was
 * written. A literal block (`|`, what a human types) keeps its hard wrapping and
 * separates paragraphs with a blank line. A folded block (`>`, what Pages CMS
 * writes when you save the form) has already collapsed each paragraph onto one
 * line, so paragraphs arrive separated by a single newline and blank lines never
 * survive. Splitting on blank lines alone would render a CMS-saved bio as one
 * long block, so fall back to single newlines when there are no blank lines.
 */
export function paragraphs(value: string): string[] {
  const text = value.trim();
  if (!text) return [];
  const separator = /\n\s*\n/.test(text) ? /\n\s*\n/ : /\n/;
  return text
    .split(separator)
    .map((part) => part.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean);
}

/* --------------------------------------------------------------------------
   Collections
   -------------------------------------------------------------------------- */

const PUBLICATION_TYPES: PublicationType[] = ['journal', 'conference', 'workshop', 'other'];
const PUBLICATION_STATUSES: PublicationStatus[] = ['published', 'accepted', 'under-review', 'in-preparation'];
const LAYOUTS: Theme['layout'][] = ['wide', 'side', 'compact'];

export const themes: Theme[] = collection<Theme>('themes', (row) => {
  const layout = str(row.layout, 'wide') as Theme['layout'];
  return {
    key: str(row.key) || str(row.title).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    title: str(row.title, 'Untitled theme'),
    summary: str(row.summary),
    figure: str(row.figure),
    figureAlt: str(row.figureAlt),
    caption: str(row.caption),
    source: str(row.source),
    sourceLink: str(row.sourceLink),
    layout: LAYOUTS.includes(layout) ? layout : 'wide',
    note: str(row.note),
  };
});

const statusRank: Record<PublicationStatus, number> = {
  published: 0,
  accepted: 1,
  'under-review': 2,
  'in-preparation': 3,
};

export const publications: Publication[] = parseFolder('publications')
  .map(({ slug, data }) => {
    const row = record(data);
    const type = str(row.type, 'other').toLowerCase() as PublicationType;
    const status = str(row.status, 'published').toLowerCase() as PublicationStatus;
    return {
      slug,
      title: str(row.title, 'Untitled'),
      short: str(row.short),
      authors: str(row.authors),
      venue: str(row.venue),
      venueShort: str(row.venueShort),
      year: str(row.year),
      type: PUBLICATION_TYPES.includes(type) ? type : 'other',
      status: PUBLICATION_STATUSES.includes(status) ? status : 'published',
      theme: str(row.theme),
      link: str(row.link),
      preprint: str(row.preprint),
      impactFactor: str(row.impactFactor),
      coreRank: str(row.coreRank),
      note: str(row.note),
      brief: str(row.brief),
      summary: str(row.summary),
      figure: str(row.figure),
      figureAlt: str(row.figureAlt),
      restricted: bool(row.restricted),
      featured: bool(row.featured),
      order: Number(row.order) > 0 ? Number(row.order) : 0,
    };
  })
  // Only published or accepted work appears on the site. Entries under review or in
  // preparation stay in the CMS (and on the CV) and show up once their status changes.
  .filter((pub) => pub.status === 'published' || pub.status === 'accepted')
  .sort(
    (a, b) =>
      Number(b.year || 0) - Number(a.year || 0) ||
      Number(b.featured) - Number(a.featured) ||
      statusRank[a.status] - statusRank[b.status]
  );

export const patents: Patent[] = collection<Patent>('patents', (row) => ({
  slug: `patent-${str(row.number).replace(/\D/g, '') || str(row.title).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  title: str(row.title, 'Untitled'),
  inventors: str(row.inventors),
  status: str(row.status, 'Provisional patent submitted'),
  number: str(row.number),
  year: str(row.year),
  note: str(row.note),
  theme: str(row.theme),
  link: str(row.link),
}));

export const education: Education[] = collection<Education>('education', (row) => ({
  degree: str(row.degree),
  institution: str(row.institution),
  location: str(row.location),
  period: str(row.period),
  detail: str(row.detail),
  bullets: strList(row.bullets),
}));

export const experience: Experience[] = collection<Experience>('experience', (row) => ({
  role: str(row.role),
  org: str(row.org),
  location: str(row.location),
  period: str(row.period),
  detail: str(row.detail),
  bullets: strList(row.bullets),
}));

export const services: Service[] = collection<Service>('service', (row) => ({
  role: str(row.role),
  org: str(row.org),
  detail: str(row.detail),
  date: str(row.date),
}));

export const talks: TalkGroup[] = collection<TalkGroup>('talks', (row) => ({
  title: str(row.title),
  appearances: list(row.appearances).map((entry) => {
    const item = record(entry);
    return {
      format: str(item.format),
      venue: str(item.venue),
      location: str(item.location),
      date: str(item.date),
    };
  }),
  links: linkList(row.links),
}));

export const awards: Award[] = collection<Award>('awards', (row) => ({
  title: str(row.title),
  org: str(row.org),
  year: str(row.year),
  bullets: strList(row.bullets),
  links: linkList(row.links),
})).sort((a, b) => Number(b.year || 0) - Number(a.year || 0));

export const certifications: Certification[] = collection<Certification>('certifications', (row) => ({
  title: str(row.title),
  issuer: str(row.issuer),
  link: str(row.link),
}));

export const projects: Project[] = collection<Project>('projects', (row) => ({
  title: str(row.title),
  category: str(row.category),
  description: str(row.description),
  bullets: strList(row.bullets),
  tags: strList(row.tags),
  link: str(row.link),
}));

export const news: NewsItem[] = collection<NewsItem>('news', (row) => ({
  date: str(row.date),
  text: str(row.text),
  link: str(row.link),
}));

export const venues: Venue[] = collection<Venue>('venues', (row) => ({
  name: str(row.name),
  note: str(row.note),
}));

export const hobbies: Hobby[] = collection<Hobby>('hobbies', (row) => ({
  title: str(row.title),
  body: str(row.body),
  images: list(row.images)
    .map((entry) => {
      if (typeof entry === 'string') return { src: entry.trim(), caption: '' };
      const item = record(entry);
      return { src: str(item.src ?? item.image), caption: str(item.caption) };
    })
    .filter((image) => image.src !== ''),
}));

/* --------------------------------------------------------------------------
   Derived views
   -------------------------------------------------------------------------- */

/** Featured papers for the home page: explicit order first, then newest first. */
export const selectedWork = publications
  .filter((item) => item.featured)
  .sort((a, b) => (a.order || 999) - (b.order || 999));

/** True when the site owner is the first listed author. */
export const isFirstAuthor = (pub: Publication) =>
  pub.authors.trim().toLowerCase().startsWith(site.name.toLowerCase());

/** The standing of a paper's venue as a short label, e.g. "CORE A*" or "IF 8.7". */
export const metric = (pub: Publication) =>
  pub.coreRank ? `CORE ${pub.coreRank}` : pub.impactFactor ? `IF ${pub.impactFactor}` : '';

/** The venues of the featured papers, each once, with their standing. Shown in the home page ledger. */
export const featuredVenues = selectedWork
  .map((pub) => ({ name: pub.venueShort || pub.venue, metric: metric(pub) }))
  .filter((venue, index, all) => venue.name && all.findIndex((other) => other.name === venue.name) === index);

/* --------------------------------------------------------------------------
   The ledger: the numbers on the home page
   -------------------------------------------------------------------------- */

export type Tone = 'blue' | 'rose' | 'amber' | 'green';

export interface LedgerItem {
  value: string;
  label: string;
  lines: string[];
  link: string;
  tone: Tone;
  /** Show the featured venues under this entry. */
  venues: boolean;
}

const counts: Record<string, number> = {
  papers: publications.length,
  'first-author': publications.filter(isFirstAuthor).length,
  patents: patents.length,
  awards: awards.length,
  talks: talks.reduce((total, group) => total + group.appearances.length, 0),
};

const TONES: Record<string, Tone> = { papers: 'blue', 'first-author': 'blue', patents: 'rose', awards: 'amber', talks: 'green' };
const TONE_ORDER: Tone[] = ['blue', 'rose', 'amber', 'green'];

/** Replaces {papers}, {firstAuthor}, {patents}, {awards} and {talks} with live counts. */
const fillCounts = (text: string) =>
  text.replace(/\{(papers|firstAuthor|patents|awards|talks)\}/g, (_, key: string) =>
    String(counts[key === 'firstAuthor' ? 'first-author' : key] ?? '')
  );

export const ledger: LedgerItem[] = site.highlights.map((item, index) => ({
  value: item.count && counts[item.count] !== undefined ? String(counts[item.count]) : item.value,
  label: item.label,
  lines: item.text
    .split(/\n+/)
    .map((line) => fillCounts(line.trim()))
    .filter(Boolean),
  link: item.link,
  tone: TONES[item.count] ?? TONE_ORDER[index % TONE_ORDER.length],
  venues: item.count === 'papers',
}));

/* --------------------------------------------------------------------------
   Short text with emphasis, and dated updates
   -------------------------------------------------------------------------- */

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Venue names known from the publication list, plus the words that mark a venue. */
const venuePattern = new RegExp(
  [
    ...new Set(publications.map((pub) => pub.venueShort).filter((name) => name.length > 2)),
  ]
    .map(escapeRegex)
    .concat(['Transactions', 'Symposium', 'Conference', 'Journal', 'Workshop'])
    .join('|'),
  'i'
);

/** A bolded phrase that names a venue ("IEEE CARS 2026") is coloured as one; awards are not. */
const namesVenue = (phrase: string) => venuePattern.test(phrase) && !/fellow|competition|thesis|camp/i.test(phrase);

/**
 * Turns `**phrase**` into bold text and escapes everything else, so the few words
 * that matter can be marked in the CMS without allowing arbitrary HTML.
 * Bolded venue names get the venue colour automatically.
 */
export function inline(value: string): string {
  return value
    .split(/\*\*(.+?)\*\*/g)
    .map((part, index) =>
      index % 2 ? `<strong${namesVenue(part) ? ' class="v"' : ''}>${escapeHtml(part)}</strong>` : escapeHtml(part)
    )
    .join('');
}

/** The same text with the `**` markers removed, for feeds and descriptions. */
export const plain = (value: string) => value.replace(/\*\*(.+?)\*\*/g, '$1');

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

/** Reads a free-form date such as "October 2026", "Oct 2026" or "2026". */
export function readDate(value: string): { label: string; year: string; iso: string; date?: Date } {
  const year = value.match(/\b(19|20)\d{2}\b/)?.[0] ?? '';
  const word = value.toLowerCase().match(/[a-z]{3,}/)?.[0] ?? '';
  const month = word ? MONTHS.findIndex((name) => name.startsWith(word.slice(0, 3))) : -1;
  if (!year) return { label: value, year: '', iso: '' };
  if (month < 0) return { label: year, year, iso: year, date: new Date(Date.UTC(Number(year), 0, 1)) };
  const short = MONTHS[month].slice(0, 3);
  return {
    label: `${short[0].toUpperCase()}${short.slice(1)} ${year}`,
    year,
    iso: `${year}-${String(month + 1).padStart(2, '0')}`,
    date: new Date(Date.UTC(Number(year), month, 1)),
  };
}

export const themeOf = (key: string) => themes.find((theme) => theme.key === key);

/** Papers and patents belonging to a theme. Papers with an unknown theme fall into the last theme. */
export function themeWork(key: string) {
  const known = new Set(themes.map((theme) => theme.key));
  const fallback = themes[themes.length - 1]?.key;
  const owner = (value: string) => (known.has(value) ? value : fallback);
  return {
    papers: publications.filter((pub) => owner(pub.theme) === key),
    patents: patents.filter((patent) => patent.theme && owner(patent.theme) === key),
  };
}

/** Distinct years of papers and patents, oldest first - the columns of the research map. */
export const mapYears = [
  ...new Set([...publications, ...patents].map((item) => String(item.year)).filter(Boolean)),
].sort();

/** Splits an author string so the site owner's name can be emphasised. */
export function splitAuthors(authors: string, me = site.name): { text: string; isMe: boolean }[] {
  if (!authors) return [];
  if (!me) return [{ text: authors, isMe: false }];

  const parts: { text: string; isMe: boolean }[] = [];
  let cursor = 0;
  const needle = me.toLowerCase();
  const haystack = authors.toLowerCase();

  for (;;) {
    const index = haystack.indexOf(needle, cursor);
    if (index === -1) break;
    if (index > cursor) parts.push({ text: authors.slice(cursor, index), isMe: false });
    parts.push({ text: authors.slice(index, index + me.length), isMe: true });
    cursor = index + me.length;
  }

  if (cursor < authors.length) parts.push({ text: authors.slice(cursor), isMe: false });
  return parts.length ? parts : [{ text: authors, isMe: false }];
}

/** The paper title without a leading "NAME:" when that name is shown separately. */
export function subtitle(pub: Publication): string {
  if (!pub.short) return pub.title;
  const prefix = `${pub.short}:`;
  return pub.title.toLowerCase().startsWith(prefix.toLowerCase()) ? pub.title.slice(prefix.length).trim() : pub.title;
}

/** Names a link after where it goes, so readers know what they are opening. */
export function linkLabel(url: string): string {
  try {
    const { hostname, pathname } = new URL(url);
    if (pathname.toLowerCase().endsWith('.pdf')) return 'PDF';
    if (hostname.includes('ieeexplore')) return 'IEEE Xplore';
    if (hostname.includes('arxiv')) return 'arXiv';
    if (hostname.includes('springer')) return 'Springer';
    if (hostname.includes('acm.org')) return 'ACM DL';
    if (hostname.includes('doi.org')) return 'DOI';
    if (hostname.includes('github')) return 'GitHub';
  } catch {
    /* fall through */
  }
  return 'Paper';
}

export const STATUS_LABELS: Record<PublicationStatus, string> = {
  published: 'Published',
  accepted: 'Accepted',
  'under-review': 'Under review',
  'in-preparation': 'In preparation',
};

export const TYPE_LABELS: Record<PublicationType, string> = {
  journal: 'Journal',
  conference: 'Conference',
  workshop: 'Workshop',
  other: 'Other',
};

/* --------------------------------------------------------------------------
   Files in /public - sizes and image dimensions, read at build time
   -------------------------------------------------------------------------- */

const publicFile = (src: string) =>
  src.startsWith('/') && !src.startsWith('//') ? path.join(process.cwd(), 'public', decodeURI(src)) : '';

/** "240 KB" for a file in /public, or '' if it cannot be read. */
export function fileSize(src: string): string {
  try {
    const bytes = fs.statSync(publicFile(src)).size;
    return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
  } catch {
    return '';
  }
}

const THUMB_WIDTH = 640;

/**
 * Image attributes for a file in /public/media. When scripts/thumbs.mjs has made a
 * 640px copy, it is offered through `srcset` so small placements load the small file.
 * The naming rule here must match `thumbName` in that script.
 */
export function picture(src: string): { src: string; srcset?: string; width?: number; height?: number } {
  const size = imageSize(src);
  const base = { src, width: size?.width, height: size?.height };
  if (!src.startsWith('/media/') || !size) return base;
  const relative = src.slice('/media/'.length);
  const name = `${relative.replace(/\.[^.]+$/, '').replace(/[\\/]+/g, '--')}-${THUMB_WIDTH}.webp`;
  const thumb = `/media/_thumbs/${name}`;
  if (!fs.existsSync(publicFile(thumb))) return base;
  return { ...base, srcset: `${thumb} ${THUMB_WIDTH}w, ${src} ${size.width}w` };
}

/** Reads width and height from PNG, JPEG, GIF or WebP headers, so images reserve space and never shift layout. */
export function imageSize(src: string): { width: number; height: number } | undefined {
  try {
    const buf = fs.readFileSync(publicFile(src));
    if (buf.toString('ascii', 1, 4) === 'PNG') return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    if (buf.toString('ascii', 0, 3) === 'GIF') return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = buf.toString('ascii', 12, 16);
      if (chunk === 'VP8X') return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
      if (chunk === 'VP8L') {
        const bits = buf.readUInt32LE(21);
        return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
      }
      if (chunk === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    }
    if (buf[0] === 0xff && buf[1] === 0xd8) {
      let offset = 2;
      while (offset < buf.length) {
        if (buf[offset] !== 0xff) break;
        const marker = buf[offset + 1];
        const length = buf.readUInt16BE(offset + 2);
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
          return { width: buf.readUInt16BE(offset + 7), height: buf.readUInt16BE(offset + 5) };
        }
        offset += 2 + length;
      }
    }
  } catch {
    /* unreadable or remote - no dimensions */
  }
  return undefined;
}
