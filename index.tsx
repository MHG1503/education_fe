import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

window.MathJax = {
  tex: {
    inlineMath: [["\\(", "\\)"]], // Render công thức toán học trong dòng với \(...\)
    displayMath: [["\\[", "\\]"]], // Render công thức toán học riêng một dòng với \[...\]
  },
  svg: {
    fontCache: "global",
  },
};

// BƯỚC 2: Import script MathJax để nó tự khởi chạy và áp dụng cấu hình trên.
// Đây là một side-effect import, chỉ chạy script mà không lấy về giá trị nào.
import "mathjax/es5/tex-mml-chtml.js";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
