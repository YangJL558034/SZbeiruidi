import { sendTestEmailAction, updateEmailSettingsAction, updateSettingsAction } from "@/app/admin/actions";
import { AdminShell } from "@/components/admin/admin-shell";
import { GlobalSettingsEditor } from "@/components/admin/global-settings-editor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requireAdmin } from "@/lib/auth";
import { getEmailSettings, getSiteSettings } from "@/lib/db";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; mail?: string }>;
}) {
  const user = await requireAdmin();
  const params = await searchParams;
  const emailSettings = getEmailSettings();

  return (
    <AdminShell user={user} current="settings">
      <section className="admin-page">
        <div className="admin-page-head">
          <div>
            <p className="admin-breadcrumb">首页 &gt; 网站设置</p>
            <h1>网站设置</h1>
            <p>修改网站顶部横幅、Logo、页脚链接和留言通知邮箱。导航菜单请到“导航栏设置”。</p>
          </div>
        </div>

        {params.saved === "email" ? <p className="admin-success">邮箱服务器设置已保存。</p> : null}
        {params.saved === "1" ? <p className="admin-success">网站公共设置已保存。</p> : null}
        {params.error ? <p className="admin-error">保存失败，请检查字段内容。</p> : null}
        {params.mail === "sent" ? <p className="admin-success">测试邮件已发送。</p> : null}
        {params.mail === "failed" ? <p className="admin-error">测试邮件发送失败，请查看邮箱服务器里的最近错误。</p> : null}
        {params.mail === "disabled" ? <p className="admin-error">邮箱通知未启用，先打开“启用留言邮件通知”。</p> : null}

        <div className="admin-stack">
          <Card className="flat-card admin-editor-section">
            <CardHeader>
              <CardTitle>网站公共内容</CardTitle>
              <p>这里改的是每个页面都会用到的横幅、Logo 和页脚内容。</p>
            </CardHeader>
            <CardContent>
              <form action={updateSettingsAction} className="admin-stack">
                <GlobalSettingsEditor name="settings" initialValue={getSiteSettings()} />
                <div className="admin-form-actions">
                  <Button type="submit">保存网站公共设置</Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="flat-card admin-editor-section" id="email-settings">
            <CardHeader>
              <CardTitle>邮箱服务器</CardTitle>
              <p>联系表单收到留言后，用这里的 SMTP 邮箱给管理员发送通知。</p>
            </CardHeader>
            <CardContent>
              <form action={updateEmailSettingsAction} className="mail-settings-form">
                <label className="mail-toggle">
                  <input name="enabled" type="checkbox" defaultChecked={emailSettings.enabled} />
                  <span>启用留言邮件通知</span>
                </label>

                <Label>
                  SMTP 服务器地址
                  <Input name="host" defaultValue={emailSettings.host} placeholder="smtp.example.com" />
                </Label>
                <Label>
                  端口
                  <Input name="port" type="number" defaultValue={emailSettings.port} placeholder="587" />
                </Label>
                <Label>
                  加密方式
                  <select name="encryption" defaultValue={emailSettings.encryption} className="admin-select">
                    <option value="starttls">STARTTLS（常用 587）</option>
                    <option value="ssl">SSL/TLS（常用 465）</option>
                    <option value="none">不加密</option>
                  </select>
                </Label>
                <Label>
                  邮箱账号
                  <Input name="username" defaultValue={emailSettings.username} placeholder="username@example.com" />
                </Label>
                <Label>
                  邮箱密码或授权码
                  <Input name="password" type="password" placeholder={emailSettings.password ? "已保存，留空不改" : "请输入密码或授权码"} />
                </Label>
                <Label>
                  发件人名称
                  <Input name="fromName" defaultValue={emailSettings.fromName} />
                </Label>
                <Label>
                  发件人邮箱
                  <Input name="fromEmail" defaultValue={emailSettings.fromEmail} />
                </Label>
                <Label>
                  接收通知邮箱
                  <Input name="notifyTo" defaultValue={emailSettings.notifyTo} placeholder="admin@example.com" />
                </Label>
                <Label className="mail-settings-wide">
                  通知邮件标题
                  <Input name="subject" defaultValue={emailSettings.subject} />
                </Label>

                <div className="mail-status mail-settings-wide">
                  <span>最近状态：{emailSettings.lastStatus || "尚未发送"}</span>
                  {emailSettings.lastSentAt ? <span>最近测试：{emailSettings.lastSentAt}</span> : null}
                  {emailSettings.lastError ? <strong>{emailSettings.lastError}</strong> : null}
                </div>

                <div className="mail-settings-actions mail-settings-wide">
                  <Button type="submit">保存邮箱服务器</Button>
                </div>
              </form>
              <form action={sendTestEmailAction} className="mail-test-form">
                <Button variant="outline" type="submit">
                  发送测试邮件
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>
    </AdminShell>
  );
}
