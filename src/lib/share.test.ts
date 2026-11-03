import { describe, expect, it } from "vitest"
import { DEFAULT_SHARE, parseShare, serializeShare } from "./share.ts"

describe("share hash", () => {
  it("round-trips the desk without a welcome flag", () => {
    const hash = serializeShare({
      ...DEFAULT_SHARE,
      locale: "en",
      segment: "materials",
      log: true,
      metric: "capex",
      layer: "all",
      align: "fiscal",
      scale: "level",
      proxy: true,
      companies: ["tsmc", "micron"],
      shock: -10,
      pack: "late-capacity",
      compareLeft: "slider",
      compareRight: "mid-cycle",
      folds: ["scale-d", "scale", "rep-capex"],
    })
    expect(hash.startsWith("l=en")).toBe(true)
    expect(hash).not.toContain("welcome")
    expect(hash).toContain("pk=late-capacity")
    expect(hash).toContain("f=rep-capex,scale,scale-d")
    const parsed = parseShare(`#${hash}`)
    expect(parsed.localeInUrl).toBe(true)
    expect(serializeShare(parsed.share)).toBe(hash)
  })

  it("drops invalid params and ignores a welcome key", () => {
    const parsed = parseShare("#l=no&seg=nope&sk=abc&pk=forecast&cl=nope&f=Hello,scale&welcome=1&w=1")
    expect(parsed.localeInUrl).toBe(false)
    expect(parsed.share.locale).toBe("zh")
    expect(parsed.share.segment).toBe("devices")
    expect(parsed.share.shock).toBe(0)
    expect(parsed.share.pack).toBeNull()
    expect(parsed.share.compareLeft).toBe("mid-cycle")
    expect(parsed.share.folds).toEqual(["scale"])
    expect(serializeShare(parsed.share)).toBe("l=zh&f=scale")
    expect(serializeShare(parsed.share)).not.toMatch(/welcome|^w=|&w=/)
  })

  it("keeps an empty company filter distinct from the default", () => {
    const none = parseShare("#l=zh&co=-")
    expect(none.share.companies).toEqual([])
    expect(serializeShare(none.share)).toContain("co=-")
    const missing = parseShare("#l=zh")
    expect(missing.share.companies).toBeNull()
    expect(serializeShare(missing.share)).not.toContain("co=")
  })

  it("accepts the longer metric and alignment names", () => {
    const parsed = parseShare("#l=en&m=grossMargin&al=fiscal&sc=level&pk=mid-cycle&sk=10")
    expect(parsed.share.metric).toBe("grossMargin")
    expect(parsed.share.align).toBe("fiscal")
    expect(parsed.share.scale).toBe("level")
    expect(parsed.share.pack).toBe("mid-cycle")
    expect(parsed.share.shock).toBe(10)
  })
})
