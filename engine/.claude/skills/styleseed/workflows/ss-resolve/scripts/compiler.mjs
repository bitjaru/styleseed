import { spacingSection } from "./spacing-contract.mjs";
import { importTokenCanonOrThrow, tokenCanonSection } from "./token-canon.mjs";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { sha256, safeProjectPath } from "./runtime-contract.mjs";
import { renderRulesSection } from "./rules-in-scope.mjs";
import { CONTRACT_FILES, checkGeneratedContract } from "./reference-contract.mjs";
import { SYSTEM_CSS_PATH, lookCssError, renderSystemCss, systemCssSection } from "./system-css.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const skillDir = resolve(scriptDir, "..");
const paletteGeneratorPath = [
  resolve(scriptDir, "palette-generator.mjs"),
  resolve(scriptDir, "../../../../color/generator.mjs"),
  resolve(scriptDir, "../../../engine/color/generator.mjs"),
].find((path) => existsSync(path));
if (!paletteGeneratorPath) throw new Error("StyleSeed palette generator is missing from the installed distribution");
const { generatePalette } = await import(pathToFileURL(paletteGeneratorPath).href);
const defaultCatalog = JSON.parse(readFileSync(resolve(skillDir, "references/catalog.json"), "utf8"));

const AUTO_RECIPE_BY_GRAMMAR = {
  "consumer-service": "calm-consumer",
  "operations-console": "enterprise-workbench",
  "technical-instrument": "developer-platform",
  "editorial-reading": "editorial-authority",
  "commerce-conversion": "commerce-operator",
  "institutional-service": "public-service",
  "expressive-marketing": "expressive-brand",
  "sequential-story": "creative-professional",
};

const AUTO_PALETTE_BY_RECIPE = {
  "calm-consumer": "quiet-mineral",
  "native-mobile": "quiet-mineral",
  "enterprise-workbench": "cobalt-instrument",
  "developer-platform": "cobalt-instrument",
  "commerce-operator": "warm-clay-commerce",
  "public-service": "civic-blue",
  "creative-professional": "deep-lime-studio",
  "editorial-authority": "editorial-ink",
  "expressive-brand": "signal-coral",
};

const PALETTE_DEFAULTS_BY_RECIPE = {
  "calm-consumer": { character: "calm", temperature: "neutral" },
  "native-mobile": { character: "balanced", temperature: "neutral" },
  "enterprise-workbench": { character: "balanced", temperature: "cool" },
  "developer-platform": { character: "deep", temperature: "cool" },
  "commerce-operator": { character: "balanced", temperature: "warm" },
  "public-service": { character: "calm", temperature: "neutral" },
  "creative-professional": { character: "vivid", temperature: "neutral" },
  "editorial-authority": { character: "deep", temperature: "warm" },
  "expressive-brand": { character: "vivid", temperature: "warm" },
};

// The sizes of the resolved brand recipe, for the stylesheet and the bundle section of a product-ui project without a
// registry. Read there only: no other compile needs them.
const ENGINE_DEFAULTS = "ss-resolve/references/engine-defaults.json";
function readLook(recipe) {
  const reinstall = "reinstall the skill";
  let recipes;
  try { ({ recipes } = JSON.parse(readFileSync(resolve(skillDir, "references/engine-defaults.json"), "utf8"))); } catch (error) { throw new Error(`${ENGINE_DEFAULTS}: cannot be read (${error.message}); ${reinstall}`); }
  if (!recipes || !Object.hasOwn(recipes, recipe)) throw new Error(`${ENGINE_DEFAULTS}: holds no sizes for the look ${recipe}; ${reinstall}`);
  const css = recipes[recipe]?.css;
  const error = lookCssError(css);
  if (error) throw new Error(`${ENGINE_DEFAULTS}: recipes.${recipe}.css: ${error}; ${reinstall}`);
  return { recipe, css };
}

function digest(value) {
  return createHash("sha256").update(value).digest("hex");
}

function stableStringify(value) {
  return JSON.stringify(value, null, 2);
}

function sourceEntry(id, path, content) {
  return { id, path, sha256: sha256(content), bytes: Buffer.byteLength(content) };
}

function outputEntry(kind, path, content) {
  return { kind, path, sha256: sha256(content), bytes: Buffer.byteLength(content) };
}

