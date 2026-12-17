interface MathJaxObject {
  options?: Record<string, unknown>;
  typesetPromise?: (elements?: HTMLElement[]) => Promise<void>;
  typesetClear?: (elements?: HTMLElement[]) => void;
  startup?: {
    promise: Promise<void>;
  };
  tex?: Record<string, unknown>;
  loader?: Record<string, unknown>;
}

declare module "mathjax/es5/tex-mml-chtml.js";

interface Window {
  MathJax?: MathJaxObject;
}
