import React, { useState, useEffect } from "react";
import {
  NavLink,
  Outlet,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

// ✅ Định nghĩa User cứng trong file này
interface User {
  id: number;
  username: string;
  role: "student" | "teacher";
}

interface NavLinkItem {
  to: string;
  icon: React.ReactNode;
  text: string;
  end?: boolean;
}

interface DashboardLayoutProps {
  basePath: string;
  navLinks: NavLinkItem[];
  profileLink: NavLinkItem;
  pageTitles: { [key: string]: string };
}

const Logo = () => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M6 2L26 2C29.3137 2 32 4.68629 32 8V24C32 27.3137 29.3137 30 26 30H6C2.68629 30 0 27.3137 0 24V8C0 4.68629 2.68629 2 6 2Z"
      fill="url(#paint0_linear_10_2)"
    />
    <path d="M10 22V10L16 14L22 10V22L16 18L10 22Z" fill="white" />
    <defs>
      <linearGradient
        id="paint0_linear_10_2"
        x1="0"
        y1="0"
        x2="32"
        y2="32"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#38bdf8" />
        <stop offset="1" stopColor="#312e81" />
      </linearGradient>
    </defs>
  </svg>
);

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
      `flex items-center px-4 py-3 text-gray-300 transition-colors duration-200 hover:bg-slate-700 hover:text-white rounded-lg ${
        isActive ? "bg-slate-700 text-white" : ""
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
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      // ✅ Nếu chưa có user trong localStorage thì tạo user mặc định
      const defaultUser: User = {
        id: 1,
        username: basePath.includes("student")
          ? "student_demo"
          : "teacher_demo",
        role: basePath.includes("student") ? "student" : "teacher",
      };
      setUser(defaultUser);
      localStorage.setItem("user", JSON.stringify(defaultUser));
    }
  }, [basePath]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("authToken");
    navigate("/login");
  };

  const getTitle = (pathname: string): string => {
    const relativePath = pathname.substring(basePath.length).replace(/^\//, "");
    const pathSegments = relativePath.split("/").filter(Boolean);

    // Check for specific nested routes first
    if (pathSegments[0] === "exams" && pathSegments[1] === "create") {
      return pageTitles["exams/create"] || "Quản lý Bài thi";
    }

    const primaryPath = pathSegments[0] || "index";

    if (primaryPath === "quiz" && pathSegments[1]) {
      return pageTitles["quiz"] || "Làm bài kiểm tra";
    }
    if (primaryPath === "exams" && pathSegments[1]) {
      return pageTitles["exams"] || "Ngân hàng câu hỏi";
    }

    return pageTitles[primaryPath] || pageTitles["index"] || "Dashboard";
  };

  const title = getTitle(location.pathname);

  const avatarUrl = basePath.includes("student")
    ? `https://ui-avatars.com/api/?name=${encodeURIComponent(
        user?.username || "S"
      )}&background=0284c7&color=fff&size=150`
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(
        user?.username || "T"
      )}&background=4338ca&color=fff&size=150`;

  return (
    <div className="flex h-screen bg-slate-100">
      <aside className="flex flex-col w-64 bg-slate-800 text-white overflow-y-auto">
        <div className="flex items-center justify-center h-20 border-b border-slate-700">
          <Link to={basePath} className="flex items-center">
            <Logo />
            <span className="ml-3 text-xl font-bold">Luyện Thi</span>
          </Link>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navLinks.map((link) => (
            <SidebarLink
              key={link.to}
              to={link.to}
              icon={link.icon}
              end={link.end}
            >
              {link.text}
            </SidebarLink>
          ))}
        </nav>

        <div className="px-4 py-6 mt-auto border-t border-slate-700">
          <SidebarLink to={profileLink.to} icon={profileLink.icon}>
            {profileLink.text}
          </SidebarLink>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex justify-between items-center p-4 bg-white border-b">
          <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
          <div className="flex items-center space-x-4">
            <Link
              to={profileLink.to}
              className="flex items-center space-x-2 text-slate-600 hover:text-sky-600"
            >
              <span>Chào, {user?.username}</span>
              <img
                className="w-10 h-10 rounded-full object-cover"
                src={avatarUrl}
                alt="User Avatar"
              />
            </Link>
            <button
              onClick={handleLogout}
              className="text-sm text-gray-600 hover:text-sky-600"
            >
              Đăng xuất
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-100 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
