import React, { useEffect, useState } from "react";
import DashboardLayout from "./DashboardLayout";
import { BarChartOutlined, BookOutlined, HomeOutlined, TrophyOutlined, UserOutlined } from "@ant-design/icons";
import apiService from "../services/api";
import type { Student } from "../types";

const studentNavLinks = [
  {
    to: "/student",
    text: "Trang chủ",
    icon: <HomeOutlined className="text-xl" />,
    end: true,
  },
  {
    to: "/student/practice",
    text: "Khám phá đề",
    icon: <BookOutlined className="text-xl" />,
  },
  {
    to: "/student/history",
    text: "Kết quả học tập",
    icon: <BarChartOutlined className="text-xl" />,
  },
  {
    to: "/student/achievements",
    text: "Tiến bộ của tôi",
    icon: <TrophyOutlined className="text-xl" />,
  },
];

const studentProfileLink = {
  to: "/student/profile",
  text: "Hồ sơ",
  icon: <UserOutlined className="text-xl" />,
};

const studentPageTitles = {
  index: "Trang chủ học tập",
  practice: "Khám phá đề",
  history: "Kết quả học tập",
  achievements: "Tiến bộ của tôi",
  profile: "Hồ sơ cá nhân",
  quiz: "Làm bài kiểm tra",
};

const StudentLayout: React.FC = () => {
  const [student, setStudent] = useState<Student | null>(null);

  useEffect(() => {
    let active = true;
    apiService.students.getMe().then((profile) => {
      if (active) setStudent(profile);
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  return (
    <DashboardLayout
      basePath="/student"
      navLinks={studentNavLinks}
      profileLink={studentProfileLink}
      pageTitles={studentPageTitles}
      contextBadge={student ? {
        label: student.className ? "Lớp hiện tại" : "Đang chờ xếp lớp",
        value: student.className ? `${student.classCode || ""} · ${student.className}` : `Mã HS: ${student.code}`,
        pending: !student.className,
      } : undefined}
    />
  );
};

export default StudentLayout;
