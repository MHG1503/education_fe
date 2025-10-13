import React from "react";
import Card from "../../components/Card";

const TeacherDashboard: React.FC = () => {
  return (
    <div>
      <h2 className="text-3xl font-bold text-slate-800 mb-6">
        Chào mừng trở lại, Thầy ABC!
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <h3 className="text-lg font-semibold text-slate-600">
            Lớp học quản lý
          </h3>
          <p className="text-3xl font-bold text-sky-600 mt-2">5</p>
        </Card>
        <Card>
          <h3 className="text-lg font-semibold text-slate-600">
            Đề thi đã tạo
          </h3>
          <p className="text-3xl font-bold text-sky-600 mt-2">24</p>
        </Card>
        <Card>
          <h3 className="text-lg font-semibold text-slate-600">Lượt làm bài</h3>
          <p className="text-3xl font-bold text-sky-600 mt-2">1,204</p>
        </Card>
        <Card>
          <h3 className="text-lg font-semibold text-slate-600">Học sinh</h3>
          <p className="text-3xl font-bold text-sky-600 mt-2">150</p>
        </Card>
      </div>
      <div className="mt-8">
        <Card>
          <h3 className="text-xl font-bold text-slate-800 mb-4">
            Hoạt động gần đây
          </h3>
          <p className="text-slate-500">Chưa có hoạt động nào.</p>
        </Card>
      </div>
    </div>
  );
};

export default TeacherDashboard;
