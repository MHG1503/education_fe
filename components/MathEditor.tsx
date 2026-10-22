import "mathlive"; // Import for side effects - registers the <math-field> custom element.
import React, {
  useRef,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from "react";
// We still need the types for props and refs
import type { MathfieldElement, MathfieldOptions } from "mathlive";

// Augment the 'mathlive' module to add missing/incorrectly typed properties
// This is the correct, type-safe way to fix issues from third-party library definitions.
declare module "mathlive" {
  interface MathfieldElement {
    // FIX: Removed 'setOptions' from augmentation to resolve "Duplicate identifier" error.
    // The property is already defined in the base type, but as private.
    // Add the missing executeCommand method
    executeCommand(command: string | [string, ...unknown[]]): boolean;
  }
}

interface MathEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  readOnly?: boolean;
}

export interface MathEditorRef {
  toggleKeyboard: () => void;
  insert: (latex: string) => void;
  focus: () => void;
}

const MathEditor = forwardRef<MathEditorRef, MathEditorProps>(
  ({ value, onChange, placeholder, className = "", readOnly = false }, ref) => {
    const mf = useRef<MathfieldElement>(null);

    useImperativeHandle(ref, () => ({
      focus: () => mf.current?.focus(),
      insert: (latex: string) => {
        const mathField = mf.current;
        if (!mathField) return;
        mathField.focus();
        mathField.executeCommand(["insert", latex]);
      },
      toggleKeyboard: () => {
        const kbd = window.mathVirtualKeyboard;
        const mathField = mf.current;

        if (!mathField) {
          console.error("MathEditor: ref is not available.");
          return;
        }

        // Always focus the associated mathfield first.
        mathField.focus();

        if (kbd && typeof kbd.executeCommand === "function") {
          // Preferred method using the global singleton
          kbd.executeCommand("toggleVirtualKeyboard");
        } else if (mathField.executeCommand) {
          // Fallback to the element instance method, now type-safe thanks to augmentation.
          mathField.executeCommand("toggleVirtualKeyboard");
        } else {
          console.error("MathLive keyboard control is not available.");
        }
      },
    }));

    // Initialize mathfield config and add event listener
    useEffect(() => {
      const currentMf = mf.current;
      if (currentMf) {
        // CẬP NHẬT: Thêm macros cho Lý/Hóa
        currentMf["setOptions"]({
          virtualKeyboardMode: "onfocus",
          smartFence: true,
          smartMode: true,
          // Custom macros cho Lý/Hóa
          macros: {
            // Vật lý
            "\\vect": "\\vec{#1}",
            "\\unit": "\\,\\mathrm{#1}",
            // Hóa học - fallback (sẽ render bằng MathJax sau)
            "\\ce": "\\text{\\ce{#1}}",
          },
          readOnly,
        } as Partial<MathfieldOptions>);

        const handleInput = (evt: Event) => {
          const target = evt.target as MathfieldElement;
          onChange(target.value);
        };
        currentMf.addEventListener("input", handleInput);

        return () => {
          currentMf.removeEventListener("input", handleInput);
        };
      }
    }, [onChange, readOnly]);

    // Sync external value changes to the mathfield element
    useEffect(() => {
      if (mf.current && mf.current.value !== value) {
        mf.current.value = value;
      }
    }, [value]);

    return React.createElement(
      "math-field",
      {
        ref: mf,
        className: `w-full min-h-16 p-3 border border-slate-300 rounded-xl focus-within:border-sky-500 focus-within:ring-4 focus-within:ring-sky-100 text-lg text-slate-900 bg-white ${className}`,
        readOnly,
      },
      placeholder
    );
  }
);

export default MathEditor;
