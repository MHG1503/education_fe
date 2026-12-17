import React, { useState, useEffect } from "react";
import {
  NavLink,
  Outlet,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import apiService from "../services/api";
import BrandMark from "../components/BrandMark";

// ✅ Định nghĩa User cứng trong file này
interface User {
  id?: number;
  username: string;
  role: string;
}

interface NavLinkItem {
  to: string;
  icon: React.ReactNode;
  text: string;
  end?: boolean;
  group?: string;
}

interface DashboardLayoutProps {
  basePath: string;
  navLinks: NavLinkItem[];
  profileLink: NavLinkItem;
  pageTitles: { [key: string]: string };
  contextBadge?: {
    label: string;
    value: string;
    pending?: boolean;
  };
}

const SidebarLink: React.FC<{
  to: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  end?: boolean;
}> = ({ to, icon, children, end }) => (
  <NavLink
    to={to}
    end={end}
    className={({ isActive }) =>
      `dashboard-nav-link flex items-center px-4 py-3 text-sky-100/80 transition-all duration-200 hover:bg-white/10 hover:text-white rounded-xl ${
        isActive ? "dashboard-nav-link--active bg-white/15 text-white shadow-sm" : ""
      }`
    }
  >
    {icon}
    <span className="mx-4 font-medium">{children}</span>
  </NavLink>
);

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  basePath,
  navLinks,
  profileLink,
  pageTitles,
  contextBadge,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) setUser(JSON.parse(storedUser));
  }, [basePath]);

  useEffect(() => setIsSidebarOpen(false), [location.pathname]);

  useEffect(() => {
    const activeGroup = navLinks.find((link) => link.group && location.pathname.startsWith(link.to))?.group;
    if (activeGroup) setOpenGroups((current) => ({ ...current, [activeGroup]: true }));
  }, [location.pathname, navLinks]);

  const handleLogout = () => {
    apiService.auth.logout();
    navigate("/login");
  };

  const getTitle = (pathname: string): string => {
    const relativePath = pathname.substring(basePath.length).replace(/^\//, "");
    const pathSegments = relativePath.split("/").filter(Boolean);

    // Check for specific nested routes first
    if (pathSegments[0] === "exams" && pathSegments[1] === "create") {
      return pageTitles["exams/create"] || "Tạo đề kiểm tra";
    }

    const primaryPath = pathSegments[0] || "index";

    if (primaryPath === "quiz" && pathSegments[1]) {
      return pageTitles["quiz"] || "Làm bài kiểm tra";
    }
    if (primaryPath === "exams" && pathSegments[1]) {
      return pageTitles["exams"] || "Ngân hàng câu hỏi";
    }

    return pageTitles[primaryPath] || pageTitles["index"] || "Trang chủ";
  };

  const title = getTitle(location.pathname);

  const avatarInitial = (user?.username || (basePath.includes("student") ? "S" : "T"))
    .trim()
    .charAt(0)
    .toLocaleUpperCase("vi-VN");

  return (
    <div className="dashboard-shell viet-page flex min-h-screen bg-amber-50/40">
      {isSidebarOpen && (
        <button aria-label="Đóng menu" className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-sm lg:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}
      <aside className={`dashboard-sidebar fixed inset-y-0 left-0 z-40 flex w-72 flex-col overflow-y-auto bg-gradient-to-b from-[#12325b] via-[#174a78] to-[#0e2b4b] text-white shadow-2xl transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-20 items-center justify-between border-b border-slate-700 px-5 lg:justify-center">
          <Link to={basePath} className="flex items-center text-blue-600!">
            <BrandMark className="h-9 w-9 rounded-xl" />
            <span className="ml-3 text-xl font-black tracking-wide">LEARNOVA</span>
          </Link>
          <button className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 lg:hidden" onClick={() => setIsSidebarOpen(false)} aria-label="Đóng menu">✕</button>
        </div>

        <nav className="flex-1 space-y-2 px-4 py-6">
          {contextBadge && <div className={`mb-5 rounded-2xl border p-4 ${contextBadge.pending ? "border-amber-300/30 bg-amber-300/10" : "border-sky-300/30 bg-sky-300/10"}`}>
            <p className={`text-[11px] font-bold uppercase tracking-[.16em] ${contextBadge.pending ? "text-amber-200" : "text-sky-200"}`}>{contextBadge.label}</p>
            <p className="mt-1 break-words text-sm font-extrabold leading-5 text-white" title={contextBadge.value}>{contextBadge.value}</p>
          </div>}
          {navLinks.filter((link) => !link.group).map((link) => <SidebarLink key={link.to} to={link.to} icon={link.icon} end={link.end}>{link.text}</SidebarLink>)}
          {Array.from(new Set(navLinks.flatMap((link) => link.group ? [link.group] : []))).map((group) => {
            const links = navLinks.filter((link) => link.group === group);
            const isActive = links.some((link) => location.pathname.startsWith(link.to));
            const isOpen = openGroups[group] ?? isActive;
            return <div key={group} className="pt-1">
              <button type="button" onClick={() => setOpenGroups((current) => ({ ...current, [group]: !isOpen }))} className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-bold tracking-wide text-white transition-all duration-200 ${isActive ? "bg-white/10" : "hover:bg-white/5"}`} aria-expanded={isOpen}>
                <span>{group}</span>
                <svg className={`h-4 w-4 shrink-0 transition-transform duration-300 ease-out ${isOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m6 9 6 6 6-6" /></svg>
              </button>
              <div className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                <div className="overflow-hidden"><div className="ml-4 mt-1 space-y-1 border-l border-slate-700/80 pl-2 pb-1">
                  {links.map((link) => <SidebarLink key={link.to} to={link.to} icon={link.icon} end={link.end}>{link.text}</SidebarLink>)}
                </div></div>
              </div>
            </div>;
          })}
        </nav>

        <div className="px-4 py-6 mt-auto border-t border-slate-700">
          <SidebarLink to={profileLink.to} icon={profileLink.icon}>
            {profileLink.text}
          </SidebarLink>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="dashboard-header sticky top-0 z-20 flex h-20 items-center justify-between border-b border-white/70 bg-white/85 px-4 shadow-[0_8px_30px_rgb(15_23_42/0.04)] backdrop-blur-xl md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button className="rounded-xl border border-slate-200 p-2.5 text-slate-700 hover:bg-slate-100 lg:hidden" onClick={() => setIsSidebarOpen(true)} aria-label="Mở menu">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wider text-sky-700">Cổng học tập trực tuyến</p><h1 className="truncate text-lg font-bold text-slate-800 md:text-2xl">{title}</h1></div>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            {contextBadge && <div className={`hidden rounded-xl border px-3 py-2 text-right xl:block ${contextBadge.pending ? "border-amber-200 bg-amber-50" : "border-sky-200 bg-sky-50"}`}><p className={`text-[10px] font-bold uppercase tracking-wider ${contextBadge.pending ? "text-amber-700" : "text-sky-700"}`}>{contextBadge.label}</p><p className="max-w-52 truncate text-sm font-extrabold text-slate-800">{contextBadge.value}</p></div>}
            {basePath.includes("teacher") && <div className="hidden text-right xl:block"><p className="text-sm font-bold text-slate-700">Không gian quản trị LEARNOVA</p><p className="text-xs text-slate-500">Năm học 2026–2027 · Học kỳ I</p></div>}
            <Link
              to={profileLink.to}
              className="flex items-center space-x-2 text-blue-600! hover:text-blue-500!"
            >
              <span className="hidden text-sm md:block">Xin chào, <strong>{user?.username}</strong></span>
              <span
                className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br text-sm font-black text-white shadow-md ring-2 ring-white ${basePath.includes("student") ? "from-sky-500 to-blue-700" : "from-indigo-500 to-violet-700"}`}
                aria-label={`Ảnh đại diện của ${user?.username || "người dùng"}`}
              >
                {avatarInitial}
              </span>
            </Link>
            <button
              type="button"
              aria-label="Đăng xuất"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg><span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </header>

        <main className="dashboard-content flex-1 overflow-x-hidden bg-transparent p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
