import { updateBlockAction, updatePageAction } from "@/app/admin/actions";
import { AdminSubmitButton } from "@/components/admin/admin-submit-button";
import { AdminShell } from "@/components/admin/admin-shell";
import { VisualDataEditor } from "@/components/admin/visual-data-editor";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requireAdmin } from "@/lib/auth";
import { getAllBlocks, getPages } from "@/lib/db";

const pageNames: Record<string, string> = {
  home: "首页",
  product: "产品页",
  specifications: "规格页",
  about: "关于页",
  pricing: "定价页",
  contact: "联系方式页",
  shared: "全站通用",
};

const pageDescriptions: Record<string, string> = {
  home: "网站第一屏、卖点、图库、常见问题和文章卡片。",
  product: "产品介绍、展示图、用户评价、性能卖点和服务卡片。",
  specifications: "产品规格说明和参数表。",
  about: "品牌介绍、使命愿景、价值观、博客卡片。",
  pricing: "价格方案和购买入口。",
  contact: "联系方式、联系表单文字和表单字段。",
  shared: "多个页面共用的底部行动区。",
};

const blockMeta: Record<string, { title: string; help: string }> = {
  homeHero: { title: "首页首屏", help: "修改首页最上方大标题、说明、按钮和主图。" },
  innovation: { title: "品牌宣传句", help: "由文字和小图组成的一句话展示区。" },
  features: { title: "产品卖点", help: "每一项是一组图片、标题、说明和按钮。" },
  stats: { title: "数据背书", help: "修改统计数字和可信度说明。" },
  gallery: { title: "产品图库", help: "维护图库标题、说明和图片列表。" },
  faq: { title: "常见问题", help: "添加或修改问答内容。" },
  blog: { title: "文章卡片", help: "维护文章标题、日期、封面和跳转链接。" },
  cta: { title: "全站行动区", help: "页面底部共用的购买/联系引导。" },
  productHero: { title: "产品页首屏", help: "修改产品页首屏图文和按钮。" },
  productShowcase: { title: "产品展示", help: "修改展示图、品牌字样、标题和说明。" },
  testimonials: { title: "用户评价", help: "维护用户评价、姓名和身份说明。" },
  performance: { title: "性能卖点", help: "修改性能介绍图片和编号卖点。" },
  serviceStrip: { title: "服务卡片", help: "修改配送、客服、支付等服务说明。" },
  specifications: { title: "规格参数表", help: "维护规格页标题、图片和参数分组。" },
  aboutHero: { title: "关于页首屏", help: "修改品牌介绍标题、说明和图片。" },
  aboutSplit: { title: "使命愿景", help: "修改“我们是谁”区域的图片和文字。" },
  values: { title: "品牌价值观", help: "维护价值观卡片。" },
  whySonic: { title: "为什么选择 Sonic", help: "修改说明、图片和购买按钮。" },
  pricing: { title: "价格方案", help: "维护价格卡片、图片、价格和购买链接。" },
  contact: { title: "联系页面", help: "修改联系方式、表单标题和表单字段文字。" },
};

