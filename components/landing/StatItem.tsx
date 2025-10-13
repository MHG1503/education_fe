import React from "react";

const StatItem: React.FC<{
  number: string;
  label: string;
  className?: string;
}> = ({ number, label, className }) => (
  <div className={`text-center p-4 scroll-fade-in ${className}`}>
    <p className="text-5xl font-extrabold text-sky-600 mb-2">{number}</p>
    <p className="text-lg text-gray-600">{label}</p>
  </div>
);

export default StatItem;
