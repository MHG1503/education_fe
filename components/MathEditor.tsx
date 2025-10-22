import React, { useRef, useEffect } from "react";
import type { MathfieldElement } from "mathlive";

interface MathEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

const MathEditor: React.FC<MathEditorProps> = ({
  value,
  onChange,
  placeholder,
  className = "",
}) => {
  const mf = useRef<MathfieldElement>(null);

  useEffect(() => {
    if (mf.current) {
      const el = mf.current as unknown as {
        virtualKeyboardMode?: "on" | "off" | "onfocus" | string;
        smartFence?: boolean;
        smartMode?: boolean;
      };
      el.virtualKeyboardMode = "onfocus";
      el.smartFence = true;
      el.smartMode = true;
    }
  }, []);

  useEffect(() => {
    const currentMf = mf.current;
    if (currentMf) {
      const handleInput = (evt: Event) => {
        const target = evt.target as MathfieldElement;
        onChange(target.value);
      };
      currentMf.addEventListener("input", handleInput);

      return () => {
        currentMf.removeEventListener("input", handleInput);
      };
    }
  }, [onChange]);

  useEffect(() => {
    if (mf.current && mf.current.value !== value) {
      mf.current.value = value;
    }
  }, [value]);

  return React.createElement(
    "math-field",
    {
      ref: mf,
      className: `w-full p-2 border border-slate-300 rounded-md focus-within:border-sky-500 focus-within:ring-1 focus-within:ring-sky-500 text-slate-900 bg-white ${className}`,
    },
    placeholder
  );
};

export default MathEditor;
