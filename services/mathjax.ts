import mhchemUrl from "mathjax/input/tex/extensions/mhchem.js?url";

let mathJaxPromise: Promise<void> | null = null;

export const loadMathJax = (): Promise<void> => {
  if (window.MathJax?.typesetPromise) return Promise.resolve();
  if (mathJaxPromise) return mathJaxPromise;

  window.MathJax = {
    tex: {
      inlineMath: [["$", "$"], ["\\(", "\\)"]],
      displayMath: [["$$", "$$"], ["\\[", "\\]"]],
      packages: { "[+]": ["mhchem"] },
      macros: {
        vect: ["\\vec{#1}", 1],
        unit: ["\\,\\mathrm{#1}", 1],
        degree: "\\,^\\circ",
        celsius: "\\,^\\circ\\mathrm{C}",
        ohm: "\\Omega",
        volt: "\\mathrm{V}",
        ampere: "\\mathrm{A}",
        newton: "\\mathrm{N}",
        joule: "\\mathrm{J}",
        watt: "\\mathrm{W}",
      },
    },
    // Giọng đọc của MathJax cần web worker tại thư mục gốc, không có trong bundle.
    options: { menuOptions: { settings: { enrich: false, speech: false, braille: false } } },
    // Bundle của Vite không có thư mục gốc MathJax nên phải chỉ rõ URL extension.
    loader: { load: ["[tex]/mhchem"], source: { "[tex]/mhchem": mhchemUrl } },
  };

  mathJaxPromise = import("mathjax/es5/tex-mml-chtml.js").then(() => undefined);
  return mathJaxPromise;
};
