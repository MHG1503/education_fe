import React from "react";
import { Button as AntButton } from "antd";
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
  to?: string;
  href?: string;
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
  const typeMap = { primary: "primary", secondary: "default", danger: "primary", ghost: "text", success: "primary", light: "default" } as const;
  const combinedClassName = `app-button app-button-${variant} app-button-${size} ${className}`;

  const Component = as;

  if (Component === "a") {
    return (
      <a
        className={combinedClassName}
        {...(rest as unknown as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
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

  return <AntButton htmlType={type} disabled={disabled} className={combinedClassName} type={typeMap[variant]} danger={variant === "danger"} size={size === "sm" ? "small" : size === "lg" ? "large" : "middle"} {...(rest as React.ComponentProps<typeof AntButton>)}>{children}</AntButton>;
};

export default Button;