function requireCatalogContent(catalog, group, id, label) {
  if (id === null || id === "none") return "";
  const value = catalog[group]?.[id];
  if (!value) throw new Error(`Unknown ${label} "${id}". Supported: ${Object.keys(catalog[group] ?? {}).join(", ")}`);
  return value;
}

function buildLegacyLockSection(legacyLock) {
  const lines = [];
  const mapping = [
    ["domain", "App domain"],
    ["adapter", "Surface adapter"],
    ["page", "Page type"],
    ["grammar", "Output grammar"],
    ["fallback", "Grammar fallback"],
    ["recipeSelection", "Brand recipe"],
    ["paletteSelection", "Palette recipe"],
    ["keyColor", "Key color"],
    ["keyColorDrawn", "Key color drawn"],
    ["paletteCharacter", "Palette character"],
    ["paletteMode", "Palette mode"],
    ["paletteHarmony", "Palette harmony"],
    ["surfaceTemperature", "Surface temperature"],
    ["profile", "Aesthetic profile"],
    ["fontFamilies", "Font"],
  ];
  for (const [key, label] of mapping) {
    const value = legacyLock?.normalized?.[key];
    if (value === null || value === undefined || value === "") continue;
    lines.push(`- ${label}: ${Array.isArray(value) ? value.join(", ") : value}`);
  }
  if (!lines.length) return "";
  return `## Project design lock\n\n${lines.join("\n")}`;
}

// An imported token canon replaces palette generation. The file is read from the project root, hashed
// into the manifest inputs and method hash, and every role must map onto an imported colour.
const MAX_TOKEN_FILE_BYTES = 16 * 1024 * 1024;
function resolveTokenCanon({ projectRoot, normalizedProject, catalog }) {
  const tokens = normalizedProject.tokens;
  if (!tokens) return null;
  const target = safeProjectPath(projectRoot, tokens.source);
  if (!existsSync(target)) throw new Error(`Token canon file is missing: ${tokens.source}`);
  const content = readFileSync(target, "utf8");
  if (Buffer.byteLength(content) > MAX_TOKEN_FILE_BYTES) throw new Error(`Token canon file exceeds ${MAX_TOKEN_FILE_BYTES} bytes: ${tokens.source}`);
  let document;
  try { document = JSON.parse(content); } catch (error) { throw new Error(`Token canon file is not valid JSON: ${tokens.source} (${error.message})`); }
  const result = importTokenCanonOrThrow({
    document,
    format: tokens.format,
    mode: normalizedProject.brand.paletteMode,
    modes: tokens.modes ?? null,
    roles: tokens.roles ?? {},
    source: tokens.source,
    sha256: sha256(content),
    version: catalog.engineVersion,
  });
  return { path: tokens.source, content, result };
}

function resolveRecipeAndPalette(selection, projectBrand, catalog, { skipGeneration = false } = {}) {
  const recipeGrammar = selection.grammar.startsWith("reference:") ? selection.fallback : selection.grammar;
  const recipe = selection.recipeSelection === "auto"
    ? AUTO_RECIPE_BY_GRAMMAR[recipeGrammar]
    : selection.recipeSelection;
  if (!recipe) throw new Error(`No automatic brand recipe for grammar "${recipeGrammar}". Pass an explicit recipe.`);
  if (!catalog.recipes?.[recipe]) throw new Error(`Unknown brand recipe "${recipe}"`);
  const palette = selection.paletteSelection === "auto"
    ? AUTO_PALETTE_BY_RECIPE[recipe]
    : selection.paletteSelection;
  if (!palette) throw new Error(`No automatic palette recipe for brand recipe "${recipe}". Pass an explicit palette.`);
  if (!catalog.palettes?.[palette]) throw new Error(`Unknown palette recipe "${palette}"`);
  const defaults = PALETTE_DEFAULTS_BY_RECIPE[recipe] ?? { character: "balanced", temperature: "neutral" };
  const paletteGeneration = projectBrand.keyColor && !skipGeneration
    ? generatePalette({
        keyColor: projectBrand.keyColor,
        mode: projectBrand.paletteMode,
        character: projectBrand.paletteCharacter ?? defaults.character,
        harmony: projectBrand.paletteHarmony ?? "auto",
        temperature: projectBrand.surfaceTemperature ?? defaults.temperature,
      })
    : null;
  return { recipe, palette, paletteGeneration };
}

