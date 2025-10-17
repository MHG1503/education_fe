// FIX: Removed the failing triple-slash reference to react types, which was causing a project-wide type resolution failure for JSX elements.
import React, { useRef, useEffect } from "react";
import type { MathfieldElement } from "mathlive";

// The JSX declaration for the 'math-field' custom element was removed because it was not being
// recognized by TypeScript, leading to a "Property 'math-field' does not exist on type 'JSX.IntrinsicElements'" error.
// This is likely due to a project-wide configuration issue. Using React.createElement() below
// serves as a workaround to create the element without relying on JSX type augmentation.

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

  // Effect to configure the mathfield. Runs only once on mount.
  useEffect(() => {
    if (mf.current) {
      // Configure the mathfield element by setting its public properties.
      // This is the recommended, type-safe approach.
      // Using the private `setOptions` method via type-casting (e.g., `as any`)
      // is discouraged as it bypasses TypeScript's safety checks and can break on library updates.
      // FIX: The type definitions for 'mathlive' appear to be incorrect or outdated, as they are missing properties that exist on the MathfieldElement instance. Use a narrow local type instead of `any`.
      const el = mf.current as unknown as {
        virtualKeyboardMode?: "on" | "off" | "onfocus" | string;
        smartFence?: boolean;
        smartMode?: boolean;
      };
      el.virtualKeyboardMode = "onfocus";
      el.smartFence = true;
      el.smartMode = true;
    }
  }, []); // Empty dependency array ensures this runs only once.

  // Effect to handle input events. Re-subscribes if the onChange prop changes.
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

  // Effect to sync the `value` prop to the mathfield element.
  // This handles both the initial value and subsequent updates.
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
