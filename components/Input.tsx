import React from "react";
import { Input as AntInput } from "antd";

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> & {
  id: string;
  label?: string;
  variant?: "light" | "dark";
  prefix?: React.ReactNode;
};

const Input: React.FC<InputProps> = ({
  id,
  label,
  className = "",
  variant = "light",
  ...rest
}) => {
  const inputClassName = `app-input ${variant === "dark" ? "app-input-dark" : ""} ${className}`;
  const props = { ...rest, value: rest.value ?? "" };
  const control = rest.type === "password" ? (
    <AntInput.Password id={id} className={inputClassName} {...(props as React.ComponentProps<typeof AntInput.Password>)} />
  ) : (
    <AntInput id={id} className={inputClassName} {...(props as React.ComponentProps<typeof AntInput>)} />
  );

  if (!label) return control;

  return (
    <div className="min-w-0 w-full">
      <label htmlFor={id} className={`mb-2 block text-sm font-semibold ${variant === "dark" ? "text-slate-700" : "text-slate-700"}`}>
        {label}
      </label>
      {control}
    </div>
  );
};

export default Input;
