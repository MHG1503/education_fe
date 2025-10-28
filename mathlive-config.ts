interface MathfieldElementStatic {
  defaults?: {
    speechEngine?: "none" | "local" | "speak-it" | string;
  };
}

if (typeof window !== "undefined") {
  const Mathfield = (window as { MathfieldElement?: MathfieldElementStatic })
    .MathfieldElement;

  if (Mathfield && Mathfield.defaults) {
    Mathfield.defaults = {
      ...Mathfield.defaults,
      speechEngine: "none",
    };
  }
}

export {};
