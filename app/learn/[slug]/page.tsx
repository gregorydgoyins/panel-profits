import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Database,
  GraduationCap,
  Layers,
  ListChecks,
} from "lucide-react";
import { getLearningCatalog } from "@/lib/panel-profits/queries";
import {
  buildCourseLesson,
  FLAGSHIP_QUANT_MODULES,
  slugifyCourseName,
  type LearnLesson,
} from "@/lib/learn/curriculum";
import {
  getCrossAssetDeskInstruments,
  getQuantModuleWarehouseExamples,
} from "@/lib/learn/live-data";
import { LessonInteractiveLab } from "@/components/learn/LessonInteractiveLab";

export const revalidate = 3600;

interface LearnLessonPageProps {
  params: Promise<{ slug: string }>;
}

async function resolveLesson(slug: string): Promise<LearnLesson | null> {
  const clean = decodeURIComponent(slug).trim().toLowerCase();
  const flagship = FLAGSHIP_QUANT_MODULES.find((m) => m.slug === clean);
  if (flagship) return flagship;

  const { classes, certifications } = await getLearningCatalog();
  const numericId = Number(clean);
  const matched =
    (Number.isInteger(numericId) && numericId > 0
      ? classes.find((c) => c.id === numericId)
      : undefined) ||
    classes.find((c) => slugifyCourseName(c.name) === clean);

  if (!matched) return null;
  const matchedCert = certifications.find((ct) => ct.id === matched.certId);
  return buildCourseLesson(matched, classes, matchedCert);
}

export async function generateMetadata({ params }: LearnLessonPageProps): Promise<Metadata> {
  const { slug } = await params;
  const lesson = await resolveLesson(slug);
  if (!lesson) {
    return {
      title: "Market Academy Lesson | Panel Profits",
    };
  }
  return {
    title: `${lesson.title} | Panel Profits Market Academy`,
    description: lesson.subtitle,
  };
}

