import { useLocale } from "../i18n/use-t.ts"
import { valuationAddress } from "../industry/session.ts"
import { PAGES_BASE } from "../lib/site.ts"
import RollingDesk from "../rolling/RollingDesk.tsx"

export default function RollingPage() {
  const {locale}=useLocale()
  const other=valuationAddress(new URL(location.href))
  other.searchParams.set("page","rolling")
  return <RollingDesk lang={locale} valuation={false} other={other.href} back={PAGES_BASE+"/expectations/compare"}/>
}
