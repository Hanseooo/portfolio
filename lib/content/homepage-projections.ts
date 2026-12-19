// lib/content/homepage-projections.ts

/**
 * Named content projections for the seven homepage scenes.
 * These are DETERMINISTIC views of authoritative records.
 * They do NOT create new factual claims.
 */

import teamGroup from "@/app/assets/projects/plantrace/team-group.webp";
import type { StaticImageData } from "next/image";
import hansPortrait from "@/app/assets/myImages/hans.webp";
import hansPortraitDark from "@/app/assets/myImages/hans2.webp";
import { projects } from "@/lib/projects";
import { experience, type ExperienceRecord } from "@/lib/experience";
import { certificates } from "@/lib/certificates";
import { HACKATHON, BUILD_NIGHT_MOMENTS, CODE_FREEZE } from "@/lib/hackathon";
import { PLANTRACE_COMMITS } from "@/lib/plantrace-commits";
import { DESTINATIONS } from "@/lib/destinations";
import { EMAIL_ADDRESS, LINKEDIN_URL, GITHUB_URL } from "@/components/utils/externalLinks";
import type {
  ProofFigure,
  ProjectCardProjection,
  ExperienceCardProjection,
  CredentialProjection,
  ContactChannel,
} from "./types";

const FLAGSHIP_SLUGS = ["story-buddy", "clarift", "le-doux"] as const;

const leDouxProof: ProofFigure = {
  value: "75%",
  label: "faster order processing",
  attribution: "Client-reported, Le Doux",
  source: { source: "lib/experience.ts", recordId: "freelance" },
};

const projectEditorial: Record<string, { summary: string; tagline?: string; technicalEvidence?: string[] }> = {
  "story-buddy": {
    summary: "As the solo developer working with three researchers, I built StoryBuddy, a capstone that turns Grade 5–6 learners' stories into picture books. Its 14-node LangGraph pipeline connects story analysis, reference generation, consistency checks, and targeted scene regeneration using open-weight models.",
    tagline: "AI picture books for young storytellers",
    technicalEvidence: ["14-node LangGraph pipeline", "VLM consistency checks", "F1-scored evaluation"],
  },
  "clarift": {
    summary: "I built Clarift as an AI-powered study engine for Filipino students. It turns uploaded material into grounded summaries, quizzes, and targeted practice using a Next.js and FastAPI architecture with background jobs, Redis, and pgvector.",
    tagline: "An AI study engine for Filipino students",
    technicalEvidence: ["Next.js + FastAPI", "Redis job queue", "pgvector RAG"],
  },
  "le-doux": {
    summary: "I built Le Doux for an artisanal cookie business in Davao, replacing its Google Forms workflow with a structured ordering platform and admin system. As the sole full-stack developer, I handled ordering, GCash verification, menu management, CRM, and analytics. The client reported processing orders 75% faster.",
    tagline: "Ordering platform for a Davao cookie business",
    technicalEvidence: ["Next.js Server Actions", "Row-level security", "GCash OCR"],
  },
};

function requireProject(slug: string) {
  const project = projects.find((record) => record.slug === slug);
  if (!project) {
    throw new Error(`Homepage projection requires project slug: ${slug}`);
  }
  return project;
}

function requireCertificate(slug: string) {
  const certificate = certificates.find((record) => record.slug === slug);
  if (!certificate) {
    throw new Error(`Homepage projection requires certificate slug: ${slug}`);
  }
  return certificate;
}

function requireExperience(id: ExperienceRecord["id"]) {
  const record = experience.find((record) => record.id === id);
  if (!record) {
    throw new Error(`Homepage projection requires experience id: ${id}`);
  }
  return record;
}

function projectCard(slug: string): ProjectCardProjection {
  const project = requireProject(slug);
  const editorial = projectEditorial[slug];
  if (!editorial) {
    throw new Error(`Homepage projection requires editorial summary: ${slug}`);
  }
  return {
    slug: project.slug,
    title: project.title,
    year: project.year,
    role: project.role,
    kind: project.kind,
    editorialSummary: editorial.summary,
    tagline: editorial.tagline,
    heroImage: project.heroImage,
    detailRoute: `/projects/${project.slug}`,
    source: { source: "lib/projects.ts", recordId: project.slug },
    technicalEvidence: editorial.technicalEvidence,
    liveUrl: project.live,
    githubUrl: project.github,
  };
}

// ─── Scene 01: Identity & Immediate Proof ───────────────────────────

/** Matches the resume. Feeds the hero role line, site title, OG/Twitter titles, and JSON-LD jobTitle. */
export const SITE_HEADLINE = "AI Engineer · Full-Stack Developer";

/** Year Hans started building; shown in the hero proof strip and on the About portrait. */
export const BUILDING_SINCE = 2023;

export const AVAILABILITY = "Open to work · Full-time & freelance · Davao, PH · Remote-friendly";

export const SITE_DESCRIPTION =
  "Hans Amoguis builds applied AI products end to end, from LangGraph pipelines and RAG to the Next.js and FastAPI apps around them.";

