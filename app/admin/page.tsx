import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/auth";
import { getAnalyticsSummary, getEmailSettings, getSubmissions } from "@/lib/db";
import { BarChart3, Mail, MousePointerClick, Users } from "lucide-react";

export default async function AdminDashboardPage() {
  const user = await requireAdmin();
  const analytics = getAnalyticsSummary();
  const emailSettings = getEmailSettings();
  const submissions = getSubmissions();
  const maxDaily = Math.max(1, ...analytics.daily.map((item) => item.count));
  const chartWidth = 760;
  const chartHeight = 260;
  const chartTop = 18;
  const chartBottom = 226;
  const chartLeft = 48;
  const chartRight = 732;
  const points = analytics.daily.map((item, index) => {
    const x = chartLeft + (index / Math.max(1, analytics.daily.length - 1)) * (chartRight - chartLeft);
    const y = chartBottom - (item.count / maxDaily) * (chartBottom - chartTop);
    return { ...item, x, y };
  });
  const linePoints = points.map((point) => `${point.x},${point.y}`).join(" ");
  const areaPath = points.length
    ? `M ${points[0].x} ${chartBottom} L ${points.map((point) => `${point.x} ${point.y}`).join(" L ")} L ${points[points.length - 1].x} ${chartBottom} Z`
    : "";
  const metricCards = [
    { label: "去重访客", value: analytics.uniqueVisitors || analytics.totalVisits, hint: "按访问 IP 去重", tone: "blue", icon: Users },
    { label: "留言总数", value: analytics.submissions, hint: "来自联系表单", tone: "green", icon: Mail },
    { label: "今日访问", value: analytics.todayVisits, hint: "今天真实访问记录", tone: "orange", icon: MousePointerClick },
    { label: "访问次数", value: analytics.totalVisits, hint: "累计页面访问", tone: "purple", icon: BarChart3 },
  ];
  const regionColors = ["#2f7cf6", "#30bf63", "#ff9f22", "#6766db", "#38bdf8"];
  const topRegions = analytics.regions.slice(0, 5);
  const regionTotal = Math.max(1, topRegions.reduce((sum, region) => sum + region.count, 0));
  let regionStart = 0;
  const donutStops = topRegions
    .map((region, index) => {
      const start = regionStart;
      const end = start + (region.count / regionTotal) * 100;
      regionStart = end;
      return `${regionColors[index % regionColors.length]} ${start}% ${end}%`;
    })
    .join(", ");
  const latestMessages = submissions.slice(0, 5).map((submission) => {
    const status =
      submission.notification_status === "sent"
        ? "已通知"
        : submission.notification_status === "failed"
          ? "通知失败"
          : "待通知";
    const statusClass =
      submission.notification_status === "sent"
        ? "is-success"
        : submission.notification_status === "failed"
          ? "is-warning"
          : "is-info";
    return {
      id: `MSG${String(submission.id).padStart(8, "0")}`,
      name: `${submission.first_name} ${submission.last_name}`.trim() || "访客",
      email: submission.email,
      status,
      statusClass,
      time: submission.created_at.replace("T", " ").slice(0, 19),
    };
  });
  const notices = [
    ["系统将于 5月20日 00:00-02:00 进行维护升级", "05-14"],
    ["新增功能：数据导出支持自定义字段", "05-13"],
    ["修复已知问题，提升系统稳定性", "05-12"],
    ["系统安全更新提醒", "05-11"],
    ["新增用户操作日志审计功能", "05-10"],
  ];

  return (
    <AdminShell user={user} current="dashboard">
      <section className="admin-page">
        <div className="admin-page-head">
          <div>
            <h1>首页</h1>
          </div>
        </div>

        <div className="dashboard-metrics">
          {metricCards.map((card) => {
            const Icon = card.icon;
            return (
            <article className={`metric-card is-${card.tone}`} key={card.label}>
              <div className="metric-icon">
                <Icon size={30} />
              </div>
              <div>
                <span>{card.label}</span>
                <strong>{typeof card.value === "number" ? card.value.toLocaleString("zh-CN") : card.value}</strong>
                <p>{card.hint}</p>
              </div>
            </article>
            );
          })}
        </div>

        <div className="dashboard-main-grid">
          <article className="dashboard-panel trend-panel">
            <div className="flat-card-head">
              <h2>访问趋势</h2>
              <div className="chart-tabs">
                <button type="button">今日</button>
                <button className="is-active" type="button">近7天</button>
                <button type="button">近30天</button>
                <button type="button">日历</button>
              </div>
            </div>
            <svg className="line-chart" viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img" aria-label="访问趋势折线图">
              <defs>
                <linearGradient id="visitFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#2f7cf6" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#2f7cf6" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
                <g key={ratio}>
                  <line x1={chartLeft} x2={chartRight} y1={chartBottom - ratio * (chartBottom - chartTop)} y2={chartBottom - ratio * (chartBottom - chartTop)} />
                  <text x="0" y={chartBottom - ratio * (chartBottom - chartTop) + 4}>
                    {Math.round(maxDaily * ratio).toLocaleString("zh-CN")}
                  </text>
                </g>
              ))}
              <path d={areaPath} />
              <polyline points={linePoints} />
              {points.map((point) => (
                <circle cx={point.x} cy={point.y} key={point.date} r="4" />
              ))}
              {points.map((point, index) => (
                index % 2 === 0 ? (
                  <text className="x-label" x={point.x} y="252" key={`label-${point.date}`}>
                    {point.label}
                  </text>
                ) : null
              ))}
            </svg>
          </article>

          <article className="dashboard-panel donut-panel">
            <div className="flat-card-head">
              <h2>地区访客占比</h2>
            </div>
            <div className="donut-layout">
              <div className="donut-chart" style={{ background: `conic-gradient(${donutStops || "#2f7cf6 0% 100%"})` }}>
                <div>
                  <span>总访问数</span>
                  <strong>{analytics.totalVisits.toLocaleString("zh-CN")}</strong>
                </div>
              </div>
              <div className="donut-legend">
                {topRegions.map((region, index) => (
                  <div key={region.label}>
                    <i style={{ background: regionColors[index % regionColors.length] }} />
                    <span>{region.label}</span>
                    <strong>{((region.count / regionTotal) * 100).toFixed(1)}%</strong>
                  </div>
                ))}
              </div>
            </div>
          </article>

          <article className="dashboard-panel orders-panel">
            <div className="flat-card-head">
              <h2>最新留言</h2>
              <a href="/admin/submissions">查看更多</a>
            </div>
            <table className="orders-table">
              <thead>
                <tr>
                  <th>留言编号</th>
                  <th>访客</th>
                  <th>邮箱</th>
                  <th>留言时间</th>
                  <th>通知状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {latestMessages.length > 0 ? latestMessages.map((message) => (
                  <tr key={message.id}>
                    <td>{message.id}</td>
                    <td>{message.name}</td>
                    <td>{message.email}</td>
                    <td>{message.time}</td>
                    <td><span className={`order-status ${message.statusClass}`}>{message.status}</span></td>
                    <td><a href="/admin/submissions">详情</a></td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={6}>还没有留言数据。</td>
                  </tr>
                )}
              </tbody>
            </table>
          </article>

          <article className="dashboard-panel notice-panel">
            <div className="flat-card-head">
              <h2>系统公告</h2>
              <a href="/admin/content">查看更多</a>
            </div>
            <ul className="notice-list">
              {notices.map(([text, date], index) => (
                <li key={text}>
                  <span className={index % 2 === 0 ? "is-blue" : "is-green"} />
                  <p>{text}</p>
                  <time>{date}</time>
                </li>
              ))}
            </ul>
            <div className="mail-mini-status">
              邮箱通知：{emailSettings.enabled ? `已启用，接收 ${emailSettings.notifyTo}` : "未启用，可在全局设置配置 SMTP"}
            </div>
          </article>
        </div>
      </section>
    </AdminShell>
  );
}
