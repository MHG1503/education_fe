import React from "react";
import {
  BarChartOutlined,
  BookOutlined,
  DashboardOutlined,
  FileAddOutlined,
  IdcardOutlined,
  ReadOutlined,
  SolutionOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";
import DashboardLayout from "./DashboardLayout";

const TeacherLayout: React.FC = () => {
  const session = JSON.parse(localStorage.getItem("user") || "{}") as { role?: string };
  const isAdmin = session.role === "ADMIN";
  const navLinks = [
    { to: "/teacher", text: "Trang chủ", icon: <DashboardOutlined />, end: true },
    ...(isAdmin
      ? [
          { to: "/teacher/education-levels", text: "Cấp học", group: "Tổ chức nhà trường", icon: <BookOutlined /> },
          { to: "/teacher/grades", text: "Khối lớp", group: "Tổ chức nhà trường", icon: <TeamOutlined /> },
        ]
      : []),
    {
      to: "/teacher/classes",
      text: isAdmin ? "Danh sách lớp học" : "Lớp học của tôi",
      group: "Hoạt động giảng dạy",
      icon: <ReadOutlined />,
    },
    {
      to: "/teacher/exams/create",
      text: "Tạo đề kiểm tra",
      group: "Hoạt động giảng dạy",
      icon: <FileAddOutlined />,
    },
    {
      to: "/teacher/exams",
      text: "Ngân hàng câu hỏi",
      group: "Học liệu số",
      icon: <SolutionOutlined />,
      end: true,
    },
    {
      to: "/teacher/reports",
      text: "Kết quả học tập",
      group: "Thống kê & báo cáo",
      icon: <BarChartOutlined />,
    },
    {
      to: "/teacher/users",
      text: isAdmin ? "Giáo viên & học sinh" : "Học sinh theo lớp",
      group: "Thống kê & báo cáo",
      icon: <UserOutlined />,
    },
  ];

  return (
    <DashboardLayout
      basePath="/teacher"
      navLinks={navLinks}
      profileLink={{ to: "/teacher/profile", text: "Hồ sơ cá nhân", icon: <IdcardOutlined /> }}
      pageTitles={{
        index: "Trang chủ",
        "education-levels": "Cấp học",
        grades: "Khối lớp",
        classes: isAdmin ? "Quản lý lớp học" : "Lớp học của tôi",
        exams: "Ngân hàng câu hỏi",
        "exams/create": "Tạo đề kiểm tra",
        reports: "Kết quả học tập",
        users: isAdmin ? "Quản lý người dùng" : "Học sinh theo lớp",
        profile: "Hồ sơ cá nhân",
        calendar: "Lịch giảng dạy",
      }}
    />
  );
};

export default TeacherLayout;
