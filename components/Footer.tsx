const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-800 text-slate-300">
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="md:col-span-1">
            <h3 className="text-xl text-white font-bold mb-4">
              Trắc nghiệm online
            </h3>
            <p>
              Nền tảng học và thi trực tuyến hàng đầu cho học sinh Việt Nam.
            </p>
            <p className="mt-4">
              <strong>Hotline:</strong> 1900 123 456
            </p>
            <p>
              <strong>Email:</strong> tracnghiem@gmail.com
            </p>
          </div>
          <div>
            <h4 className="text-slate-100 font-semibold mb-4 tracking-wide">
              Về chúng tôi
            </h4>
            <ul className="space-y-3">
              <li>
                <a
                  href="#"
                  className="hover:text-sky-400 transition-colors duration-300"
                >
                  Giới thiệu
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="hover:text-sky-400 transition-colors duration-300"
                >
                  Điều khoản
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="hover:text-sky-400 transition-colors duration-300"
                >
                  Chính sách
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-slate-100 font-semibold mb-4 tracking-wide">
              Hỗ trợ
            </h4>
            <ul className="space-y-3">
              <li>
                <a
                  href="#"
                  className="hover:text-sky-400 transition-colors duration-300"
                >
                  Câu hỏi thường gặp
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="hover:text-sky-400 transition-colors duration-300"
                >
                  Hướng dẫn
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="hover:text-sky-400 transition-colors duration-300"
                >
                  Liên hệ
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-slate-100 font-semibold mb-4 tracking-wide">
              Kết nối với chúng tôi
            </h4>
            <div className="flex space-x-4">
              <a
                href="#"
                className="text-slate-400 hover:text-sky-400 transform hover:scale-110 transition-all duration-300"
              >
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                    clipRule="evenodd"
                  ></path>
                </svg>
              </a>
              <a
                href="#"
                className="text-slate-400 hover:text-sky-400 transform hover:scale-110 transition-all duration-300"
              >
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.71v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"></path>
                </svg>
              </a>
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-slate-700 pt-8 text-center text-slate-400">
          <p>&copy; 2024 Luyện Thi. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