// A registry artifact may select a generated contract (evidence.json with schemaVersion 1 and a
// generator object, written by ss-reference/scripts/compile-contract.mjs) only when a person approved
// it and its rendered files are intact; checkGeneratedContract names the file and the command
// otherwise. Any other evidence.json is a hand-written contract and takes the path below unchanged.
function resolveReferenceGrammar({ projectRoot, grammar, fallback, registryMode, artifactAdapter = null }) {
  if (!grammar.startsWith("reference:")) return null;
  const slug = grammar.slice("reference:".length);
  if (!/^[a-z0-9][a-z0-9-]*$/u.test(slug)) throw new Error(`Invalid reference grammar slug: ${slug}`);
  const baseDir = safeProjectPath(projectRoot, `.styleseed/rulesets/${slug}`);
  const requiredFiles = registryMode
    ? ["RULESET.md", "tokens.json", "evidence.json", "checks.md", "reference-board.html", "adapter.json"]
    : ["RULESET.md"];
  const optionalFiles = registryMode ? [] : ["checks.md"];
  const files = [];
  for (const name of [...requiredFiles, ...optionalFiles]) {
    const filePath = resolve(baseDir, name);
    if (!existsSync(filePath)) {
      if (requiredFiles.includes(name)) {
        throw new Error(`Missing reference grammar contract file: .styleseed/rulesets/${slug}/${name}`);
      }
      continue;
    }
    files.push({
      name,
      path: `.styleseed/rulesets/${slug}/${name}`,
      content: readFileSync(filePath, "utf8").trim(),
    });
  }
  const generated = registryMode
    ? checkGeneratedContract({ slug, files: Object.fromEntries(CONTRACT_FILES.map((name) => [name, readFileSync(resolve(baseDir, name))])), fallback, artifactAdapter, catalog: defaultCatalog })
    : null;
  const fallbackContent = requireCatalogContent(defaultCatalog, "grammars", fallback, "fallback grammar");
  const ruleSet = files.find((file) => file.name === "RULESET.md");
  const checks = files.find((file) => file.name === "checks.md");
  const composite = [
    fallbackContent,
    "",
    "## Project-local reference grammar override",
    "",
    ruleSet.content,
    ...(checks ? ["", "## Reference grammar checks", "", checks.content] : []),
  ].join("\n");
  return {
    slug,
    grammarSource: `project:.styleseed/rulesets/${slug}/RULESET.md`,
    grammarContent: composite,
    sourceFiles: files,
    contract: generated ? "reference-contract-v3" : registryMode ? "reference-contract-v2" : "reference-contract-legacy",
  };
}

// The adapter the artifact config itself names (not the project default), from its exact bytes.
function namedAdapter(content) {
  if (typeof content !== "string") return null;
  try {
    const adapter = JSON.parse(content)?.selection?.adapter;
    return typeof adapter === "string" ? adapter : null;
  } catch { return null; }
}

function buildBundle({ catalog, selected, sections }) {
  return [
    "# StyleSeed Effective Rule Bundle",
    "",
    "<!-- Generated by ss-resolve. Do not hand-edit; update project-owned inputs or resolver inputs. -->",
    "",
    `- Engine: ${catalog.engineVersion}`,
    `- Engine revision: ${catalog.engineRevision ?? "legacy-unknown"}`,
    `- Agent: ${selected.agent}`,
    `- Output grammar: ${selected.grammar}`,
    `- Surface adapter: ${selected.adapter}`,
    `- Domain: ${selected.domain}`,
    `- Page type: ${selected.page}`,
    `- Brand recipe: ${selected.recipe}${selected.recipeSelection === "auto" ? " (auto)" : ""}`,
    `- Palette recipe: ${selected.palette}${selected.paletteSelection === "auto" ? " (auto)" : ""}`,
    ...(selected.paletteGeneration ? [`- Generated palette: ${selected.paletteGeneration.keyColor} · ${selected.paletteGeneration.mode} · ${selected.paletteGeneration.character} · ${selected.paletteGeneration.harmony}`] : []),
    ...(selected.tokenCanon ? [`- Imported token canon: ${selected.tokenCanon.source} · ${selected.tokenCanon.format} · ${selected.tokenCanon.sha256}`] : []),
    `- Aesthetic profile: ${selected.profile}`,
    "",
    "Read this bundle before implementation. The agent execution contract is operational; method authority then runs core → grammar → adapter → domain/page → brand recipe → palette recipe → profile → lock → compact craft baseline, with the earlier method layer winning conflicts. Run the code gate and rendered visual gate.",
    "",
    ...sections.flatMap((section) => [section.content, "", "---", ""]),
  ].join("\n").replace(/\n---\n\s*$/, "\n");
}

