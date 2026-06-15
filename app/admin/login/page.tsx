import { redirect } from "next/navigation";
import { Box, ChevronDown, Eye, Lock, Moon, ShieldCheck, Sun, User } from "lucide-react";
import { loginAction } from "@/app/admin/actions";
import { getCurrentUser } from "@/lib/auth";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/admin");
  const params = await searchParams;

  return (
    <main className="admin-login modern-login-page">
      <section className="modern-login-hero" aria-label="管理后台系统">
        <div className="modern-login-logo">
          <span>
            <Box size={22} />
          </span>
          <strong>管理后台系统</strong>
        </div>
        <div className="modern-login-copy">
          <h1>管理后台系统</h1>
          <p>高效 · 稳定 · 安全 · 智能</p>
          <i />
        </div>
        <div className="modern-login-building" />
        <p className="modern-login-copyright">© 2024 管理后台系统 版权所有</p>
      </section>

      <section className="modern-login-main">
        <div className="modern-login-tools" aria-label="页面工具">
          <div className="modern-theme-toggle">
            <Sun size={15} />
            <Moon size={15} />
          </div>
          <button type="button">
            简体中文
            <ChevronDown size={16} />
          </button>
        </div>

        <form action={loginAction} className="modern-login-card">
          <h2>欢迎登录</h2>
          <p>请输入账号和密码登录系统</p>

          <label className="modern-login-field">
            <User size={20} />
            <input name="email" placeholder="请输入用户名/账号" autoComplete="username" required />
          </label>
          <label className="modern-login-field">
            <Lock size={20} />
            <input name="password" type="password" placeholder="请输入密码" autoComplete="current-password" required />
            <Eye size={19} />
          </label>

          <div className="modern-login-options">
            <label>
              <input name="remember" type="checkbox" defaultChecked />
              <span>记住我</span>
            </label>
            <a href="#forgot">忘记密码?</a>
          </div>

          {params.error ? <span className="modern-login-error">用户名或密码不正确。</span> : null}

          <button className="modern-login-submit" type="submit">
            登录
          </button>

          <div className="modern-login-divider">
            <span />
            <em>其他登录方式</em>
            <span />
          </div>

          <button className="modern-sso" type="button">
            <ShieldCheck size={26} />
          </button>
          <small>SSO 单点登录</small>
        </form>
      </section>
    </main>
  );
}
