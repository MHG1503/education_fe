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
      </div>
    </header>
  );
};
export default Header;
