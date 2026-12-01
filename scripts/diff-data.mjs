#!/usr/bin/env node
/**
 * diff-data.mjs — offline candidate-packet audit.
 *
 * Compares an updated candidate data packet against the published baseline and
 * prints one line per changed observation in the review format:
 *   company, metric, period, old → new, reason
 *
 * The reason is taken from the new point's note when one is present; otherwise
 * the line is marked "to be checked" — undocumented changes are never silently
 * absorbed. Added and removed observations are reported the same way.
 *
 * Usage:
 *   node scripts/diff-data.mjs public/data/semiconductor.json candidate.json
 */
import { readFileSync } from "node:fs"

const [, , baselineFile, candidateFile] = process.argv
if (!baselineFile || !candidateFile) {
  console.error("usage: node scripts/diff-data.mjs <baseline.json> <candidate.json>")
  process.exit(2)
}

const baseline = JSON.parse(readFileSync(baselineFile, "utf8"))
const candidate = JSON.parse(readFileSync(candidateFile, "utf8"))

function indexPoints(packet) {
  const index = new Map()
  for (const company of packet.companies ?? []) {
    for (const metric of company.metrics ?? []) {
      for (const point of metric.points ?? []) {
        index.set(`${company.id}|${metric.id}|${point.periodEnd}`, { company, metric, point })
      }
    }
  }
  return index
}

const before = indexPoints(baseline)
const after = indexPoints(candidate)
const lines = []

for (const [key, afterEntry] of after) {
  const prior = before.get(key)
  const { company, metric, point } = afterEntry
  if (!prior) {
    const reason = point.note ?? "to be checked"
    lines.push(`${company.id}, ${metric.id}, ${point.periodEnd}, (new) → ${point.value}, ${reason}`)
    continue
  }
  if (prior.point.value !== point.value) {
    const reason = point.note ?? "to be checked"
    lines.push(`${company.id}, ${metric.id}, ${point.periodEnd}, ${prior.point.value} → ${point.value}, ${reason}`)
  }
}

for (const [key, priorEntry] of before) {
  if (!after.has(key)) {
    const { company, metric, point } = priorEntry
    lines.push(`${company.id}, ${metric.id}, ${point.periodEnd}, ${point.value} → (removed), to be checked`)
  }
}

if (lines.length === 0) {
  console.log("no observation-level differences")
} else {
  console.log(`company, metric, period, old → new, reason`)
  for (const line of lines) console.log(line)
  console.log(`\n${lines.length} changed observation(s)`)
}

const beforeSnapshot = baseline.meta?.snapshotId ?? "(none)"
const afterSnapshot = candidate.meta?.snapshotId ?? "(none)"
console.log(`snapshot: ${beforeSnapshot} → ${afterSnapshot}`)
