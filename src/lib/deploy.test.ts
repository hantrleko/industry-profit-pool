import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { SIBLING_DESKS } from "./siblings.ts"
import { chainDataUrl, DESK_VERSION, DESK_VERSION_LABEL, FAMILY_NAME, PAGES_BASE, PAGES_HOME } from "./site.ts"

describe("pages deploy contract", () => {
  it("builds the fixture url from the vite base", () => {
    expect(chainDataUrl(`${PAGES_BASE}/`)).toBe("/industry-profit-pool/data/semiconductor.json")
    expect(chainDataUrl("/")).toBe("/data/semiconductor.json")
    expect(chainDataUrl("")).toBe("/data/semiconductor.json")
    expect(chainDataUrl(PAGES_BASE)).toBe("/industry-profit-pool/data/semiconductor.json")
    expect(chainDataUrl(`${PAGES_BASE}/`)).not.toContain("//")
  })

  it("keeps the router basename, vite base, and spa fallback on current actions", () => {
    const app = readFileSync("src/App.tsx", "utf8")
    const vite = readFileSync("vite.config.ts", "utf8")
    const workflow = readFileSync(".github/workflows/deploy-pages.yml", "utf8")
    const provider = readFileSync("src/lib/chain-context.tsx", "utf8")
    expect(app).toContain("basename={PAGES_BASE}")
    expect(app).toContain("BrowserRouter")
    expect(vite).toContain("base: `${PAGES_BASE}/`")
    expect(provider).toContain("chainDataUrl(import.meta.env.BASE_URL)")
    expect(workflow).toContain("cp dist/index.html dist/404.html")
    expect(workflow).toContain("actions/upload-pages-artifact@184611a949513b20f61dfa428290541c8711cfdf # v5.0.1")
    expect(workflow).toContain("actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346 # v5.0.1")
    expect(workflow).toContain("actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1")
    expect(workflow).toContain("actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0")
    expect(workflow).toContain("expectations/compare expectations/rolling")
    expect(workflow).toContain('cp dist/index.html "dist/$route/index.html"')
    expect(workflow).toContain("path: dist")
    const testAt = workflow.indexOf("npm test")
    const lintAt = workflow.indexOf("npm run lint")
    const buildAt = workflow.indexOf("npm run build")
    const uploadAt = workflow.indexOf("actions/upload-pages-artifact@184611a949513b20f61dfa428290541c8711cfdf # v5.0.1")
    expect(testAt).toBeGreaterThan(-1)
    expect(lintAt).toBeGreaterThan(testAt)
    expect(buildAt).toBeGreaterThan(lintAt)
    expect(uploadAt).toBeGreaterThan(buildAt)
  })

  it("names the package for this repo and points homepage at pages", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8")) as { name: string; homepage: string; license: string; version: string }
    expect(pkg.name).toBe("industry-profit-pool")
    expect(pkg.homepage).toBe(PAGES_HOME)
    expect(pkg.license).toBe("MIT")
    expect(pkg.version).toBe("2.1.0")
    expect(DESK_VERSION).toBe("V1.8")
    expect(DESK_VERSION_LABEL).toBe("2.1.0")
    expect(DESK_VERSION_LABEL).toBe(pkg.version)
    expect(FAMILY_NAME).toBe("Eugene Finance")
    const shell = readFileSync("src/components/Shell.tsx", "utf8")
    expect(shell).toContain("FAMILY_NAME")
    expect(shell).toContain("DESK_VERSION_LABEL")
    expect(shell).toContain("PAGES_HOME")
    expect(shell).toContain("ONBOARD_STORAGE_KEY")
    const html = readFileSync("index.html", "utf8")
    expect(html).toContain("Eugene Finance")
    expect(html).not.toContain("EF LAB")
    expect(html).not.toContain("QuantLab")
    expect(html).not.toContain("Market Pulse")
    expect(readFileSync("LICENSE", "utf8")).toContain("MIT License")
    expect(readFileSync("LICENSE", "utf8")).toContain("Han Yuchen")
  })

  it("lists other research pages without turning the footer into a portal", () => {
    expect(SIBLING_DESKS.length).toBeGreaterThanOrEqual(2)
    const hrefs = SIBLING_DESKS.map((desk) => desk.href)
    expect(new Set(hrefs).size).toBe(hrefs.length)
    for (const desk of SIBLING_DESKS) {
      expect(desk.href.startsWith("https://hantrleko.github.io/")).toBe(true)
      expect(desk.href).not.toBe(PAGES_HOME)
      expect(`${desk.nameZh} ${desk.nameEn}`).not.toMatch(/QuantLab|Market Pulse|EF LAB|portal|门户/)
    }
    const shell = readFileSync("src/components/Shell.tsx", "utf8")
    expect(shell).toContain("SIBLING_DESKS")
    expect(shell).not.toContain("QuantLab")
    expect(shell).not.toContain("Market Pulse")
    expect(shell).not.toContain("EF LAB")
  })
})
