import { resolveExamDomain, type LabMode } from "./exam-domains";
import { QUANT_MODULES_PART1 } from "./quant-modules-part1";
import { QUANT_MODULES_PART2 } from "./quant-modules-part2";
import { QUANT_MODULES_PART3 } from "./quant-modules-part3";

export type { LabMode };

export interface LearnSection {
  heading: string;
  paragraphs: string[];
  formulaLabel?: string;
  formulaText?: string;
}

export interface LearnQuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearnLesson {
  slug: string;
  order: number;
  track: string;
  level: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  labMode?: LabMode;
  isCertificationDesk?: boolean;
  certMetadata?: {
    courseId: number;
    certName: string;
    authority: string;
    region: string;
    track: string;
    level: number;
    difficultyLevel: number;
  };
  objectives: string[];
  sections: LearnSection[];
  underTheHood?: string;
  workedExample: {
    title: string;
    detail: string;
    href: string;
  };
  crossAssetCallout?: {
    title: string;
    detail: string;
    href: string;
  };
  quiz: LearnQuizQuestion[];
  prevSlug: string | null;
  prevTitle: string | null;
  nextSlug: string | null;
  nextTitle: string | null;
}

export const FLAGSHIP_QUANT_MODULES: LearnLesson[] = [
  ...QUANT_MODULES_PART1,
  ...QUANT_MODULES_PART2,
  ...QUANT_MODULES_PART3,
].sort((a, b) => a.order - b.order);

export function slugifyCourseName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildCourseLesson(
  course: { id: number; certId?: number; name: string; level: number },
  allCourses: Array<{ id: number; certId?: number; name: string; level: number }>,
  cert?: {
    id: number;
    name: string;
    authority: string;
    region: string;
    track: string;
    difficultyLevel: number;
  }
): LearnLesson {
  const idx = allCourses.findIndex((c) => c.id === course.id);
  const prev = idx > 0 ? allCourses[idx - 1] : null;
  const next = idx >= 0 && idx < allCourses.length - 1 ? allCourses[idx + 1] : null;
  const track = course.name.split("—")[0]?.trim() || "Securities & Valuation";
  const stageLabel = course.name.split("—").slice(1).join("—").trim() || `Level ${course.level}`;
  const domain = resolveExamDomain(course.name);
  const availableLevels = Object.keys(domain.levelFocus)
    .map(Number)
    .sort((a, b) => a - b);
  const resolvedLevelKey =
    domain.levelFocus[course.level]
      ? course.level
      : availableLevels[Math.min(course.level - 1, availableLevels.length - 1)] || 1;
  const levelSpec = domain.levelFocus[resolvedLevelKey];

  const qIdx = (course.level - 1) % domain.quizPool.length;
  const primaryQuiz = domain.quizPool[qIdx];
  const secondaryQuiz =
    domain.quizPool.length > 1 ? domain.quizPool[(qIdx + 1) % domain.quizPool.length] : null;
  const quiz = secondaryQuiz ? [primaryQuiz, secondaryQuiz] : [primaryQuiz];

  return {
    slug: String(course.id),
    order: course.id,
    track: cert ? `${cert.authority} · ${cert.track}` : domain.discipline,
    level: course.level,
    title: course.name,
    subtitle: `${domain.discipline} · ${stageLabel} — ${levelSpec.topic}.`,
    estimatedMinutes: 10 + course.level * 3,
    labMode: domain.labMode,
    isCertificationDesk: true,
    certMetadata: {
      courseId: course.id,
      certName: cert?.name || track,
      authority: cert?.authority || "Professional Credential",
      region: cert?.region || "Global",
      track: cert?.track || domain.discipline,
      level: course.level,
      difficultyLevel: cert?.difficultyLevel || course.level,
    },
    objectives: [
      `${track} (${stageLabel}): ${levelSpec.topic}.`,
      ...domain.coreConcepts.slice(0, 2),
    ],
    sections: [
      {
        heading: levelSpec.topic,
        paragraphs: [levelSpec.detail],
        formulaLabel: levelSpec.formulaLabel,
        formulaText: levelSpec.formulaText,
      },
    ],
    workedExample: domain.caseStudy,
    crossAssetCallout: domain.crossAssetCallout,
    quiz,
    prevSlug: prev ? String(prev.id) : null,
    prevTitle: prev ? prev.name : null,
    nextSlug: next ? String(next.id) : null,
    nextTitle: next ? next.name : null,
  };
}
