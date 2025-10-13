import React from "react";
import { Link } from "react-router-dom";
import type { LinkProps } from "react-router-dom";

type BaseButtonProps = {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  variant?: "primary" | "secondary" | "danger" | "ghost" | "success" | "light";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  as?: "button" | "a" | typeof Link;
  to?: string; // for Link
  href?: string; // for a
};

type ButtonProps = BaseButtonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseButtonProps> &
  Omit<LinkProps, keyof BaseButtonProps>;

const Button: React.FC<ButtonProps> = ({
  children,
  className = "",
  variant = "primary",
  size = "md",
  disabled = false,
  type = "button",
  as = "button",
  ...rest
}) => {
  const baseStyles =
    "inline-flex items-center justify-center font-bold rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-300 transform disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none";

  const variantStyles = {
    primary:
      "bg-sky-600 text-white hover:bg-sky-700 focus:ring-sky-500 hover:-translate-y-0.5",
    secondary:
      "bg-slate-700 text-white hover:bg-slate-800 focus:ring-slate-500",
    danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",
    success: "bg-green-600 text-white hover:bg-green-700 focus:ring-green-500",
    ghost: "bg-transparent text-gray-600 hover:text-sky-600",
    light:
      "bg-slate-100 text-slate-700 hover:bg-slate-200 focus:ring-slate-300",
  };

  const sizeStyles = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-2.5 text-base",
    lg: "py-4 px-10 text-lg",
  };

  const combinedClassName = `${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`;

  const Component = as;

  if (Component === "a") {
    return (
      <a
        className={combinedClassName}
        {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children}
      </a>
    );
  }

  if (Component === Link) {
    return (
      <Link className={combinedClassName} {...(rest as LinkProps)}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      className={combinedClassName}
      {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
};

export default Button;
