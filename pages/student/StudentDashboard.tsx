import React from "react";
import { Link } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";

const StudentDashboard: React.FC = () => {
  return (
    <div>
      <h2 className="text-3xl font-bold text-slate-800 mb-6">
        Bài kiểm tra của bạn
      </h2>
      <Card>
        <h3 className="text-xl font-bold text-slate-800 mb-4">
          Được giao gần đây
        </h3>
        <div className="space-y-4">
          {/* Example Item */}
          <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors">
            <div>
              <h4 className="font-bold text-slate-700">
                Kiểm tra 15 phút - Môn Toán
              </h4>
              <p className="text-sm text-slate-500">
                Giáo viên: Thầy ABC - Hạn chót: 23:59 30/07/2024
              </p>
            </div>
            <Button
              as={Link}
              to="/student/quiz/1"
              size="sm"
              className="rounded-full px-5 font-medium"
            >
              Làm bài
            </Button>
          </div>
          <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors">
            <div>
              <h4 className="font-bold text-slate-700">
                Kiểm tra giữa kỳ - Môn Lý
              </h4>
              <p className="text-sm text-slate-500">
                Giáo viên: Cô XYZ - Hạn chót: 23:59 05/08/2024
              </p>
            </div>
            <Button
              size="sm"
              disabled
              className="rounded-full px-5 font-medium bg-gray-400 text-white"
            >
              Chưa mở
            </Button>
          </div>
          <div className="flex items-center justify-between p-4 border rounded-lg bg-green-50">
            <div>
              <h4 className="font-bold text-slate-700">
                Kiểm tra cuối kỳ - Môn Hóa
              </h4>
              <p className="text-sm text-green-600">
                Đã hoàn thành - Điểm: 9.0
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="rounded-full px-5 font-medium bg-slate-500 hover:bg-slate-600"
            >
              Xem lại
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default StudentDashboard;