export default async function LearnLessonPage({ params }: LearnLessonPageProps) {
  const { slug } = await params;
  const lesson = await resolveLesson(slug);
  if (!lesson) notFound();

  const [warehouseExamples, crossAssetInstruments] = await Promise.all([
    lesson.isCertificationDesk
      ? Promise.resolve([])
      : getQuantModuleWarehouseExamples(lesson.slug),
    lesson.isCertificationDesk
      ? getCrossAssetDeskInstruments(lesson.labMode || "CFA_TVM_NPV")
      : Promise.resolve([]),
  ]);

  const showSyllabus = !lesson.isCertificationDesk && lesson.sections.length > 1;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8 overflow-x-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <Link
          href="/learn"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-300 hover:text-cyan-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Market Academy
        </Link>
        <div className="flex items-center gap-2 text-[10px] font-mono">
          <span className="rounded border border-cyan-500/40 bg-cyan-950/40 px-2 py-0.5 text-cyan-300 uppercase">
            {lesson.track}
          </span>
          <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-300">
            LEVEL {lesson.level} · {lesson.estimatedMinutes} MIN
          </span>
        </div>
      </div>

      <header className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-emerald-400">
          <GraduationCap className="h-4 w-4" />
          <span>
            {lesson.isCertificationDesk
              ? "Cross-Asset Securities & Valuation Reference Desk"
              : "Panel Profits Quantitative Supply Masterclass"}
          </span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
          {lesson.title}
        </h1>
        <p className="text-sm leading-relaxed text-slate-300 max-w-3xl">{lesson.subtitle}</p>
      </header>

      <div className={showSyllabus ? "grid grid-cols-1 gap-8 lg:grid-cols-12" : "space-y-8 max-w-4xl"}>
        {/* Course Syllabus Sidebar (for multi-unit masterclasses) */}
        {showSyllabus && (
          <aside className="lg:col-span-4 space-y-4">
            <div className="lg:sticky lg:top-6 rounded-xl border border-slate-800 bg-[#0B0E15] p-5 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-300">
                <ListChecks className="h-4 w-4" />
                <span>Course Syllabus</span>
              </div>
              <nav aria-label="Course syllabus" className="space-y-1.5 text-xs">
                {lesson.sections.map((sec, idx) => (
                  <a
                    key={idx}
                    href={`#unit-${idx + 1}`}
                    className="block rounded-lg border border-slate-800/80 bg-[#080B12] px-3 py-2 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-200 transition-colors"
                  >
                    {sec.heading}
                  </a>
                ))}
                {warehouseExamples.length > 0 && (
                  <a
                    href="#warehouse-examples"
                    className="block rounded-lg border border-slate-800/80 bg-[#080B12] px-3 py-2 text-cyan-300 hover:border-cyan-500/50 transition-colors"
                  >
                    Live Warehouse Examples
                  </a>
                )}
                <a
                  href="#scenario-check"
                  className="block rounded-lg border border-slate-800/80 bg-[#080B12] px-3 py-2 text-amber-300 hover:border-amber-500/50 transition-colors"
                >
                  Interactive Lab &amp; Scenario Check
                </a>
              </nav>
            </div>
          </aside>
        )}

        {/* Main Class Content */}
        <div className={showSyllabus ? "lg:col-span-8 space-y-6" : "space-y-6"}>
          {/* Authentic Supabase Credential Record (for /learn/1..179) */}
          {lesson.certMetadata && (
            <section className="rounded-xl border border-cyan-500/30 bg-[#080C14] p-5 space-y-3">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-cyan-300">
                <Database className="h-3.5 w-3.5" />
                <span>Supabase Credential Record (certification_courses &amp; certifications_master)</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-mono tabular-nums">
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase">Course ID</span>
                  <strong className="text-slate-100">#{lesson.certMetadata.courseId}</strong>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase">Credential</span>
                  <strong className="text-cyan-300">{lesson.certMetadata.certName}</strong>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase">Authority</span>
                  <strong className="text-slate-100">{lesson.certMetadata.authority}</strong>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase">Region</span>
                  <strong className="text-slate-100">{lesson.certMetadata.region}</strong>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase">Track</span>
                  <strong className="text-emerald-300">{lesson.certMetadata.track}</strong>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase">Level / Tier</span>
                  <strong className="text-slate-100">
                    L{lesson.certMetadata.level} (Tier {lesson.certMetadata.difficultyLevel})
                  </strong>
                </div>
              </div>
            </section>
          )}

          {/* Learning Objectives */}
          <section className="rounded-xl border border-slate-800 bg-[#0B0E15] p-5 space-y-2.5">
            <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-semibold">
              What You Will Learn
            </h2>
            <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-300 leading-relaxed">
              {lesson.objectives.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </section>

          {/* Lesson Units */}
          <div className="space-y-6">
            {lesson.sections.map((sec, idx) => (
              <section
                key={idx}
                id={`unit-${idx + 1}`}
                className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-3"
              >
                <h2 className="text-lg font-bold text-white">{sec.heading}</h2>
                {sec.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="text-sm leading-relaxed text-slate-300">
                    {p}
                  </p>
                ))}
                {sec.formulaText && (
                  <div className="rounded-lg border border-emerald-500/30 bg-[#070A10] p-3.5 font-mono text-xs overflow-x-auto">
                    {sec.formulaLabel && (
                      <span className="block text-[10px] uppercase tracking-wider text-emerald-400 mb-1">
                        {sec.formulaLabel}
                      </span>
                    )}
                    <code className="text-emerald-200">{sec.formulaText}</code>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Optional Under the Hood Note */}
          {lesson.underTheHood && (
            <details className="rounded-xl border border-slate-800 bg-[#080B12] p-4 text-xs text-slate-400">
              <summary className="cursor-pointer font-mono uppercase tracking-wider text-slate-300 hover:text-emerald-300">
                Under the Hood (How Panel Profits Computes This)
              </summary>
              <p className="mt-2 leading-relaxed text-slate-400">{lesson.underTheHood}</p>
            </details>
          )}

          {/* Live Warehouse Examples for the 12 Quantitative Supply Modules */}
          {warehouseExamples.length > 0 && (
            <section
              id="warehouse-examples"
              className="scroll-mt-20 rounded-xl border border-emerald-500/30 bg-[#080C14] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-300">
                  <Database className="h-4 w-4" />
                  <span>Live Warehouse Examples (v5 Supply &amp; CGC Census)</span>
                </div>
                <Link
                  href="/screeners"
                  className="text-xs font-mono text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1"
                >
                  Open Supply Screeners <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="overflow-x-auto rounded-lg border border-slate-800">
                <table className="min-w-[620px] w-full text-left text-xs font-mono tabular-nums">
                  <thead className="bg-[#111622] text-[10px] uppercase text-slate-400">
                    <tr>
                      <th className="px-3 py-2">Issue</th>
                      <th className="px-3 py-2">Edition / Era</th>
                      <th className="px-3 py-2 text-right">CGC 9.8</th>
                      <th className="px-3 py-2 text-right">9.8 Pool</th>
                      <th className="px-3 py-2 text-right">Yield %</th>
                      <th className="px-3 py-2 text-right">9.8 Avg</th>
                      <th className="px-3 py-2 text-right">Signal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {warehouseExamples.map((ex) => (
                      <tr key={ex.issueId} className="hover:bg-slate-900/50">
                        <td className="px-3 py-2 font-sans font-semibold text-white">
                          <Link href={ex.href} className="hover:text-emerald-300 transition-colors">
                            {ex.series} #{ex.issueNumber} ({ex.publicationYear})
                          </Link>
                        </td>
                        <td className="px-3 py-2 text-slate-400">
                          {ex.editionScope} · {ex.eraName}
                        </td>
                        <td className="px-3 py-2 text-right text-cyan-300">
                          {ex.effectiveCgc98 != null ? ex.effectiveCgc98.toLocaleString("en-US") : "—"}
                        </td>
                        <td className="px-3 py-2 text-right text-slate-200">
                          {ex.theoretical98Pool != null ? ex.theoretical98Pool.toLocaleString("en-US") : "—"}
                        </td>
                        <td className="px-3 py-2 text-right text-slate-300">
                          {ex.yieldPct != null ? `${ex.yieldPct.toFixed(1)}%` : "—"}
                        </td>
                        <td className="px-3 py-2 text-right text-emerald-300">
                          {ex.avg98Price != null ? `$${ex.avg98Price.toLocaleString("en-US")}` : "—"}
                        </td>
                        <td className="px-3 py-2 text-right text-amber-300">
                          {ex.metricValue || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Live Matching Supabase Instruments for /learn/1..179 */}
          {crossAssetInstruments.length > 0 && (
            <section className="rounded-xl border border-cyan-500/30 bg-[#080C14] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-300">
                  <Layers className="h-4 w-4" />
                  <span>Live Matching Supabase Instruments</span>
                </div>
                <Link
                  href={lesson.workedExample.href}
                  className="text-xs font-mono text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1"
                >
                  Inspect Live Market <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {crossAssetInstruments.map((inst) => (
                  <Link
                    key={inst.id}
                    href={inst.href}
                    className="rounded-lg border border-slate-800 bg-[#0B0E15] p-3.5 hover:border-cyan-500/50 transition-colors space-y-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{inst.label}</p>
                      <p className="text-[10px] font-mono text-slate-500 truncate">{inst.sublabel}</p>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-800/80 pt-2 text-[11px] font-mono tabular-nums">
                      <span className="text-slate-400">
                        {inst.primaryMetricLabel}:{" "}
                        <strong className="text-emerald-300">{inst.primaryMetricValue}</strong>
                      </span>
                      <span className="text-slate-400">
                        {inst.secondaryMetricLabel}:{" "}
                        <strong className="text-cyan-300">{inst.secondaryMetricValue}</strong>
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Worked Example Callout */}
          <section className="rounded-xl border border-cyan-500/30 bg-cyan-950/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-cyan-300">
                <Layers className="h-3.5 w-3.5" />
                <span>Applied Case Study</span>
              </div>
              <h3 className="text-sm font-bold text-white">{lesson.workedExample.title}</h3>
              <p className="text-xs text-slate-300">{lesson.workedExample.detail}</p>
            </div>
            <Link
              href={lesson.workedExample.href}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/50 px-3.5 py-2 text-xs font-mono font-semibold text-cyan-200 hover:bg-cyan-900/60 transition-colors"
            >
              <BookOpen className="h-3.5 w-3.5" /> Inspect Live Data ↗
            </Link>
          </section>

          {/* Interactive Calculator & Scenario Check */}
          <div id="scenario-check" className="scroll-mt-20">
            <LessonInteractiveLab
              lessonSlug={lesson.slug}
              labMode={lesson.labMode}
              quiz={lesson.quiz}
            />
          </div>

          {/* Cross-Asset Application on Panel Profits (for Certification Courses) */}
          {lesson.crossAssetCallout && (
            <section className="rounded-xl border border-emerald-500/25 bg-emerald-950/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-semibold">
                  {lesson.crossAssetCallout.title}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {lesson.crossAssetCallout.detail}
                </p>
              </div>
              <Link
                href={lesson.crossAssetCallout.href}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-3.5 py-2 text-xs font-mono font-semibold text-emerald-200 hover:bg-emerald-900/50 transition-colors"
              >
                Open Exchange View ↗
              </Link>
            </section>
          )}

          {/* Live Tool Links */}
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-5 text-xs font-mono">
            <span className="text-slate-500 mr-1">Live Tools:</span>
            <Link href="/methodology" className="rounded border border-slate-800 bg-[#0B0E15] px-2.5 py-1 text-emerald-300 hover:border-emerald-500/50">
              Methodology
            </Link>
            <Link href="/screeners" className="rounded border border-slate-800 bg-[#0B0E15] px-2.5 py-1 text-cyan-300 hover:border-cyan-500/50">
              Supply Screeners
            </Link>
            <Link href="/bin-radar" className="rounded border border-slate-800 bg-[#0B0E15] px-2.5 py-1 text-amber-300 hover:border-amber-500/50">
              Bin Radar
            </Link>
            <Link href="/portfolio-audit" className="rounded border border-slate-800 bg-[#0B0E15] px-2.5 py-1 text-purple-300 hover:border-purple-500/50">
              Portfolio Audit
            </Link>
            <Link href="/equities" className="rounded border border-slate-800 bg-[#0B0E15] px-2.5 py-1 text-slate-200 hover:border-slate-600">
              Equities Floor
            </Link>
          </div>

          {/* Previous / Next Navigation */}
          <nav className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-slate-800 pt-6">
            {lesson.prevSlug ? (
              <Link
                href={`/learn/${lesson.prevSlug}`}
                className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0B0E15] px-4 py-3 text-xs hover:border-cyan-500/40 transition-colors"
              >
                <ArrowLeft className="h-4 w-4 text-cyan-400 shrink-0" />
                <div>
                  <span className="block text-[10px] font-mono uppercase text-slate-500">Previous</span>
                  <span className="font-semibold text-slate-200">{lesson.prevTitle}</span>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {lesson.nextSlug && (
              <Link
                href={`/learn/${lesson.nextSlug}`}
                className="flex items-center justify-end gap-2 rounded-lg border border-slate-800 bg-[#0B0E15] px-4 py-3 text-xs text-right hover:border-emerald-500/40 transition-colors"
              >
                <div>
                  <span className="block text-[10px] font-mono uppercase text-slate-500">Next Lesson</span>
                  <span className="font-semibold text-emerald-300">{lesson.nextTitle}</span>
                </div>
                <ArrowRight className="h-4 w-4 text-emerald-400 shrink-0" />
              </Link>
            )}
          </nav>
        </div>
      </div>
    </main>
  );
}
