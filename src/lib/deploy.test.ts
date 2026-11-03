import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { chainDataUrl, DESK_VERSION, PAGES_BASE, PAGES_HOME } from "./site.ts"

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
    expect(workflow).toContain("actions/upload-pages-artifact@v5")
    expect(workflow).toContain("actions/deploy-pages@v5")
    expect(workflow).toContain("actions/checkout@v7")
    expect(workflow).toContain("actions/setup-node@v7")
    expect(workflow).toContain("path: dist")
    const testAt = workflow.indexOf("npm test")
    const lintAt = workflow.indexOf("npm run lint")
    const buildAt = workflow.indexOf("npm run build")
    const uploadAt = workflow.indexOf("actions/upload-pages-artifact@v5")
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
    expect(pkg.version).toBe("1.2.0")
    expect(DESK_VERSION).toBe("V1.2")
    expect(readFileSync("LICENSE", "utf8")).toContain("MIT License")
    expect(readFileSync("LICENSE", "utf8")).toContain("Han Yuchen")
  })
})