function toNamedInput(id, path, content) {
  return { entry: sourceEntry(id, path, content), content };
}

export function compileContext({
  catalog = defaultCatalog,
  projectRoot,
  agent,
  normalizedProject,
  normalizedArtifact,
  inputFiles = null,
  legacyLock = null,
  mode = "legacy",
}) {
  const registryMode = mode === "registry";
  const selection = {
    grammar: normalizedArtifact.selection.grammar,
    adapter: normalizedArtifact.selection.adapter ?? normalizedProject.defaults.adapter,
    domain: normalizedArtifact.selection.domain ?? normalizedProject.defaults.domain,
    page: normalizedArtifact.selection.page,
    recipeSelection: normalizedArtifact.selection.recipe ?? normalizedProject.defaults.recipe,
    paletteSelection: normalizedArtifact.selection.palette ?? normalizedProject.defaults.palette,
    profile: normalizedArtifact.selection.profile ?? normalizedProject.defaults.profile,
    fallback: normalizedArtifact.selection.fallback ?? normalizedProject.defaults.fallback,
  };
  const tokenCanon = resolveTokenCanon({ projectRoot, normalizedProject, catalog });
  const { recipe, palette, paletteGeneration } = resolveRecipeAndPalette(selection, normalizedProject.brand, catalog, { skipGeneration: Boolean(tokenCanon) });
  const reference = resolveReferenceGrammar({
    projectRoot,
    grammar: selection.grammar,
    fallback: selection.fallback,
    registryMode,
    artifactAdapter: registryMode ? namedAdapter(inputFiles?.artifact?.content) : null,
  });

  const grammarContent = reference
    ? reference.grammarContent
    : requireCatalogContent(catalog, "grammars", selection.grammar, "grammar");
  const grammarSource = reference ? reference.grammarSource : `built-in:${selection.grammar}`;
  const adapterContent = requireCatalogContent(catalog, "adapters", selection.adapter, "adapter");
  const domainContent = requireCatalogContent(catalog, "domains", selection.domain, "domain");
  const pageContent = requireCatalogContent(catalog, "pages", selection.page, "page");
  const recipeContent = requireCatalogContent(catalog, "recipes", recipe, "brand recipe");
  let paletteContent = requireCatalogContent(catalog, "palettes", palette, "palette recipe");
  const profileContent = selection.profile === "none" ? "" : requireCatalogContent(catalog, "profiles", selection.profile, "profile");

  if (paletteGeneration) {
    // The key colour's roles come first. The base palette keeps only its posture lines (name, what it is best for, the
    // looks it suits): its colours, its usage line, and its media lines name the base palette's own hue for action, so
    // they are dropped, and no line may tell the agent to use that hue (WO-29 1.2).
    const baseLines = paletteContent.split("\n");
    const posture = baseLines.filter((line) => /^- (?:Name|Best for|Recipe bias):/u.test(line));
    const { roles } = paletteGeneration;
    const moved = Object.entries(paletteGeneration.decisions.statusSeparatedFromKey ?? {});
    const kept = Object.entries(paletteGeneration.decisions.statusKeptBesideKey ?? {});
    // An achromatic key has no hue family: its auto accent is the companion hue it always was (generator `inKeyFamily`).
    const inFamily = paletteGeneration.decisions.accent?.inKeyFamily ?? paletteGeneration.input.harmony === "auto";
    const accentSays = paletteGeneration.input.harmony !== "auto"
      ? `Primary and focus come from the key colour; the accent is the ${paletteGeneration.input.harmony} second colour asked for`
      : inFamily ? "All three come from the key colour; the accent stays in its hue family"
        : "The key colour has no hue: primary and focus are its ink, and the accent is a companion hue that carries selection";
    paletteContent = [
      "## Generated semantic palette override",
      "",
      `- Key color: ${paletteGeneration.input.keyColor}, drawn as primary=${roles.primary}`,
      `- Action, selection, and focus: primary=${roles.primary} · accent=${roles.accent} · focus=${roles.focus}. ${accentSays}. Use primary for the main action, accent for selection and secondary emphasis, and focus for every focus ring, drawn with an offset (outline-offset or ring-offset) so it stands apart from a filled primary button.`,
      // A light key kept as the fill (generator `keyKeptAsFill`): the one line that says what is painted with it and
      // what takes the dark ink of its hue. Absent on every other palette, so their bundles stay as they were.
      ...(roles.brandInk ? [`- The main button is the key colour with dark text: primary=${roles.primary} with primaryForeground=${roles.primaryForeground}. Links, selected tab text and its underline, outline and ghost buttons, icons, the active navigation marker, a border that marks selection, and the focus ring use the dark ink of the same hue, brandInk=${roles.brandInk}. The key colour is too light to read as a text or a line on the page, so it is a fill only.`] : []),
      `- Status keeps its meaning: success=${roles.success} · warning=${roles.warning} · danger=${roles.danger}.${moved.length ? ` ${moved.map(([role]) => role).join(" and ")} moved away from the key's hue so a status never reads as the action colour.` : ""}${kept.length ? ` ${kept.map(([role]) => role).join(" and ")} sits beside the key's hue and keeps its own, so give it its label and icon wherever it shows.` : ""}`,
      `- Mode: ${paletteGeneration.input.mode}`,
      `- Character: ${paletteGeneration.input.character}`,
      `- Harmony: ${paletteGeneration.input.harmony}`,
      `- Surface temperature: ${paletteGeneration.input.temperature}`,
      `- Semantic roles: ${Object.entries(roles).map(([role, value]) => `${role}=${value}`).join(" · ")}`,
      `- Contrast gates: ${paletteGeneration.contrast.map((item) => `${item.foreground}/${item.background}=${item.ratio}:1`).join(" · ")}`,
      "- Allocation follows the task and approved color roles; there is no universal surface-area percentage for canvas, structure, or accent emphasis.",
      "- Components consume semantic roles. Raw ramp values remain reference tokens.",
      "",
      `## Base palette ${palette}: posture only`,
      "",
      ...posture,
      `- Replaced by the roles above: this palette's own colours, its colour-usage line, and its generated-media colours. Take no action, selection, or focus colour from ${palette}.`,
    ].join("\n");
  } else if (tokenCanon) {
    // The recipe keeps its posture and semantic restrictions; its hex values are withheld so the
    // bundle names no colour outside the imported file.
    const withheld = paletteContent.split("\n").filter((line) => !/#[0-9A-Fa-f]{6}\b/u.test(line));
    paletteContent = [
      ...withheld,
      "",
      "Recipe hex values are withheld: the imported token canon below owns every colour in this bundle.",
      "",
      tokenCanonSection(tokenCanon.result),
    ].join("\n");
  }

  const selected = {
    agent,
    grammar: selection.grammar,
    grammarSource,
    referenceContract: reference?.contract ?? null,
    fallback: selection.fallback ?? null,
    adapter: selection.adapter,
    domain: selection.domain,
    page: selection.page,
    recipe,
    recipeSelection: selection.recipeSelection,
    palette,
    paletteSelection: selection.paletteSelection,
    paletteGeneration: paletteGeneration ? paletteGeneration.input : null,
    tokenCanon: tokenCanon ? { source: tokenCanon.result.input.source, format: tokenCanon.result.input.format, sha256: tokenCanon.result.input.sha256, mode: tokenCanon.result.input.mode, modeName: tokenCanon.result.input.modeName } : null,
    profile: selection.profile,
  };

  const spatialContent = registryMode ? spacingSection(normalizedProject, normalizedArtifact) : null;
  // Both modes pass their decisions ledger: `decisions` in .styleseed/project.json for a registry, the
  // array in .styleseed/decisions.json for a project without one (resolve-context.mjs reads it; without
  // the file the ledger is empty and the bundle is unchanged). The rules section is a hashed source, so a
  // ledger change that reaches this artifact's bundle changes the method hash (registry) or the bundle
  // and its source entry (legacy), and --check reports it.
  // Only a project without a registry gets .styleseed/system.css, and only product-ui is drawn at a look's sizes: its
  // bundle lists them in a section of their own.
  const look = !registryMode && selection.adapter === "product-ui" ? readLook(recipe) : null;
  const rulesContent = renderRulesSection(catalog.rules ?? [], {
    grammar: reference ? selection.fallback : selection.grammar,
    adapter: selection.adapter,
    domain: selection.domain,
    page: selection.page,
  }, { decisions: normalizedProject.decisions ?? [], artifactId: registryMode ? normalizedArtifact.id : null, ledgerPath: registryMode ? ".styleseed/project.json" : ".styleseed/decisions.json", systemCss: !registryMode && !look });
  const sections = [
    { id: "agent-execution", path: "catalog:agents", content: catalog.agents[agent] },
    { id: "core", path: "catalog:core", content: catalog.core },
    { id: "grammar", path: grammarSource, content: grammarContent },
    { id: "adapter", path: `catalog:adapters/${selection.adapter}`, content: adapterContent },
    ...(domainContent ? [{ id: "domain", path: `catalog:domains/${selection.domain}`, content: domainContent }] : []),
    ...(pageContent ? [{ id: "page", path: `catalog:pages/${selection.page}`, content: pageContent }] : []),
    { id: "recipe", path: `catalog:recipes/${recipe}`, content: recipeContent },
    { id: "palette", path: `catalog:palettes/${palette}`, content: paletteContent },
    ...(profileContent ? [{ id: "profile", path: `catalog:profiles/${selection.profile}`, content: profileContent }] : []),
    ...(legacyLock ? [{ id: "lock", path: legacyLock.path ?? "legacy:STYLESEED.md", content: buildLegacyLockSection(legacyLock) }] : []),
    ...(spatialContent ? [{ id: "spacing", path: "config:spacing", content: spatialContent }] : []),
    ...(look ? [{ id: "sizes", path: `catalog:recipes/${recipe}#sizes`, content: systemCssSection(normalizedProject.decisions ?? [], look) }] : []),
    ...(rulesContent ? [{ id: "rules", path: "catalog:rules", content: rulesContent }] : []),
    { id: "craft", path: "catalog:craft", content: catalog.craft },
  ].filter((section) => section.content && section.content.trim().length > 0);

  const bundle = buildBundle({ catalog, selected, sections });
  const bundlePath = registryMode
    ? `.styleseed/bundles/${normalizedArtifact.id}.md`
    : ".styleseed/effective-rules.md";
  const paletteJsonPath = registryMode
    ? `.styleseed/palettes/${normalizedArtifact.id}.json`
    : ".styleseed/palette.json";
  const paletteCssPath = registryMode
    ? `.styleseed/palettes/${normalizedArtifact.id}.css`
    : ".styleseed/palette.css";
  const manifestPath = registryMode
    ? `.styleseed/manifests/${normalizedArtifact.id}.json`
    : ".styleseed/manifest.json";

  // Generated palette or imported canon: the same JSON/CSS outputs feed the drift report and the demo.
  const paletteOutput = paletteGeneration ?? tokenCanon?.result ?? null;
  const paletteJson = paletteOutput ? `${stableStringify(paletteOutput)}\n` : null;
  const paletteCss = paletteOutput ? `${paletteOutput.css}\n` : null;
  // A project without a registry always gets .styleseed/system.css: the sizes of its look (product-ui), then what its
  // ledger records. A registry compile never emits it.
  const systemCss = registryMode ? null : renderSystemCss(normalizedProject.decisions ?? [], look);
  const bundleEntry = outputEntry("bundle", bundlePath, bundle);
  const outputs = [
    bundleEntry,
    ...(paletteJson ? [outputEntry("palette-json", paletteJsonPath, paletteJson)] : []),
    ...(paletteCss ? [outputEntry("palette-css", paletteCssPath, paletteCss)] : []),
    ...(systemCss ? [outputEntry("system-css", SYSTEM_CSS_PATH, systemCss)] : []),
  ];

  const sources = [
    ...sections.map((section) => sourceEntry(section.id, section.path, section.content)),
    ...(reference?.sourceFiles ?? []).map((file) => sourceEntry(`reference:${file.name}`, file.path, file.content)),
  ];

  if (!registryMode) {
    const legacyOutputs = outputs.map((entry) => ({ ...entry, sha256: entry.sha256.replace(/^sha256:/u, "") }));
    const legacyBundle = { ...bundleEntry, sha256: bundleEntry.sha256.replace(/^sha256:/u, "") };
    const legacyPaletteJson = legacyOutputs.find((entry) => entry.kind === "palette-json") ?? null;
    const legacyPaletteCss = legacyOutputs.find((entry) => entry.kind === "palette-css") ?? null;
    const manifest = {
      schemaVersion: 1,
      engineVersion: catalog.engineVersion,
      engineRevision: catalog.engineRevision ?? null,
      generatedAt: new Date().toISOString(),
      selection: selected,
      bundle: legacyBundle,
      outputs: legacyOutputs,
      palette: paletteOutput
        ? {
            json: legacyPaletteJson,
            css: legacyPaletteCss,
          }
        : null,
      sources: sources.map(({ id, sha256: fileSha, bytes }) => ({ id, sha256: fileSha.replace(/^sha256:/u, ""), bytes })),
    };
    return { bundle, manifest, paletteJson, paletteCss, systemCss, manifestPath, outputs, sources };
  }

  if (!inputFiles?.project?.path || typeof inputFiles.project.content !== "string" || !inputFiles?.artifact?.path || typeof inputFiles.artifact.content !== "string") {
    throw new Error("Registry compilation requires exact project and artifact input bytes");
  }
  const projectInput = toNamedInput("project", inputFiles.project.path, inputFiles.project.content);
  const artifactInput = toNamedInput("artifact", inputFiles.artifact.path, inputFiles.artifact.content);
  const tokenInput = tokenCanon ? toNamedInput("tokens", tokenCanon.path, tokenCanon.content) : null;
  const methodHash = sha256({
    project: normalizedProject.defaults,
    brand: normalizedProject.brand,
    ...(tokenCanon ? { tokens: { ...normalizedProject.tokens, sha256: tokenCanon.result.input.sha256 } } : {}),
    selection: {
      grammar: selected.grammar,
      adapter: selected.adapter,
      domain: selected.domain,
      page: selected.page,
      recipe: selected.recipe,
      palette: selected.palette,
      profile: selected.profile,
      fallback: selected.fallback,
    },
    decisions: normalizedArtifact.decisions,
    sources: sources.map((entry) => ({ id: entry.id, sha256: entry.sha256 })),
  });
  const validationHash = sha256({
    target: normalizedArtifact.target,
    implementation: normalizedArtifact.implementation,
    validation: normalizedArtifact.validation,
  });
  const validationSlices = {
    target: sha256(normalizedArtifact.target),
    implementation: sha256(normalizedArtifact.implementation),
    scoreFloor: sha256(normalizedArtifact.validation.scoreFloor),
    requiredRenders: sha256(normalizedArtifact.validation.requiredRenders),
    temporal: sha256(normalizedArtifact.validation.temporal),
    humanAcceptance: sha256(normalizedArtifact.validation.humanAcceptance),
    ...(normalizedArtifact.validation.functional ? { functional: sha256(normalizedArtifact.validation.functional) } : {}),
  };
  const manifest = {
    schemaVersion: 2,
    artifactId: normalizedArtifact.id,
    engineVersion: catalog.engineVersion,
    engineRevision: catalog.engineRevision,
    distributionIntegrity: "verified",
    selection: selected,
    inputs: [projectInput.entry, artifactInput.entry, ...(tokenInput ? [tokenInput.entry] : [])],
    sources,
    methodHash,
    validationHash,
    validationSlices,
    bundle: bundleEntry,
    outputs,
  };
  return { bundle, manifest, paletteJson, paletteCss, manifestPath, outputs, sources };
}

export function materializeManifestOutputs(existingManifest) {
  if (Array.isArray(existingManifest?.outputs)) return existingManifest.outputs;
  const outputs = [];
  if (existingManifest?.bundle) outputs.push({ kind: "bundle", ...existingManifest.bundle });
  if (existingManifest?.palette?.json) outputs.push({ kind: "palette-json", ...existingManifest.palette.json });
  if (existingManifest?.palette?.css) outputs.push({ kind: "palette-css", ...existingManifest.palette.css });
  return outputs;
}

export function compareEntries(expected, actual, label, keyFields) {
  if (!Array.isArray(actual)) return `${label} declarations are missing or invalid.`;
  if (expected.length !== actual.length) return `${label} count mismatch: expected ${expected.length}, found ${actual.length}.`;
  for (let index = 0; index < expected.length; index += 1) {
    const left = expected[index];
    const right = actual[index];
    for (const field of keyFields) {
      if (left[field] !== right?.[field]) {
        return `${label} mismatch for ${left.path ?? left.id ?? `entry ${index}`}: expected ${field}=${left[field]}, found ${right?.[field] ?? "missing"}.`;
      }
    }
  }
  return null;
}

export { defaultCatalog };
