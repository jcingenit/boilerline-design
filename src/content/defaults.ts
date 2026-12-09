import { parseAbout, parseCTA, parseHero, parseValues } from "../utils/parseMarkdown";
import { aboutContent } from "./data/about";
import { ctaContent } from "./data/cta";
import { heroContent } from "./data/hero";
import { valuesContent } from "./data/values";
import { recordFromSource } from "./projectSource";
import type { Content, ProjectRecord } from "./types";

/** The project markdown files shipped with the site seed the editable project list. */
const projectFiles = import.meta.glob("./projects/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function seedProjects(): ProjectRecord[] {
  return Object.entries(projectFiles)
    .filter(([path]) => !/TEMPLATE|README/i.test(path))
    .map(([path, source]) => recordFromSource(source, path.split("/").pop()?.replace(/\.md$/, "")))
    .sort((a, b) => Number(b.meta.year ?? 0) - Number(a.meta.year ?? 0));
}

const hero = parseHero(heroContent);
const about = parseAbout(aboutContent);
const cta = parseCTA(ctaContent);

const NAHB_INFO =
  "https://www.nahb.org/why-nahb/types-of-membership/student-chapter-membership/student-competition";
const NAHB_GUIDELINES =
  "https://www.nahb.org/why-nahb/types-of-membership/student-chapter-membership/student-competition/nahb-student-competition-four-year-programs-custom";

export const defaultContent: Content = {
  site: {
    name: "Boiler Line Design",
    tagline: "Purdue University",
    footerBlurb: "Building innovative housing solutions for tomorrow's challenges.",
    legalLine: "A Purdue University student organization",
    email: "info@boilerbuild.org",
    teamEmail: "team@boilerbuild.org",
    phone: "(765) 494-4600",
    addressLines: ["Purdue University", "West Lafayette, IN 47907"],
    inquiryEmail: "info@boilerlinedesign.co",
    nahbInfoUrl: NAHB_INFO,
    nahbGuidelinesUrl: NAHB_GUIDELINES,
  },

  home: {
    eyebrow: "Purdue University · NAHB Student Competition",
    heroTitle: hero.title,
    heroDescription: hero.description,
    heroImage: "/images/projects/custom/slayter-ridge-boiler-line-design.jpg",
    featuredProjectId: "",
    values: parseValues(valuesContent),
  },

  about: {
    title: about.title,
    subtitle: about.subtitle,
    story: [
      "Founded at Purdue University, Boiler Line Design represents the culmination of innovative thinking and practical engineering excellence. Our team brings together students from diverse engineering disciplines, united by a common goal: to revolutionize affordable housing through sustainable design.",
      "Since our inception, we've competed in the prestigious NAHB Student Competition, earning recognition for our innovative approaches to modern housing challenges. Our projects blend cutting-edge technology with practical solutions that address real-world needs.",
      "We believe that exceptional housing should be accessible to everyone. Through modular design, sustainable materials, and smart technology integration, we're creating homes that are not just shelter, but platforms for improved quality of life.",
    ],
    image: "/images/projects/custom/slayter-ridge-3.png",
    caption: "Building tomorrow's homes with today's innovation.",
  },

  competition: {
    title: "NAHB Student Competition",
    intro: "Competing at the highest level of student housing design and innovation.",
    about: [
      "The National Association of Home Builders (NAHB) Student Competition challenges university teams to design and build innovative, affordable housing solutions that address real-world challenges.",
      "Teams from across the nation compete in categories including sustainability, affordability, innovation, and livability. The competition provides students with hands-on experience in all aspects of home construction and design.",
      "Boiler Line Design has consistently earned recognition in this prestigious competition, demonstrating Purdue's commitment to excellence in engineering and sustainable design.",
    ],
    image: "/images/projects/production/glenrock.jpg",
    caption: "Glenrock, our 2023–2024 competition entry.",
    criteria: [
      { title: "Sustainability", text: "Energy efficiency and environmental impact" },
      { title: "Affordability", text: "Cost-effective design and construction" },
      { title: "Innovation", text: "Creative solutions and technology integration" },
      { title: "Livability", text: "Comfort, functionality, and user experience" },
    ],
    timeline: [
      { title: "Fall Semester", text: "Team formation, concept development, and initial design phase" },
      { title: "Spring Semester", text: "Construction, refinement, and testing of the project" },
      { title: "Competition Week", text: "Final presentations, judging, and awards ceremony" },
    ],
    resources: [
      { label: "NAHB Competition Information", url: NAHB_INFO },
      { label: "Competition Guidelines", url: NAHB_GUIDELINES },
      { label: "Join Our Team", url: "/contact" },
    ],
  },

  cta: { title: cta.title, description: cta.description },

  faqs: [
    {
      q: "How can I learn more about a home design?",
      a: "Each home page includes floor plans, specifications, and a downloadable project packet. Send us a message with any questions and we'll point you to the right details.",
    },
    {
      q: "Can I visit your projects?",
      a: "We organize occasional tours and open houses. Contact us to schedule a visit or join our mailing list for announcements.",
    },
    {
      q: "How can I join the team?",
      a: "We recruit new members at the beginning of each semester. Fill out the contact form and we'll reach out with more information.",
    },
    {
      q: "Do you accept sponsors?",
      a: "Yes! We're always looking for industry partners and sponsors. Reach out to discuss sponsorship opportunities.",
    },
  ],

  projects: seedProjects(),
};
