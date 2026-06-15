import { PageRenderer } from "@/components/site/page-renderer";
import { SiteShell } from "@/components/site/shell";
import { getBlocks, getSharedBlock } from "@/lib/db";
import { localizeBlock, localizeBlocks } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/request-locale";

export default async function SpecificationsPage() {
  const locale = await getRequestLocale();
  const cta = getSharedBlock("cta");
  return (
    <SiteShell locale={locale}>
      <PageRenderer blocks={localizeBlocks(getBlocks("specifications"), locale)} cta={cta ? localizeBlock(cta, locale) : undefined} locale={locale} />
    </SiteShell>
  );
}
