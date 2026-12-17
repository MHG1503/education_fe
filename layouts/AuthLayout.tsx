import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeftOutlined } from "@ant-design/icons";
import CanvasBackground from "../components/CanvasBackground";
import BrandMark from "../components/BrandMark";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footerText: string;
  footerLinkText: string;
  footerTo: string;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ title, subtitle, children, footerText, footerLinkText, footerTo }) => (
  <div className="auth-shell relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8 sm:px-6">
    <CanvasBackground />
    <div className="auth-orb auth-orb-one" />
    <div className="auth-orb auth-orb-two" />
    <main className="relative z-10 w-full max-w-[500px] rounded-[28px] border border-white/70 bg-white/95 p-6 shadow-[0_32px_90px_rgba(15,23,42,.25)] backdrop-blur-xl fade-in-up sm:p-10">
      <div className="text-center">
        <Link to="/" className="mx-auto mb-7 flex w-fit items-center gap-3 text-slate-900! no-underline">
          <BrandMark />
          <span className="text-xl font-extrabold tracking-tight">LEARNOVA</span>
        </Link>
        <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-[.16em] text-blue-700">Cổng học tập trực tuyến</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500 sm:text-base">{subtitle}</p>
      </div>
      <div className="mt-8">{children}</div>
      {(footerText || footerLinkText) && <p className="mt-7 text-center text-sm text-slate-500">{footerText}{" "}<Link to={footerTo} className="font-bold text-blue-600! hover:text-blue-700!">{footerLinkText}</Link></p>}
      <p className="mt-4 text-center text-sm text-slate-400"><Link to="/" className="inline-flex items-center gap-2 hover:text-slate-700"><ArrowLeftOutlined /> Quay về trang chủ</Link></p>
    </main>
  </div>
);

export default AuthLayout;
