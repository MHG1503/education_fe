import React from "react";

interface BrandMarkProps {
  className?: string;
}

const BrandMark: React.FC<BrandMarkProps> = ({ className = "h-11 w-11" }) => (
  <span
    className={`inline-grid shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-sky-400 via-blue-600 to-indigo-700 text-lg font-black text-white shadow-lg shadow-blue-900/20 ${className}`}
    aria-hidden="true"
  >
    L
  </span>
);

export default BrandMark;
