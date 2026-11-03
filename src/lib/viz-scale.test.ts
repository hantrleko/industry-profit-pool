import { describe, expect, it } from "vitest"
import { indexSpan, shockSpan } from "./viz-scale.ts"

describe("desk viz scale", () => {
  it("centers the profit index at 100 and the shock at 0", () => {
    const flat = indexSpan(100)
    expect(flat.start).toBe(50)
    expect(flat.end).toBe(50)
    const up = indexSpan(151)
    expect(up.start).toBe(50)
    expect(up.end).toBeGreaterThan(90)
    const down = indexSpan(49)
    expect(down.end).toBe(50)
    expect(down.start).toBeLessThan(15)
    const zero = shockSpan(0)
    expect(zero.start).toBe(50)
    expect(zero.end).toBe(50)
    expect(shockSpan(30).end).toBe(100)
    expect(shockSpan(-30).start).toBe(0)
  })
})
