/**
 * Everything an editor can change on the site lives in one Content object.
 * It is stored as JSON on the server and falls back to ./defaults.ts.
 */

export interface TitledText {
  title: string;
  text: string;
}

export interface ProjectRecord {
  /** Web address segment, e.g. "slayter-ridge" -> /projects/slayter-ridge */
  id: string;
  visible: boolean;
  /** Frontmatter fields: title, location, square_feet, status, year, project, ... */
  meta: Record<string, string>;
  /** Markdown body shown on the project page. */
  body: string;
}

export interface Content {
  site: {
    name: string;
    tagline: string;
    footerBlurb: string;
    legalLine: string;
    email: string;
    teamEmail: string;
    phone: string;
    addressLines: string[];
    inquiryEmail: string;
    nahbInfoUrl: string;
    nahbGuidelinesUrl: string;
  };
  home: {
    eyebrow: string;
    heroTitle: string;
    heroDescription: string;
    heroImage: string;
    featuredProjectId: string;
    values: Array<{ title: string; description: string }>;
  };
  about: {
    title: string;
    subtitle: string;
    story: string[];
    image: string;
    caption: string;
  };
  competition: {
    title: string;
    intro: string;
    about: string[];
    image: string;
    caption: string;
    criteria: TitledText[];
    timeline: TitledText[];
    resources: Array<{ label: string; url: string }>;
  };
  cta: {
    title: string;
    description: string;
  };
  faqs: Array<{ q: string; a: string }>;
  projects: ProjectRecord[];
}
