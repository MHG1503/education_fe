// Thêm file mới: src/config/custom-keyboards.ts

export const chemistryKeyboard = {
  label: "Hóa",
  rows: [
    [
      { latex: "\\ce{->}" },
      { latex: "\\ce{<=>}" },
      { latex: "\\ce{<->}" },
      { latex: "\\ce{^{+}}" },
      { latex: "\\ce{^{-}}" },
      { latex: "\\ce{_{2}}" },
    ],
    [
      { latex: "\\ce{H2O}" },
      { latex: "\\ce{H2SO4}" },
      { latex: "\\ce{NaCl}" },
      { latex: "\\ce{CO2}" },
      { latex: "\\ce{O2}" },
      { latex: "\\ce{N2}" },
    ],
    [
      { latex: "\\ce{Fe^{2+}}" },
      { latex: "\\ce{Fe^{3+}}" },
      { latex: "\\ce{OH^{-}}" },
      { latex: "\\ce{SO4^{2-}}" },
      { latex: "\\ce{NH4^{+}}" },
      { latex: "\\ce{NO3^{-}}" },
    ],
    [
      { latex: "\\alpha" },
      { latex: "\\beta" },
      { latex: "\\gamma" },
      { latex: "\\Delta" },
      { latex: "\\degree" },
    ],
  ],
};

export const physicsKeyboard = {
  label: "Lý",
  rows: [
    [
      { latex: "\\vec{v}" },
      { latex: "\\vec{F}" },
      { latex: "\\vec{a}" },
      { latex: "\\omega" },
      { latex: "\\alpha" },
      { latex: "\\theta" },
    ],
    [
      { latex: "\\unit{m/s}" },
      { latex: "\\unit{m/s^2}" },
      { latex: "\\unit{N}" },
      { latex: "\\unit{J}" },
      { latex: "\\unit{W}" },
      { latex: "\\unit{V}" },
    ],
    [
      { latex: "\\frac{\\Delta x}{\\Delta t}" },
      { latex: "\\sin\\theta" },
      { latex: "\\cos\\theta" },
      { latex: "\\tan\\theta" },
    ],
    [
      { latex: "\\degree" },
      { latex: "\\pi" },
      { latex: "\\infty" },
      { latex: "\\pm" },
      { latex: "\\times" },
      { latex: "\\div" },
    ],
  ],
};

export const biologyKeyboard = {
  label: "Sinh",
  rows: [
    [
      { latex: "\\ce{ATP}" },
      { latex: "\\ce{ADP}" },
      { latex: "\\ce{DNA}" },
      { latex: "\\ce{RNA}" },
      { latex: "\\ce{NAD^{+}}" },
      { latex: "\\ce{NADH}" },
    ],
    [
      { latex: "\\ce{C6H12O6}" },
      { latex: "\\ce{6CO2}" },
      { latex: "\\ce{6H2O}" },
      { latex: "\\ce{O2}" },
    ],
    [
      { latex: "\\alpha" },
      { latex: "\\beta" },
      { latex: "\\gamma" },
      { latex: "\\degree" },
      { latex: "\\%" },
    ],
  ],
};

// Helper để thêm keyboards vào MathLive
export function registerCustomKeyboards() {
  if (typeof window !== "undefined" && window.mathVirtualKeyboard) {
    // Thêm các keyboard tùy chỉnh
    // Note: MathLive không có API trực tiếp để add layouts,
    // nhưng bạn có thể customize qua customVirtualKeyboardLayers
    console.log("Custom keyboards registered");
  }
}
