import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import versionInfo from "../../public/version.json";
import { WhatsNew } from "../_home/whats-new";

const BASE = "https://styleseed-demo.vercel.app";
const ENGINE_SERIES = `v${versionInfo.version.split(".")[0]}`;
const DESCRIPTION =
  "How StyleSeed works toward repeatable expert design judgment: selected rules, project-owned decisions, task-specific compilation, implementation workflows, and evidence with explicit limits.";

export const metadata: Metadata = {
  title: "StyleSeed engine architecture — AI design grammar compiler",
  description: DESCRIPTION,
  keywords: [
    "AI design engine architecture",
    "design grammar compiler",
    "reference to design system",
    "vibe coding design method",
    "StyleSeed architecture",
    "AI interaction design pipeline",
    "semantic color palette system",
    "private AI design learning",
    "revision-safe design system updates",
  ],
  alternates: { canonical: `${BASE}/architecture` },
  openGraph: {
    type: "article",
    url: `${BASE}/architecture`,
    title: `StyleSeed ${ENGINE_SERIES} engine architecture`,
    description: DESCRIPTION,
    siteName: "StyleSeed",
    images: [
      {
        url: `${BASE}/og/styleseed-og.png`,
        width: 1200,
        height: 630,
        alt: `StyleSeed ${ENGINE_SERIES} creative direction, semantic palette, interaction, media, and context compiler architecture diagram`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `StyleSeed ${ENGINE_SERIES} engine architecture`,
    description: DESCRIPTION,
    images: [`${BASE}/og/styleseed-og.png`],
  },
};

const layers = [
  ["Core judgment", "Non-negotiable coherence, hierarchy, semantics, accessibility, and task fitness."],
  ["Output grammar", "Consumer service, operations, technical, editorial, commerce, institutional, marketing, or sequential story."],
  ["Surface adapter", "Web/mobile, carousel, slide deck, document/report, or single-frame renderer contract."],
  ["Brand recipe", `${versionInfo.recipes} reusable morphologies change containment, geometry, controls, collections, density, and motion without cloning a company.`],
  ["Palette recipe", `${versionInfo.palettes} semantic systems bind canvas, chrome, action, status, focus, and generated-media anchors with deterministic contrast checks.`],
  ["Reference compiler", "Turns screenshots, URLs, Figma exports, or an existing UI into a local grammar with evidence and confidence."],
  ["Studio director", "Produces native, signature, and experimental directions, records human selection, then compiles interaction scenes and image/video jobs."],
  ["Context compiler", "ss-resolve emits only the selected method, about 30KB, plus a manifest of selections, source hashes, and bundle hash."],
  ["Build method", "The agent implements real content from the selected artifact bundle; legacy projects use effective-rules.md. It does not reassemble the full handbook."],
  ["Evidence gates", "Code and pixel checks find structural and rendered drift; temporal evidence proves the interaction, and acceptance is recorded only when that step actually ran."],
  ["Local learning", "ss-learn preserves an explicitly requested, caller-attested correction as a privacy-minimized candidate; it cannot scan a project or promote itself."],
  ["Revision ledger", "engineRevision hashes the maintained method, skills, plugin boundary, and palette engine so same-version fixes remain detectable."],
];

export default function ArchitecturePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${BASE}/architecture#page`,
        url: `${BASE}/architecture`,
        headline: `StyleSeed ${ENGINE_SERIES} engine architecture`,
        description: DESCRIPTION,
        image: `${BASE}/styleseed-architecture.svg`,
        datePublished: "2026-07-18",
        dateModified: versionInfo.revisionReleased ?? versionInfo.released,
        author: { "@type": "Organization", name: "StyleSeed", url: BASE },
        isPartOf: { "@id": `${BASE}/#website` },
        about: [
          "AI design judgment",
          "output grammars",
          "surface adapters",
          "brand recipes",
          "semantic palettes",
          "interaction scenes",
          "generated media",
          "private local learning",
          "engine revision",
          "reference compiler",
          "context compiler",
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "StyleSeed", item: BASE },
          {
            "@type": "ListItem",
            position: 2,
            name: "Engine architecture",
            item: `${BASE}/architecture`,
          },
        ],
      },
    ],
  };

  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-6xl px-6 py-12">
        <Link href="/" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-neutral-600 hover:text-neutral-950 max-sm:min-h-11">
          <ArrowLeft size={14} /> Home
        </Link>
        <div className="mt-12 max-w-3xl">
          <div className="text-[11px] font-bold uppercase tracking-widest text-violet-600">Engine architecture · {ENGINE_SERIES}</div>
          <h1 className="mt-3 text-[clamp(38px,6vw,64px)] font-bold leading-[1.03] tracking-tight">
            Expert decisions.<br />Repeatable implementation.
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-neutral-600">
            StyleSeed aims to make expert design judgment repeatable by coding agents, not
            replace experts with a fixed look. Today it selects the grammar the artifact needs, or compiles one from
            the user&rsquo;s references. A separate brand recipe selects morphology rather than
            color. A palette recipe binds semantic color roles and generated-media anchors. Studio
            adds three directed concepts, a human decision, and executable interaction/media plans.
            Then <code>ss-resolve</code> hands the agent only the selected method and a source-hash
            manifest before the right renderer takes over. After a person accepts a correction,
            <code> ss-learn</code> can preserve a generalized local candidate without turning it into
            authority. The exact <code>engineRevision</code> makes later fixes detectable even when
            the semantic version has not changed. These mechanisms do not by themselves prove
            expert-level quality or universal compatibility with existing design systems.
          </p>
        </div>

        <section className="mt-16" aria-labelledby="studio-pipeline">
          <div className="text-[11px] font-bold uppercase tracking-widest text-violet-600">Studio pipeline</div>
          <h2 id="studio-pipeline" className="mt-3 text-[clamp(26px,4vw,38px)] font-bold tracking-tight">Direction, color, motion. One working scene.</h2>
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-neutral-600">
            Studio turns a brief into three structurally different directions, requires a human
            selection, then compiles interaction scenes, image and video jobs, and a working
            prototype before recording a showcase reel. The {versionInfo.palettes} semantic palette
            recipes supply contrast-checked roles; color does not replace the selected design grammar.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-[14px] font-semibold text-violet-700">
            <Link href="/studio" className="inline-flex min-h-11 items-center gap-2 hover:underline">Open Studio workbench <ArrowRight size={14} /></Link>
            <Link href="/palettes" className="inline-flex min-h-11 items-center gap-2 hover:underline">Browse {versionInfo.palettes} palettes <ArrowRight size={14} /></Link>
          </div>
          <a href="/styleseed-architecture.svg" target="_blank" rel="noopener" className="block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/styleseed-architecture.svg" alt="StyleSeed architecture: direction, grammar, palette, interaction and media plans feed the context compiler and evidence gates" className="mt-8 w-full rounded-3xl border border-neutral-200 bg-white" />
          </a>
        </section>

        <section className="mt-16 grid gap-4 md:grid-cols-2">
          {layers.map(([title, body], index) => (
            <article key={title} className="rounded-2xl bg-white p-6 ring-1 ring-neutral-200">
              <div className="text-[11px] font-bold uppercase tracking-widest text-violet-600">{String(index + 1).padStart(2, "0")}</div>
              <h2 className="mt-2 text-[20px] font-bold">{title}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-neutral-600">{body}</p>
            </article>
          ))}
        </section>

        <section className="mt-8 border border-neutral-200 bg-white p-8 md:p-10">
          <div className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">Grammar → morphology → palette → skin</div>
          <h2 className="mt-3 text-[clamp(26px,4vw,38px)] font-bold tracking-tight">
            Job, morphology, semantic color, and brand material stay separate.
          </h2>
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-neutral-600">
            The grammar owns attention and information order. The recipe owns geometry,
            containment, controls, and collection patterns. The palette owns role relationships
            and contrast. The skin implements project-specific colors and type tokens. This keeps
            a fashionable swatch from pretending to be a complete design system.
          </p>
          <Link href="/recipes" className="mt-6 inline-flex items-center gap-1.5 font-bold text-violet-700 hover:underline">
            Compare all {versionInfo.recipes} recipes <ArrowRight size={14} />
          </Link>
        </section>

        <section className="mt-16 rounded-3xl bg-neutral-950 p-8 text-white md:p-12">
          <div className="text-[11px] font-bold uppercase tracking-widest text-violet-300">Reference → grammar</div>
          <h2 className="mt-3 max-w-2xl text-[clamp(28px,4vw,42px)] font-bold tracking-tight">
            Give it references StyleSeed has never seen.
          </h2>
          <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-neutral-400">
            <code className="text-violet-300">/styleseed reference</code> observes and measures the
            visible system, resolves contradictions, records evidence and confidence, compiles
            tokens and anti-patterns, then proves transfer on a screen or artifact absent from
            the source set.
          </p>
          <a href="https://github.com/bitjaru/styleseed/blob/main/engine/ARCHITECTURE.md" className="mt-7 inline-flex items-center gap-1.5 rounded-xl bg-white px-5 py-3 text-[14px] font-bold text-neutral-950">
            Read the technical document <ArrowRight size={14} />
          </a>
        </section>

        <section className="mt-8 grid gap-4 lg:grid-cols-2">
          <article className="border border-neutral-200 bg-white p-8 md:p-10">
            <div className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">Accepted result → candidate</div>
            <h2 className="mt-3 text-[clamp(26px,4vw,36px)] font-bold tracking-tight">Learning stays local and reviewable.</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-neutral-600">
              <code>ss-learn</code> runs only on explicit request. It rejects project code,
              screenshots, prompts, identity, local paths, and brand secrets; records bounded
              applicability and counterexamples; and requires separate review and export attestations.
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-neutral-600">
              This optional extension is not included in the core install. A caller-attested accepted
              correction becomes a local candidate. Blocking known high-risk identity patterns is a
              guardrail, not an anonymization guarantee; review the exact package before exposure.
            </p>
            <Link href="/learn" className="mt-6 inline-flex items-center gap-1.5 font-bold text-emerald-800 hover:underline">
              Inspect the learning boundary <ArrowRight size={14} />
            </Link>
          </article>
          <article className="border border-neutral-200 bg-white p-8 md:p-10">
            <div className="text-[11px] font-bold uppercase tracking-widest text-violet-700">Version + revision</div>
            <h2 className="mt-3 text-[clamp(26px,4vw,36px)] font-bold tracking-tight">Updates replace the engine, not the project.</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-neutral-600">
              <code>ss-update</code> compares installed, project-recorded, and published revision
              hashes. Refresh happens through the original install channel, then the lock is
              re-resolved and checked. Project code, tokens, assets, and approved decisions stay owned by the project.
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-neutral-600">
              Every maintained engine payload carries an exact <code>engineRevision</code>, so a
              same-version rule or skill fix remains detectable. Use <code>$styleseed update</code>
              {' '}in Codex or <code>/styleseed update</code> in Claude Code.
            </p>
            <a href="https://github.com/bitjaru/styleseed/blob/main/engine/UPDATE.md" className="mt-6 inline-flex items-center gap-1.5 font-bold text-violet-700 hover:underline">
              Read the update contract <ArrowRight size={14} />
            </a>
          </article>
          <article className="border border-neutral-200 bg-white p-8 md:p-10 lg:col-span-2">
            <div className="text-[11px] font-bold uppercase tracking-widest text-violet-700">Codex package</div>
            <h2 className="mt-3 text-[clamp(26px,4vw,36px)] font-bold tracking-tight">Core installation and optional learning stay separate.</h2>
            <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-neutral-600">
              The repository includes a repository development Codex package boundary. The implemented
              default/core install contains neither ss-learn nor a learning MCP. Public installation
              remains <code>npx skills add bitjaru/styleseed</code> until a plugin-directory release
              is independently verified.
            </p>
            <Link href="/codex-ui-design" className="mt-6 inline-flex items-center gap-1.5 font-bold text-violet-700 hover:underline">Open the Codex guide <ArrowRight size={14} /></Link>
          </article>
        </section>
      </div>
      <WhatsNew />
    </main>
  );
}
