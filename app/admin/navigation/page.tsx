import { updateNavigationSettingsAction } from "@/app/admin/actions";
import { AdminShell } from "@/components/admin/admin-shell";
import { NavigationSettingsEditor } from "@/components/admin/navigation-settings-editor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth";
import { getSiteSettings } from "@/lib/db";

export default async function AdminNavigationPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireAdmin();
  const params = await searchParams;

  return (
    <AdminShell user={user} current="navigation">
      <section className="admin-page">
        <div className="admin-page-head">
          <div>
            <p className="admin-breadcrumb">首页 &gt; 导航栏设置</p>
            <h1>导航栏设置</h1>
            <p>只管理网站顶部导航菜单和页头右侧按钮，避免和 Logo、页脚、邮箱设置混在一起。</p>
          </div>
        </div>

        {params.saved ? <p className="admin-success">导航栏设置已保存。</p> : null}
        {params.error ? <p className="admin-error">保存失败，请检查菜单文字和链接。</p> : null}

        <Card className="flat-card admin-editor-section">
          <CardHeader>
            <CardTitle>导航栏内容</CardTitle>
            <p>每个菜单项都可以独立编辑，也可以上移、下移或删除。</p>
          </CardHeader>
          <CardContent>
            <form action={updateNavigationSettingsAction} className="admin-stack">
              <NavigationSettingsEditor name="settings" initialValue={getSiteSettings()} />
              <div className="admin-form-actions">
                <Button type="submit">保存导航栏设置</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </section>
    </AdminShell>
  );
}
