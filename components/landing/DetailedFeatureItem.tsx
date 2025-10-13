import React from "react";

const DetailedFeatureItem: React.FC<{ title: string; description: string }> = ({
  title,
  description,
}) => (
  <li className="flex items-start space-x-3">
    <div className="flex-shrink-0 mt-1">
      <svg
        className="w-5 h-5 text-sky-500"
        xmlns="http://www.w.org/2000/svg"
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
          clipRule="evenodd"
        />
      </svg>
    </div>
    <div>
      <p className="font-semibold text-gray-800">{title}</p>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  </li>
);

export default DetailedFeatureItem;
