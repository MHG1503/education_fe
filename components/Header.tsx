import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Button from "./Button";

const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleScrollTo = (id: string) => {
    // Function to perform the scroll
    const scroll = () => {
      const element = document.getElementById(id);
      element?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    // If not on the homepage, navigate first, then scroll.
    if (location.pathname !== "/") {
      navigate("/");
      // Use a timeout to ensure the DOM has updated after navigation
      setTimeout(scroll, 100);
    } else {
      // If already on the homepage, just scroll
      scroll();
    }
  };

  return (
    <header className="bg-white/80 backdrop-blur-lg shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Link to="/" className="flex items-center space-x-3">
          <img
            src="/image/logo.jpg"
            alt="Logo Luyện Thi"
            className="w-8 h-8 object-contain"
          />
          <span className="text-xl font-bold text-slate-800">Luyện Thi</span>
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
            className="text-gray-600 hover:text-sky-600 transition-colors duration-300 bg-transparent border-none cursor-pointer p-0 font-sans text-base"
            style={{ fontFamily: "'Inter', sans-serif" }}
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
          <Button
            as={Link}
            to="/login"
            variant="ghost"
            size="md"
            className="py-2.5 px-5 font-medium"
          >
            Đăng nhập
          </Button>
          <Button
            as={Link}
            to="/register"
            size="md"
            className="rounded-full py-2.5 px-5 font-medium"
          >
            Đăng ký
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
