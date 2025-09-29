import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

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

const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const handleScrollTo = (id: string) => {
    const scroll = () => {
      const element = document.getElementById(id);
      element?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(scroll, 100);
    } else {
      scroll();
    }
  };
  return (
    <header className="bg-white/80 backdrop-blur-lg shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Link to="/" className="flex items-center space-x-3">
          <Logo />
          <span className="text-xl font-bold text-slate-800">
            Trắc nghiêm Online
          </span>
        </Link>
        <nav className="hidden md:flex items-center space-x-8">
          <Link
            to="/"
            className="text-gray-600 hover:text-sky-600 transition-colors duration-300"
          >
            Trang chủ
          </Link>
          <button
            onClick={() => handleScrollTo("gioi-thieu")}
            className="text-gray-600 hover:text-sky-600 transition-colors duration-300"
          >
            Giới thiệu
          </button>
          <a
            href="#"
            className="text-gray-600 hover:text-sky-600 transition-colors duration-300"
          >
            Khóa học
          </a>
          <a
            href="#"
            className="text-gray-600 hover:text-sky-600 transition-colors duration-300"
          >
            Liên hệ
          </a>
        </nav>
        <div className="flex items-center space-x-4">
          <Link
            to="/login"
            className="text-gray-600 hover:text-sky-600 font-medium transition-colors duration-300"
          >
            Đăng nhập
          </Link>
          <Link
            to="/register"
            className="bg-sky-600 text-white px-5 py-2.5 rounded-full hover:bg-sky-700 hover:shadow-sky-500/30 transform hover:-translate-y-0.5 transition-all duration-300 font-medium"
          >
            Đăng kí
          </Link>
        </div>
      </div>
    </header>
  );
};
export default Header;
