interface MathJaxObject {
  typesetPromise: (elements?: HTMLElement[]) => Promise<void>;
  typesetClear: (elements?: HTMLElement[]) => void;
  startup: {
    promise: Promise<void>;
  };
}

interface Window {
  MathJax?: MathJaxObject;
}
