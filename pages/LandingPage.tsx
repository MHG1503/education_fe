import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import FeatureCard from "../components/landing/FeatureCard";
import AboutFeature from "../components/landing/AboutFeature";
import DetailedFeatureItem from "../components/landing/DetailedFeatureItem";
import StatItem from "../components/landing/StatItem";
import Button from "../components/Button";

const LandingPage: React.FC = () => {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = document.querySelectorAll(".scroll-fade-in");
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="bg-gradient-to-b from-sky-100 to-white text-gray-800">
      <Header />

      <main>
        {/* Hero Section */}
        <section className="pt-20">
          <div className="container mx-auto px-6 text-center pb-16">
            <div className="max-w-3xl mx-auto">
              <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 mb-6 leading-tight opacity-0 fade-in-up">
                Nền tảng học và thi trắc nghiệm toàn diện
              </h1>
              <p className="text-lg text-gray-600 mb-10 opacity-0 fade-in-up delay-1">
                Luyện tập hàng ngàn câu hỏi, tham gia các kỳ thi thử và nhận
                phân tích chi tiết để chinh phục mọi kỳ thi.
              </p>
              <Button
                as={Link}
                to="/register"
                size="lg"
                className="rounded-full shadow-lg hover:shadow-xl opacity-0 fade-in-up delay-2"
              >
                Bắt đầu miễn phí
              </Button>
            </div>
          </div>
          <div className="opacity-0 fade-in-up delay-3">
            <img
              src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1920&auto=format&fit=crop"
              alt="Học sinh đang học trực tuyến"
              className="w-full h-[500px] object-cover"
            />
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 relative">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 opacity-0 fade-in-up">
                Tại sao chọn chúng tôi?
              </h2>
              <p className="text-lg text-gray-600 mt-3 max-w-2xl mx-auto opacity-0 fade-in-up delay-1">
                Các tính năng vượt trội giúp bạn học tập hiệu quả hơn.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <FeatureCard
                delay="delay-2"
                icon={
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                    />
                  </svg>
                }
                title="Ngân hàng câu hỏi đa dạng"
                description="Hàng ngàn câu hỏi được biên soạn kỹ lưỡng, bám sát chương trình học của Bộ Giáo dục."
              />
              <FeatureCard
                delay="delay-3"
                icon={
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                }
                title="Báo cáo học tập chi tiết"
                description="Phân tích điểm mạnh, điểm yếu sau mỗi bài kiểm tra, giúp bạn xác định lộ trình học tập phù hợp."
              />
              <FeatureCard
                delay="delay-4"
                icon={
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                }
                title="Tổ chức thi linh hoạt"
                description="Giáo viên có thể dễ dàng tạo và quản lý các kỳ thi, theo dõi tiến độ của học sinh."
              />
            </div>
          </div>
        </section>

        {/* Detailed Features Section */}
        <section className="py-24">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 scroll-fade-in">
                Khám phá các tính năng ưu việt
              </h2>
              <p className="text-lg text-gray-600 mt-3 max-w-3xl mx-auto scroll-fade-in transition-delay-200">
                Công cụ mạnh mẽ được thiết kế để tối ưu hóa quá trình học tập và
                ôn luyện của bạn.
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              {/* Tự học Card */}
              <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100 h-full scroll-fade-in transition-delay-200">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-7 w-7"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                      />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800">Tự học</h3>
                </div>
                <ul className="space-y-4">
                  <DetailedFeatureItem
                    title="+10.000 video bài giảng"
                    description="Bao phủ toàn bộ các môn học từ lớp 1 – 12"
                  />
                  <DetailedFeatureItem
                    title="+50.000 Flashcard"
                    description="Ứng dụng công nghệ giúp tăng hứng thú và khả năng ghi nhớ"
                  />
                  <DetailedFeatureItem
                    title="+500 Thí nghiệm ảo"
                    description="Ứng dụng thực tiễn vào bài học, giúp hiểu sâu bản chất kiến thức"
                  />
                </ul>
              </div>
              {/* Luyện tập Card */}
              <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100 h-full scroll-fade-in transition-delay-400">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-7 w-7"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800">
                    Luyện tập
                  </h3>
                </div>
                <ul className="space-y-4">
                  <DetailedFeatureItem
                    title="+300.000 câu hỏi"
                    description="Sắp xếp khoa học từ dễ đến khó theo từng mạch nội dung"
                  />
                  <DetailedFeatureItem
                    title="+12.000 đề kiểm tra"
                    description="Bám sát đề thi thực tế, giúp chuẩn bị tốt nhất trước mỗi kì thi"
                  />
                  <DetailedFeatureItem
                    title="Phòng luyện thi ĐGNL"
                    description="Cung cấp phòng luyện cho kì thi ĐGNL của ĐHQG Hà Nội và TP.HCM"
                  />
                </ul>
              </div>
              {/* Trí tuệ nhân tạo Card */}
              <div
                className="bg-white p-8 rounded-xl shadow-md border border-gray-100 h-full scroll-fade-in transition-delay-200"
                style={{ transitionDelay: "600ms" }}
              >
                <div className="flex items-center space-x-4 mb-6">
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-7 w-7"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800">
                    Trí tuệ nhân tạo
                  </h3>
                </div>
                <ul className="space-y-4">
                  <DetailedFeatureItem
                    title="Adaptive Engine"
                    description="Gợi ý nội dung học/luyện tập phù hợp với năng lực từng người học"
                  />
                  <DetailedFeatureItem
                    title="Speak & Writing AI"
                    description="Chấm bài luyện nói và viết tiếng Anh tương đương giáo viên thật"
                  />
                  <DetailedFeatureItem
                    title="Trợ lý ảo"
                    description="Trợ lý AI hỗ trợ giải đáp thắc mắc của học sinh trong quá trình học"
                  />
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-24">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 scroll-fade-in">
                Những Con Số Biết Nói
              </h2>
              <p className="text-lg text-gray-600 mt-3 max-w-2xl mx-auto scroll-fade-in transition-delay-200">
                Sự tin tưởng của cộng đồng là động lực để chúng tôi không ngừng
                phát triển.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-5xl mx-auto">
              <StatItem
                number="50.000+"
                label="Học sinh tin dùng"
                className="transition-delay-200"
              />
              <StatItem
                number="1.000+"
                label="Giáo viên đồng hành"
                className="transition-delay-400"
              />
              <StatItem
                number="300.000+"
                label="Câu hỏi luyện tập"
                className="transition-delay-600"
              />
              <StatItem
                number="98%"
                label="Tỷ lệ hài lòng"
                className="transition-delay-800"
              />
            </div>
          </div>
        </section>

        {/* About Us Section */}
        <section id="gioi-thieu" className="py-24 overflow-hidden">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
              <div className="scroll-fade-in">
                <img
                  src="https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=1470&auto=format&fit=crop"
                  alt="Nhóm học sinh hợp tác"
                  className="rounded-xl shadow-2xl w-full h-full object-cover"
                />
              </div>
              <div>
                <h2 className="text-sm font-bold uppercase text-sky-600 tracking-widest mb-2 scroll-fade-in">
                  Giới thiệu
                </h2>
                <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 scroll-fade-in transition-delay-200">
                  Nền Tảng Vững Chắc Cho Tương Lai
                </h3>
                <p className="text-gray-600 mb-6 text-lg leading-relaxed scroll-fade-in transition-delay-400">
                  Tại Luyện Thi, chúng tôi tin rằng mỗi học sinh đều có tiềm
                  năng to lớn để chinh phục tri thức. Sứ mệnh của chúng tôi là
                  cung cấp một nền tảng học tập và ôn luyện trực tuyến toàn
                  diện, hiện đại và được cá nhân hóa, giúp các em không chỉ nắm
                  vững kiến thức mà còn xây dựng sự tự tin và niềm đam mê học
                  hỏi.
                </p>
                <div className="space-y-6 mt-8">
                  <AboutFeature
                    className="transition-delay-200"
                    icon={
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    }
                    title="Lộ trình học cá nhân hóa"
                    description="Tự động gợi ý bài học và bài tập phù hợp với năng lực của từng học sinh."
                  />
                  <AboutFeature
                    className="transition-delay-400"
                    icon={
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    }
                    title="Phân tích học tập chuyên sâu"
                    description="Cung cấp báo cáo chi tiết, giúp học sinh hiểu rõ điểm mạnh, điểm yếu."
                  />
                  <AboutFeature
                    className="transition-delay-600"
                    icon={
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                    }
                    title="Công nghệ AI tiên tiến"
                    description="Tích hợp trí tuệ nhân tạo để tạo ra trải nghiệm học tập thông minh hơn."
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* New About Section 2 */}
        <section className="py-24 bg-slate-50 overflow-hidden">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
              <div>
                <h2 className="text-sm font-bold uppercase text-sky-600 tracking-widest mb-2 scroll-fade-in">
                  Dành Cho Mọi Đối Tượng
                </h2>
                <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 scroll-fade-in transition-delay-200">
                  Công Cụ Toàn Diện Cho Dạy Và Học
                </h3>
                <p className="text-gray-600 mb-8 text-lg leading-relaxed scroll-fade-in transition-delay-400">
                  Chúng tôi không chỉ xây dựng một công cụ cho học sinh, mà còn
                  là một trợ thủ đắc lực cho giáo viên. Luyện Thi kết nối, hỗ
                  trợ và nâng cao hiệu quả cho cả hai phía của quá trình giáo
                  dục.
                </p>
                <div className="space-y-6">
                  <div className="flex items-start space-x-4 scroll-fade-in transition-delay-200">
                    <div className="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-sky-100 text-sky-600">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                        />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-gray-800">
                        Dành cho Giáo viên
                      </h4>
                      <p className="mt-1 text-gray-600">
                        Tiết kiệm thời gian soạn đề, dễ dàng giao bài và theo
                        dõi tiến độ học tập của cả lớp thông qua các báo cáo
                        trực quan.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-4 scroll-fade-in transition-delay-400">
                    <div className="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-sky-100 text-sky-600">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          fillRule="evenodd"
                          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 14a5.986 5.986 0 004.546-1.084A5 5 0 0012 11z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-gray-800">
                        Dành cho Học sinh
                      </h4>
                      <p className="mt-1 text-gray-600">
                        Chủ động ôn luyện mọi lúc mọi nơi, lấp đầy lỗ hổng kiến
                        thức và xây dựng sự tự tin để bứt phá trong các kỳ thi
                        quan trọng.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="scroll-fade-in transition-delay-200">
                <img
                  src="https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=1470&auto=format&fit=crop"
                  alt="Giáo viên và học sinh"
                  className="rounded-xl shadow-2xl w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section>
          <div className="container mx-auto px-6 py-24 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 scroll-fade-in">
              Sẵn sàng để chinh phục mọi kỳ thi?
            </h2>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto scroll-fade-in transition-delay-200">
              Tham gia cộng đồng hàng ngàn học sinh và giáo viên đang thay đổi
              cách học và dạy.
            </p>
            <Button
              as={Link}
              to="/register"
              size="lg"
              className="rounded-full shadow-lg hover:shadow-xl inline-block scroll-fade-in transition-delay-400"
            >
              Đăng ký ngay
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default LandingPage;
