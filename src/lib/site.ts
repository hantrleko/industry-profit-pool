export const PAGES_BASE = "/industry-profit-pool"

export const PAGES_HOME = "https://hantrleko.github.io/industry-profit-pool/"

export const FAMILY_NAME = "Eugene Finance"

export const DESK_VERSION = "V1.8"

export const DESK_VERSION_LABEL = "2.1.0"

export const DATA_FILE = "data/semiconductor.json"

/** Join Vite `import.meta.env.BASE_URL` to the public fixture. */
export function chainDataUrl(baseUrl: string): string {
  if (baseUrl === "" || baseUrl === "/") return `/${DATA_FILE}`
  const withSlash = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`
  return `${withSlash}${DATA_FILE}`
}
