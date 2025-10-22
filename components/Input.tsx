import React from "react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label?: string;
  variant?: "light" | "dark";
};

const Input: React.FC<InputProps> = ({
  id,
  label,
  className = "",
  variant = "light",
  ...rest
}) => {
  const variantStyles = {
    light:
      "bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-sky-500 focus:ring-sky-500",
    dark: "bg-transparent border-0 border-b-2 border-gray-500 text-white placeholder-gray-400 focus:border-sky-400",
  };
  const baseStyles = `block w-full shadow-sm text-sm focus:ring-1 transition`;

  const combinedClassName = `${baseStyles} ${variantStyles[variant]} ${
    variant === "light" ? "px-3 py-2 border rounded-md" : "focus:ring-0"
  } ${className}`;

  // Ensure value is never null or undefined to prevent controlled/uncontrolled error
  const props = { ...rest, value: rest.value ?? "" };

  if (!label) {
    return <input id={id} className={combinedClassName} {...props} />;
  }

  return (
    <div>
      <label
        htmlFor={id}
        className={`block text-sm font-medium ${
          variant === "light" ? "text-slate-600" : "text-gray-200"
        }`}
      >
        {label}
      </label>
      <input id={id} className={`${combinedClassName} mt-1`} {...props} />
    </div>
  );
};

export default Input;
