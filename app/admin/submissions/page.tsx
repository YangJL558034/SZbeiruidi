import { AdminShell } from "@/components/admin/admin-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdmin } from "@/lib/auth";
import { getSubmissions } from "@/lib/db";

export default async function AdminSubmissionsPage() {
  const user = await requireAdmin();
  const submissions = getSubmissions();

  return (
    <AdminShell user={user} current="submissions">
      <section className="admin-page">
        <div className="admin-page-head">
          <div>
            <p className="admin-breadcrumb">你来了 &gt; 留言通知</p>
            <h1>留言通知</h1>
            <p>联系表单留言会保存在 SQLite，启用邮箱服务器后会同步发送通知。</p>
          </div>
        </div>
        <Card className="flat-card">
          <CardHeader><CardTitle>联系表单留言</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>姓名</TableHead>
                  <TableHead>邮箱</TableHead>
                  <TableHead>方案</TableHead>
                  <TableHead>留言</TableHead>
                  <TableHead>邮件通知</TableHead>
                  <TableHead>时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {submissions.map((submission) => (
                  <TableRow key={submission.id}>
                    <TableCell>{submission.first_name} {submission.last_name}</TableCell>
                    <TableCell>{submission.email}</TableCell>
                    <TableCell>{submission.plan || "-"}</TableCell>
                    <TableCell>{submission.message}</TableCell>
                    <TableCell>
                      <span className={`mail-status-pill is-${submission.notification_status || "pending"}`}>
                        {submission.notification_status || "pending"}
                      </span>
                      {submission.notification_error ? <small className="mail-error-text">{submission.notification_error}</small> : null}
                    </TableCell>
                    <TableCell>{submission.created_at}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>
    </AdminShell>
  );
}
