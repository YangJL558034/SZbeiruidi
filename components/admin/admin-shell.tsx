import Link from "next/link";
import type { ReactNode } from "react";
import { BookOpen, Box, Home, LogOut, Mail, MessageSquare, Settings } from "lucide-react";
import { logoutAction } from "@/app/admin/actions";

type AdminSection = "dashboard" | "content" | "navigation" | "settings" | "submissions";

const navItems: Array<{
  label: string;
  description: string;
  href: string;
  match: AdminSection;
  icon: typeof Home;
}> = [
  { label: "数据看板", description: "访客、地区和留言数据", href: "/admin", match: "dashboard", icon: Home },
  { label: "页面内容", description: "修改首页、产品、文章等板块", href: "/admin/content", match: "content", icon: BookOpen },
  { label: "导航栏设置", description: "顶部菜单和页头按钮", href: "/admin/navigation", match: "navigation", icon: Settings },
  { label: "网站设置", description: "横幅、Logo、页脚链接", href: "/admin/settings", match: "settings", icon: Settings },
  { label: "留言管理", description: "查看联系表单留言", href: "/admin/submissions", match: "submissions", icon: MessageSquare },
  { label: "邮箱服务器", description: "配置 SMTP 收通知", href: "/admin/settings#email-settings", match: "settings", icon: Mail },
];

export function AdminShell({
  user,
  current = "dashboard",
  children,
}: {
  user: { name: string; email: string };
  current?: AdminSection;
  children: ReactNode;
}) {
  const displayName = user.name === "Admin" ? "管理员" : user.name || user.email;

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-logo" aria-label="管理后台">
          <span className="admin-logo-mark">
            <Box size={21} />
          </span>
          <strong>管理后台</strong>
        </Link>
        <nav className="admin-nav admin-nav-simple" aria-label="后台导航">
          <div className="admin-nav-group">
            <div className="admin-nav-group-title">
              <span>常用功能</span>
            </div>
            <div className="admin-nav-children">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link className={current === item.match ? "is-active" : ""} href={item.href} key={item.href}>
                    <Icon size={16} />
                    <span>
                      <strong>{item.label}</strong>
                      <small>{item.description}</small>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-title">
            <strong>网站后台</strong>
            <span>只展示当前可用的管理功能</span>
          </div>
          <div className="admin-topbar-actions">
            <div className="admin-user-menu">
              <span className="admin-avatar">管</span>
              <strong>{displayName}</strong>
            </div>
            <form action={logoutAction}>
              <button className="admin-logout" type="submit" title="退出登录" aria-label="退出登录">
                <LogOut size={17} />
              </button>
            </form>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
