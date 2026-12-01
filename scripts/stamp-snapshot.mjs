#!/usr/bin/env node
/**
 * stamp-snapshot.mjs — offline snapshot stamping for the data packet.
 *
 * Recomputes meta.digest (SHA-256 of the canonical packet with the digest field
 * blanked) and, when given, stamps a fresh meta.snapshotId. The sealed compile
 * date (meta.compiledAt) is never touched by this tool.
 *
 * Usage:
 *   node scripts/stamp-snapshot.mjs public/data/semiconductor.json
 *   node scripts/stamp-snapshot.mjs public/data/semiconductor.json --snapshot semiconductor-2027-01-15.r1
 */
import { createHash } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"

const [, , file, ...rest] = process.argv
if (!file) {
  console.error("usage: node scripts/stamp-snapshot.mjs <data.json> [--snapshot <id>]")
  process.exit(2)
}

const snapshotArg = (() => {
  const index = rest.indexOf("--snapshot")
  return index >= 0 ? rest[index + 1] : null
})()

const packet = JSON.parse(readFileSync(file, "utf8"))
if (!packet.meta || typeof packet.meta !== "object") {
  console.error("packet has no meta object")
  process.exit(1)
}

/** Canonical serialization: sorted keys, digest blanked, UTF-8. */
function canonicalize(value) {
  if (Array.isArray(value)) return value.map(canonicalize)
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonicalize(value[key])]),
    )
  }
  return value
}

const blanked = JSON.parse(JSON.stringify(packet))
delete blanked.meta.digest
const canonical = JSON.stringify(canonicalize(blanked))
const digest = createHash("sha256").update(canonical, "utf8").digest("hex")

packet.meta.digest = digest
if (snapshotArg) packet.meta.snapshotId = snapshotArg
if (packet.meta.schemaVersion === undefined) packet.meta.schemaVersion = 2

writeFileSync(file, `${JSON.stringify(packet, null, 2)}\n`, "utf8")
console.log(`digest: ${digest}`)
console.log(`snapshotId: ${packet.meta.snapshotId ?? "(unchanged)"}`)
console.log(`schemaVersion: ${packet.meta.schemaVersion}`)
console.log("compiledAt untouched:", packet.meta.compiledAt)
