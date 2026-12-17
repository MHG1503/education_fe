import React from "react";
import { Link } from "react-router-dom";
import { MailOutlined, PhoneOutlined } from "@ant-design/icons";

const sections = [["gioi-thieu", "Giới thiệu"], ["mon-hoc", "Môn học"], ["lo-trinh", "Lộ trình ôn tập"]];
const linkClass = "text-slate-300! transition-colors duration-300 hover:text-sky-400!";
const headingClass = "mb-4 font-semibold tracking-wide text-slate-100";

const Footer: React.FC = () => (
  <footer className="bg-slate-800 text-slate-300">
    <div className="home-container py-12">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="mb-4 text-xl font-bold text-white">LEARNOVA</h3>
          <p>Nền tảng kiểm tra số, khơi nguồn tự học cho học sinh Việt Nam.</p>
          <p className="mt-4"><strong>Hotline:</strong> 1900 123 456</p>
          <p><strong>Email:</strong> support@learnova.vn</p>
        </div>
        <nav aria-label="Về chúng tôi">
          <h4 className={headingClass}>Về chúng tôi</h4>
          <ul className="space-y-3">
            {sections.map(([id, label]) => (
              <li key={id}><button type="button" className="transition-colors duration-300 hover:text-sky-400" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })}>{label}</button></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Hỗ trợ">
          <h4 className={headingClass}>Hỗ trợ</h4>
          <ul className="space-y-3">
            <li><Link to="/login" className={linkClass}>Đăng nhập</Link></li>
            <li><Link to="/register" className={linkClass}>Đăng ký học sinh</Link></li>
            <li><a href="mailto:support@learnova.vn" className={linkClass}>Liên hệ</a></li>
          </ul>
        </nav>
        <div>
          <h4 className={headingClass}>Kết nối với chúng tôi</h4>
          <div className="flex gap-4 text-2xl">
            <a href="tel:1900123456" aria-label="Gọi hotline" className={linkClass}><PhoneOutlined /></a>
            <a href="mailto:support@learnova.vn" aria-label="Gửi email" className={linkClass}><MailOutlined /></a>
          </div>
        </div>
      </div>
      <div className="mt-10 border-t border-slate-700 pt-8 text-center text-slate-400">
        <p>&copy; 2026 LEARNOVA. Bảo lưu mọi quyền.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