export default async function AdminContentPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; page?: string }>;
}) {
  const user = await requireAdmin();
  const pages = getPages();
  const blocks = getAllBlocks();
  const params = await searchParams;
  const visiblePages = pages.filter((page) => page.slug !== "shared");
  const pageSections = pages.filter((page) => blocks.some((block) => block.page_slug === page.slug));
  const requestedPage = typeof params.page === "string" ? params.page : "";
  const fallbackPage = pageSections.find((page) => page.slug === "home") ?? pageSections[0];
  const activePage = pageSections.find((page) => page.slug === requestedPage) ?? fallbackPage;
  const displayedPages = activePage ? [activePage] : [];
  const activePageBlocks = activePage ? blocks.filter((block) => block.page_slug === activePage.slug) : [];
  const seoPages = activePage && activePage.slug !== "shared" ? visiblePages.filter((page) => page.slug === activePage.slug) : [];

  return (
    <AdminShell user={user} current="content">
      <section className="admin-page">
        <div className="admin-page-head">
          <div>
            <p className="admin-breadcrumb">首页 &gt; 页面内容</p>
            <h1>页面内容管理</h1>
            <p>先选页面，再改对应板块。每个板块独立保存，保存后前台页面会自动刷新。</p>
          </div>
        </div>

        {params.saved === "page" ? <p className="admin-success">页面标题和搜索描述已保存。</p> : null}
        {params.saved === "block" ? <p className="admin-success">板块内容已保存。</p> : null}
        {params.saved && !["page", "block"].includes(params.saved) ? <p className="admin-success">已保存。</p> : null}
        {params.error ? <p className="admin-error">保存失败，请检查字段内容。</p> : null}

        <nav className="content-page-switcher" aria-label="Select page to edit">
          <div>
            <strong>先选择页面</strong>
            <span>下面只显示这个页面的内容板块，改完每个板块单独保存。</span>
          </div>
          <div className="content-page-switcher-list">
            {pageSections.map((page) => (
              <a className={page.slug === activePage?.slug ? "is-active" : ""} href={`/admin/content?page=${page.slug}`} key={page.slug}>
                <span>{pageNames[page.slug] ?? page.slug}</span>
                <small>{pageDescriptions[page.slug]}</small>
              </a>
            ))}
          </div>
        </nav>

        <div className="content-admin-layout">
          <aside className="content-index-panel">
            <strong>快速定位</strong>
            {activePageBlocks.map((block) => {
              const meta = blockMeta[block.type] ?? { title: block.label, help: "修改这个页面板块显示的内容。" };
              return (
                <a href={`#block-${block.id}`} key={block.id}>
                  <span>{meta.title}</span>
                  <small>{meta.help}</small>
                </a>
              );
            })}
          </aside>

          <div className="content-editor-main">
            {seoPages.length > 0 ? (
              <Card className="flat-card admin-editor-section">
              <CardHeader>
                <CardTitle>页面标题和搜索描述</CardTitle>
                <p>这些内容主要给浏览器标签和搜索引擎看，不影响页面正文排版。</p>
              </CardHeader>
              <CardContent>
                <div className="page-seo-grid">
                  {seoPages.map((page) => (
                    <form action={updatePageAction} className="page-seo-card" key={page.slug}>
                      <input type="hidden" name="slug" value={page.slug} />
                      <input type="hidden" name="returnPage" value={activePage?.slug ?? page.slug} />
                      <div>
                        <strong>{pageNames[page.slug] ?? page.slug}</strong>
                        <span>{pageDescriptions[page.slug]}</span>
                      </div>
                      <Label>
                        浏览器标题
                        <Input name="title" defaultValue={page.title} />
                      </Label>
                      <Label>
                        搜索描述
                        <Input name="description" defaultValue={page.description} />
                      </Label>
                      <AdminSubmitButton variant="outline" pendingText="正在保存页面...">
                        保存这个页面
                      </AdminSubmitButton>
                    </form>
                  ))}
                </div>
              </CardContent>
              </Card>
            ) : null}

            {displayedPages.map((page) => {
              const pageBlocks = blocks.filter((block) => block.page_slug === page.slug);
              return (
                <section className="content-page-section" id={`page-${page.slug}`} key={page.slug}>
                  <div className="content-section-head">
                    <div>
                      <span>页面</span>
                      <h2>{pageNames[page.slug] ?? page.title}</h2>
                      <p>{pageDescriptions[page.slug]}</p>
                    </div>
                    {page.slug !== "shared" ? <a href={`/${page.slug === "home" ? "" : page.slug}`} target="_blank">打开前台页面</a> : null}
                  </div>

                  <div className="content-block-list">
                    {pageBlocks.map((block) => {
                      const meta = blockMeta[block.type] ?? { title: block.label, help: "修改这个页面板块显示的内容。" };
                      return (
                        <form action={updateBlockAction} className="content-block-card" id={`block-${block.id}`} key={block.id}>
                          <input type="hidden" name="id" value={block.id} />
                          <input type="hidden" name="returnPage" value={page.slug} />
                          <div className="admin-block-title">
                            <div>
                              <span>{block.type}</span>
                              <strong>{meta.title}</strong>
                              <p>{meta.help}</p>
                            </div>
                          </div>
                          <VisualDataEditor name="data" initialValue={block.data} />
                          <div className="admin-form-actions">
                            <AdminSubmitButton pendingText="正在保存板块...">保存本板块</AdminSubmitButton>
                          </div>
                        </form>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </section>
    </AdminShell>
  );
}
