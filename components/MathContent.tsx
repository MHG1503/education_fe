import React, { useEffect, useMemo, useRef } from "react";
import { loadMathJax } from "../services/mathjax";
import { renderMathContent } from "../services/mathContent";

interface MathContentProps {
  content: string;
  className?: string;
  as?: "div" | "span";
}

const MathContent: React.FC<MathContentProps> = ({ content, className = "", as = "div" }) => {
  const containerRef = useRef<HTMLElement>(null);
  const renderedContent = useMemo(() => renderMathContent(content), [content]);

  useEffect(() => {
    const element = containerRef.current;
    // renderMathContent đã dựng MathML; chỉ tải MathJax khi còn công thức chưa dựng được.
    if (!element || !/\$|\\\(|\\\[/.test(element.textContent ?? "")) return;
    void loadMathJax().then(() => {
      window.MathJax?.typesetClear?.([element]);
      return window.MathJax?.typesetPromise?.([element]);
    });
  }, [renderedContent]);

  return React.createElement(as, {
    ref: containerRef,
    className: `math-content ${className}`,
    dangerouslySetInnerHTML: { __html: renderedContent },
  });
};

export default MathContent;
