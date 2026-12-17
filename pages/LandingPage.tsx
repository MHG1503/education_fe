import React from "react";
import { Link } from "react-router-dom";
import { BookOutlined, CheckCircleFilled, ExperimentOutlined, GlobalOutlined, ReadOutlined, RightOutlined, TeamOutlined, TrophyOutlined } from "@ant-design/icons";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Button from "../components/Button";
import heroImage from "../image/hero-vietnam-classroom.jpg";

const subjects = [
  ["Toán học","Rèn tư duy và phương pháp giải","📐","from-blue-500 to-cyan-400"],
  ["Ngữ văn","Đọc hiểu, nghị luận, cảm thụ","📚","from-rose-500 to-orange-400"],
  ["Tiếng Anh","Từ vựng, ngữ pháp, luyện đề","🔤","from-violet-500 to-indigo-500"],
  ["Vật lý","Hiểu bản chất qua bài tập","⚡","from-amber-500 to-yellow-400"],
  ["Hóa học","Công thức và phản ứng trực quan","🧪","from-emerald-500 to-teal-400"],
  ["Sinh học","Hệ thống kiến thức dễ nhớ","🌱","from-green-600 to-lime-500"],
  ["Lịch sử","Học theo dòng thời gian","🏛️","from-orange-600 to-amber-500"],
  ["Địa lý","Bản đồ, số liệu và thực hành","🌏","from-sky-600 to-blue-500"],
];
const LandingPage:React.FC=()=> <div className="home-page text-slate-800"><Header/><main>
  <section className="home-hero">
    <img src={heroImage} alt="Giáo viên và học sinh Việt Nam học tập trong lớp" className="home-hero__image"/>
    <div className="home-hero__overlay"/><div className="home-container relative z-10 grid min-h-[620px] items-center py-16 lg:grid-cols-[1.05fr_.95fr]">
      <div className="max-w-2xl rounded-[32px] bg-white/94 p-6 shadow-2xl backdrop-blur sm:p-10">
        <span className="home-kicker"><TrophyOutlined/> LEARNOVA · Nền tảng kiểm tra số, khơi nguồn tự học</span>
        <h1>Học chắc kiến thức,<br/><span>vững bước kỳ thi</span></h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">Hệ thống câu hỏi bám sát chương trình Bộ Giáo dục, giúp học sinh luyện tập theo môn, theo lớp và biết rõ phần kiến thức cần cải thiện.</p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row"><Button as={Link} to="/register" size="lg">Bắt đầu học miễn phí <RightOutlined/></Button><Button as={Link} to="/login" size="lg" variant="light">Vào phòng luyện thi</Button></div>
        <div className="mt-7 grid grid-cols-3 gap-3 border-t border-slate-200 pt-6 text-center"><div><b>12+</b><span>Môn học</span></div><div><b>40.000+</b><span>Câu hỏi</span></div><div><b>1–12</b><span>Khối lớp</span></div></div>
      </div>
    </div>
  </section>

  <section id="mon-hoc" className="home-section home-container">
    <div className="home-heading"><span>HỌC THEO CHƯƠNG TRÌNH PHỔ THÔNG</span><h2>Chọn môn em muốn chinh phục</h2><p>Từ kiến thức nền tảng đến luyện đề nâng cao, được sắp xếp rõ ràng theo từng khối lớp.</p></div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{subjects.map(([name,desc,icon,color])=><Link to="/register" key={name} className="subject-tile"><div className={`subject-tile__cover bg-gradient-to-br ${color}`}><span>{icon}</span><div className="subject-tile__pattern"/></div><div className="p-5"><h3>{name}</h3><p>{desc}</p><span>Khám phá môn học <RightOutlined/></span></div></Link>)}</div>
  </section>

  <section id="lo-trinh" className="bg-[#eef8ff] py-20"><div className="home-container grid items-center gap-12 lg:grid-cols-2">
    <div className="home-photo-collage"><img src={heroImage} alt="Học sinh Việt Nam ôn luyện"/><div className="home-photo-collage__small"><img src={heroImage} alt="Thầy cô đồng hành cùng học sinh"/></div><div className="home-photo-badge"><TeamOutlined/><b>Thầy cô đồng hành</b><span>Theo sát từng lớp học</span></div></div>
    <div><div className="home-heading text-left"><span>LỘ TRÌNH DỄ HIỂU</span><h2>Ôn đúng phần yếu, tiến bộ từng ngày</h2><p>Không học lan man. Mỗi kết quả đều được phân tích để giáo viên và học sinh biết bước tiếp theo.</p></div>
      <div className="mt-8 space-y-4">{[[ReadOutlined,"Luyện theo môn và khối lớp","Nội dung bám sát chương trình đang học tại trường."],[CheckCircleFilled,"Làm bài và biết kết quả ngay","Công thức hiển thị rõ, thao tác làm bài tập trung."],[TrophyOutlined,"Theo dõi tiến bộ","Xem điểm số, lịch sử và phần kiến thức cần hỗ trợ."]].map(([Icon,title,desc],i)=><div className="journey-step" key={String(title)}><div>{React.createElement(Icon as React.ComponentType)}</div><span>{i+1}</span><section><h3>{String(title)}</h3><p>{String(desc)}</p></section></div>)}</div>
    </div></div></section>

  <section className="home-section home-container"><div className="home-heading"><span>DÀNH CHO NHÀ TRƯỜNG VÀ THẦY CÔ</span><h2>Một hệ thống, kết nối trọn vẹn dạy và học</h2></div><div className="grid gap-5 md:grid-cols-3">{[[TeamOutlined,"Quản lý lớp học","Phân công giáo viên, thêm học sinh và theo dõi từng lớp."],[ExperimentOutlined,"Soạn câu hỏi dễ dàng","Hỗ trợ công thức Toán, Lý, Hóa cùng import Excel và Word."],[GlobalOutlined,"Tổ chức thi linh hoạt","Tạo đề, giao đúng lớp và tổng hợp kết quả theo bài thi."]].map(([Icon,title,desc])=><article className="benefit-card" key={String(title)}><div>{React.createElement(Icon as React.ComponentType)}</div><h3>{String(title)}</h3><p>{String(desc)}</p><Link to="/register">Tìm hiểu thêm <RightOutlined/></Link></article>)}</div></section>

  <section id="gioi-thieu" className="home-story"><div className="home-container grid items-center gap-10 lg:grid-cols-[.9fr_1.1fr]"><div><span className="home-kicker">CÂU CHUYỆN CỦA CHÚNG TÔI</span><h2>Xây dựng thói quen tự học cho học sinh Việt Nam</h2><p>LEARNOVA hướng đến trải nghiệm gần gũi với trường học Việt Nam: cách gọi quen thuộc, nội dung theo môn – lớp – kỳ thi và công cụ đủ đơn giản để thầy cô nào cũng có thể sử dụng.</p><Button as={Link} to="/register" size="lg">Tham gia ngay</Button></div><div className="home-story__image"><img src={heroImage} alt="Lớp học Việt Nam tích cực"/><div><BookOutlined/><b>Tri thức hôm nay</b><span>Tương lai ngày mai</span></div></div></div></section>
</main><Footer/></div>;
export default LandingPage;