/** The hackathon win; links to chapter 05, where the build night is drawn. */
function hackathonProof(): ProofFigure {
  // Event name before ": Hackathon Edition", the card's room allows no more.
  const event = HACKATHON.event.split(":")[0];
  return {
    value: HACKATHON.result,
    label: event,
    attribution: "Hackathon · Nov 2026",
    source: { source: "lib/hackathon.ts", recordId: "HACKATHON" },
    link: {
      destination: "scene-hackathon",
      accessibleName: `${HACKATHON.result}, ${event} hackathon. ${DESTINATIONS["scene-hackathon"].accessibleName}`,
    },
  };
}

export interface HomepageIdentityProjection {
  name: "Hans Amoguis";
  roleStatement: string;
  introduction: string;
  immediateProof: ProofFigure[];
  portrait: StaticImageData;
}

export function getHomepageIdentity(): HomepageIdentityProjection {
  return {
    name: "Hans Amoguis",
    roleStatement: SITE_HEADLINE,
    introduction:
      "IT student at Holy Cross of Davao College, graduating 2027. I build maintainable full-stack and AI products with clear architecture, clean implementation, and practical user experience.",
    immediateProof: [
      leDouxProof,
      hackathonProof(),
      {
        value: String(BUILDING_SINCE),
        label: "from coursework to client work",
        attribution: "Building since",
        source: { source: "lib/content/homepage-projections.ts", recordId: "BUILDING_SINCE" },
      },
    ],
    portrait: hansPortrait,
  };
}

// ─── Scene 02: Flagship Work ────────────────────────────────────────

export interface HomepageFlagshipProjection {
  flagships: ProjectCardProjection[];
  catalogueRoute: "/projects";
}

export function getHomepageFlagships(): HomepageFlagshipProjection {
  return { flagships: FLAGSHIP_SLUGS.map(projectCard), catalogueRoute: "/projects" };
}

export function getHomepageCapabilities() {
  return [
    {
      name: "AI products & RAG",
      description: "Grounded answers and AI product pipelines.",
      projectSlugs: ["clarift", "story-buddy"],
    },
    {
      name: "Workflow automation",
      description: "Recruitment automation and Slide Deck Generator.",
      projectSlugs: [],
      experienceLink: { label: "Eskwelabs", href: "/experience" },
    },
    {
      name: "Full-stack web apps",
      description: "Complete web apps, from interface to database.",
      projectSlugs: ["simply-note", "hcdc-lfms"],
    },
    {
      name: "Business & ops systems",
      description: "Ordering, admin, and CRM-style records.",
      projectSlugs: ["le-doux", "the-podium"],
    },
  ].map(({ name, description, projectSlugs, experienceLink }) => ({
    name,
    description,
    proof: [
      ...projectSlugs.map((slug) => {
        const project = requireProject(slug);
        return { label: project.title, href: `/projects/${project.slug}` };
      }),
      ...(experienceLink ? [experienceLink] : []),
    ],
  }));
}

export type HomepageCapability = ReturnType<typeof getHomepageCapabilities>[number];

export interface HomepageExperienceProjection {
  records: ExperienceCardProjection[];
  /** Eskwelabs credential attached as corroboration */
  attachedCredential: CredentialProjection;
}

export function getHomepageExperience(): HomepageExperienceProjection {
  const eskwelabs = requireExperience("eskwelabs");
  const durianpy = requireExperience("durianpy");
  const freelance = requireExperience("freelance");
  const eskwelabsCert = requireCertificate(
    "eskwelabs-ai-solution-development-track"
  );

  return {
    records: [
      {
        role: eskwelabs.role,
        company: eskwelabs.company,
        period: eskwelabs.period,
        editorialSummary:
          "At Eskwelabs, I built a recruitment automation prototype, its React frontend, and LangChain workflows for job descriptions and social posts. I coordinated fellow interns through GitHub issues, then took over the Slide Deck Generator from v1 and built v1.1 with a fellow intern; it runs for instructors.",
        source: { source: "lib/experience.ts", recordId: "eskwelabs" },
      },
      {
        role: durianpy.role,
        company: durianpy.company,
        period: durianpy.period,
        editorialSummary:
          "On DurianPy's engineering committee, I contributed the PyCon Davao 2026 hero and travel guide, updated TechTix registration, and built a FastAPI endpoint for badge-artwork uploads. These contributions were merged.",
        evidenceLink: { label: "5 merged PRs", href: "/experience#durianpy" },
        source: { source: "lib/experience.ts", recordId: "durianpy" },
      },
      {
        role: freelance.role,
        company: freelance.company,
        period: freelance.period,
        editorialSummary:
          "As the sole developer for Le Doux, I replaced a Google Forms ordering workflow with a production platform covering customer orders, GCash verification, menu management, CRM, and analytics.",
        proof: leDouxProof,
        source: { source: "lib/experience.ts", recordId: "freelance" },
      },
    ],
    attachedCredential: {
      title: eskwelabsCert.title,
      slug: eskwelabsCert.slug,
      issuer: eskwelabsCert.issuer,
      date: eskwelabsCert.date,
      editorialSummary:
        "Completed the Eskwelabs AI Solution Development Track while building AI-powered recruitment and operations workflows.",
      image: eskwelabsCert.image,
      credentialUrl: eskwelabsCert.credentialUrl,
      source: { source: "lib/certificates.ts", recordId: eskwelabsCert.slug },
    },
  };
}

