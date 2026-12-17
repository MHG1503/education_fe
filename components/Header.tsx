import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MenuOutlined, CloseOutlined } from "@ant-design/icons";
import Button from "./Button";
import BrandMark from "./BrandMark";

const Header: React.FC = () => {
  const location = useLocation(); const navigate = useNavigate(); const [open,setOpen]=useState(false);
  const scrollTo = (id:string) => { const run=()=>document.getElementById(id)?.scrollIntoView({behavior:"smooth"}); if(location.pathname!=="/"){navigate("/");setTimeout(run,100)}else run(); setOpen(false); };
  const nav = <>{[["mon-hoc","Môn học"],["lo-trinh","Lộ trình ôn tập"],["gioi-thieu","Về chúng tôi"]].map(([id,label])=><button key={id} onClick={()=>scrollTo(id)} className="home-nav-link">{label}</button>)}</>;
  return <header className="home-header">
    <div className="home-topline"><div className="home-container flex justify-between"><span>Học thật • Thi thật • Tiến bộ mỗi ngày</span><span className="hidden sm:inline">Hỗ trợ: 1900 123 456</span></div></div>
    <div className="home-container flex h-20 items-center justify-between gap-4">
      <Link to="/" className="flex items-center gap-3"><BrandMark className="h-12 w-12"/><div><b className="block text-xl text-[#12325b]">LEARNOVA</b><small className="text-slate-500">Nền tảng kiểm tra số, khơi nguồn tự học</small></div></Link>
      <nav className="hidden items-center gap-7 lg:flex">{nav}</nav>
      <div className="hidden items-center gap-2 sm:flex"><Button as={Link} to="/login" variant="ghost">Đăng nhập</Button><Button as={Link} to="/register">Đăng ký miễn phí</Button></div>
      <button type="button" className="rounded-xl border border-slate-200 p-2.5 lg:hidden" onClick={()=>setOpen(!open)} aria-expanded={open} aria-label={open?"Đóng menu":"Mở menu"}>{open?<CloseOutlined/>:<MenuOutlined/>}</button>
    </div>
    {open&&<div className="border-t bg-white p-4 lg:hidden"><nav className="flex flex-col items-stretch gap-2">{nav}<Button as={Link} to="/login" variant="light">Đăng nhập</Button><Button as={Link} to="/register">Đăng ký miễn phí</Button></nav></div>}
  </header>;
};
export default Header;
