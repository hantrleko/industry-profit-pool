/** Last sentence of a short summary. The terminator stays on the sentence. */
export function lastSentence(text: string): string {
  const parts = splitSentences(text)
  return parts.at(-1) ?? text.trim()
}

/** The decision sentence of a sealed rule. The rest of the rule stays in the detail. */
export function ruleLead(rule: string): string {
  const parts = splitSentences(rule)
  const hit = parts.find((part) => /成立当且仅当|if and only if/i.test(part))
  return hit ?? parts[0] ?? rule.trim()
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[。！？])\s*|(?<=\.)\s+(?=[A-Z])/)
    .map((part) => part.trim())
    .filter(Boolean)
}