// ─── Scene 05: Hackathon ────────────────────────────────────────────

export interface BuildNightMoment {
  at: string;
  /** HH:MM sliced from the +08:00 ISO string, so server and client render the same label. */
  time: string;
  label: string;
  freeze?: true;
}

export interface HomepageHackathonProjection {
  heading: string;
  intro: string;
  start: string;
  end: string;
  /** Every commit time, oldest first. */
  /** One per commit, oldest first; `lines` as in PLANTRACE_COMMITS. */
  ticks: { at: string; lines: number }[];
  maxLines: number;
  commitCount: number;
  moments: BuildNightMoment[];
  result: {
    photo: { image: StaticImageData; alt: string };
    value: string;
    event: string;
    dates: string;
    organizedBy: string;
    teamName: string;
    field: string;
    members: readonly { name: string; role: string }[];
    projectHref: string;
    projectLinkLabel: string;
  };
}

function requireCommit(sha: string) {
  const commit = PLANTRACE_COMMITS.find((record) => record.sha === sha);
  if (!commit) {
    throw new Error(`Homepage projection requires PlanTrace commit: ${sha}`);
  }
  return commit;
}

export function getHomepageHackathon(): HomepageHackathonProjection {
  const ticks = PLANTRACE_COMMITS.map(({ at, lines }) => ({ at, lines }));
  const start = ticks[0].at;
  const end = ticks[ticks.length - 1].at;
  return {
    heading: "One night. One build.",
    intro: `PlanTrace, ${HACKATHON.descriptor}, built by me as sole developer for team ${HACKATHON.teamName}, from the first spec at ${start.slice(11, 16)} to the last merge at ${end.slice(11, 16)}. Every tick is one of its ${ticks.length} commits, drawn as tall as the lines it changed.`,
    start,
    end,
    ticks,
    maxLines: Math.max(...ticks.map((tick) => tick.lines)),
    commitCount: ticks.length,
    moments: [
      ...BUILD_NIGHT_MOMENTS.map(({ sha, label }) => {
        const { at } = requireCommit(sha);
        return { at, time: at.slice(11, 16), label };
      }),
      { at: CODE_FREEZE.at, time: CODE_FREEZE.at.slice(11, 16), label: CODE_FREEZE.label, freeze: true as const },
    ],
    result: {
      photo: { image: teamGroup, alt: "Four people standing together, one holding the Overall Champion certificate" },
      value: HACKATHON.result,
      event: HACKATHON.event,
      dates: HACKATHON.dates,
      organizedBy: `Organized by DICE, opening ${HACKATHON.occasion}`,
      field: HACKATHON.field,
      teamName: HACKATHON.teamName,
      members: HACKATHON.members,
      projectHref: `/projects/${HACKATHON.projectSlug}`,
      projectLinkLabel: "See PlanTrace",
    },
  };
}

export interface HomepagePersonalProjection {
  portrait: StaticImageData;
  /** Shown in place of `portrait` under the dark theme. */
  portraitDark: StaticImageData;
  aboutPrimary: string;
  aboutSecondary: string;
  /** Personal identifier only — not a replacement for professional name */
  personalHandle: "Hanseo";
}

export function getHomepagePersonal(): HomepagePersonalProjection {
  return {
    portrait: hansPortrait,
    portraitDark: hansPortraitDark,
    aboutPrimary:
      "I design architecture from product requirements before implementation so delivery stays clear and maintainable. I use specs and ADRs to keep decisions explicit and reduce rework.",
    aboutSecondary:
      "Outside, I enjoy going to coffee shops, playing billiards, attending tech events, volunteering for tech communities, and hanging out with friends.",
    personalHandle: "Hanseo",
  };
}

// ─── Scene 06: Contact ───────────────────────────────────────────────

export interface HomepageContactProjection {
  closeStatement: "Let's connect.";
  availability: string;
  channels: ContactChannel[];
}

export function getHomepageContact(): HomepageContactProjection {
  return {
    closeStatement: "Let's connect.",
    availability: AVAILABILITY,
    channels: [
      { type: "email", label: "Email", href: `mailto:${EMAIL_ADDRESS}` },
      { type: "linkedin", label: "LinkedIn", href: LINKEDIN_URL },
      { type: "github", label: "GitHub", href: GITHUB_URL },
    ],
  };
}

// ─── Aggregate ───────────────────────────────────────────────────────

export function getHomepageProjections() {
  return {
    identity: getHomepageIdentity(),
    flagships: getHomepageFlagships(),
    experience: getHomepageExperience(),
    personal: getHomepagePersonal(),
    contact: getHomepageContact(),
  };
}

export type HomepageProjections = ReturnType<typeof getHomepageProjections>;
