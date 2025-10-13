import React from "react";
import Card from "../Card";

const FeatureCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  delay: string;
}> = ({ icon, title, description, delay }) => (
  <Card
    className={`text-center transform hover:-translate-y-2 transition-transform duration-300 hover:shadow-sky-200 opacity-0 fade-in-up ${delay}`}
  >
    <div className="flex items-center justify-center h-16 w-16 rounded-full bg-sky-100 text-sky-600 mx-auto mb-6 group-hover:animate-pulse">
      {icon}
    </div>
    <h3 className="text-xl font-semibold text-gray-800 mb-2">{title}</h3>
    <p className="text-gray-600 leading-relaxed">{description}</p>
  </Card>
);

export default FeatureCard;
