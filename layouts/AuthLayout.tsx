import React from "react";
import { Link } from "react-router-dom";
import CanvasBackground from "../components/CanvasBackground";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footerText: string;
  footerLinkText: string;
  footerTo: string;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({
  title,
  subtitle,
  children,
  footerText,
  footerLinkText,
  footerTo,
}) => {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 overflow-hidden">
      <CanvasBackground />
      <div className="relative z-10 w-full max-w-md p-8 space-y-6 bg-slate-800/50 backdrop-blur-md rounded-2xl shadow-2xl text-white fade-in-up">
        <div className="text-center">
          <h2 className="text-3xl font-bold">{title}</h2>
          <p className="text-gray-300 mt-2">{subtitle}</p>
        </div>

        {children}

        <p className="mt-6 text-center text-sm text-gray-300">
          {footerText}{" "}
          <Link
            to={footerTo}
            className="font-medium text-sky-400 hover:underline"
          >
            {footerLinkText}
          </Link>
        </p>
        <p className="text-center text-sm text-gray-400">
          <Link to="/" className="hover:underline">
            Quay về trang chủ
          </Link>
        </p>
      </div>
    </div>
  );
};

export default AuthLayout;
