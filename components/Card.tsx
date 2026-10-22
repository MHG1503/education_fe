import React from "react";
import { Card as AntCard } from "antd";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = "" }) => {
  return <AntCard className={`app-card min-w-0 ${className}`}>{children}</AntCard>;
};

export default Card;
