import React, { useState, useEffect, useCallback } from "react";
import Card from "../../components/Card";
import Button from "../../components/Button";
import apiService from "../../services/api";
import type { ExamResult, PagedResponse } from "../../types";
import ResultDetailModal from "../../components/modals/ResultDetailModal";

const ReportsPage: React.FC = () => {
  const [resultsPage, setResultsPage] =
    useState<PagedResponse<ExamResult> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedResult, setSelectedResult] = useState<ExamResult | null>(null);

  const fetchReports = useCallback(async (page: number) => {
    try {
      setIsLoading(true);
      const data = await apiService.exam_results.getList(page, 10);
      setResultsPage(data);
      setError(null);
    } catch (err) {
      if (err instanceof Error) setError(err.message);
      else setError("Đã xảy ra lỗi không xác định.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports(currentPage);
  }, [currentPage, fetchReports]);

  const handleDelete = async (resultId: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa kết quả thi này không?")) {
      try {
        await apiService.exam_results.delete(resultId);
        alert("Xóa thành công!");
        // Refresh data on the current page, or go to previous page if it was the last item
        if (resultsPage?.content.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        } else {
          fetchReports(currentPage);
        }
      } catch (err) {
        if (err instanceof Error) alert(`Lỗi: ${err.message}`);
      }
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= (resultsPage?.totalPages ?? 1)) {
      setCurrentPage(newPage);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Chưa hoàn thành";
    return new Date(dateString).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderContent = () => {
    if (isLoading)
      return (
        <p className="text-center text-slate-500 py-8">Đang tải báo cáo...</p>
      );
    if (error)
      return <p className="text-center text-red-500 py-8">Lỗi: {error}</p>;
    if (!resultsPage || resultsPage.content.length === 0) {
      return (
        <p className="text-center text-slate-500 py-8">
          Chưa có kết quả thi nào.
        </p>
      );
    }
    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
              >
                Bài thi
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
              >
                Học sinh
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
              >
                Điểm số
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
              >
                Ngày hoàn thành
              </th>
              <th scope="col" className="relative px-6 py-3">
                <span className="sr-only">Hành động</span>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {resultsPage.content.map((result) => (
              <tr key={result.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-slate-900">
                    {result.exam.title}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                  {result.user?.username || "N/A"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    {result.score} / 10
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                  {formatDate(result.finishedAt)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                  <Button
                    variant="light"
                    size="sm"
                    onClick={() => setSelectedResult(result)}
                  >
                    Chi tiết
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(result.id)}
                  >
                    Xóa
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderPagination = () => {
    if (!resultsPage || resultsPage.totalPages <= 1) return null;
    return (
      <div className="mt-4 flex justify-between items-center">
        <Button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          variant="light"
          size="sm"
        >
          Trang trước
        </Button>
        <span className="text-sm text-slate-600">
          Trang {currentPage} / {resultsPage.totalPages}
        </span>
        <Button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === resultsPage.totalPages}
          variant="light"
          size="sm"
        >
          Trang sau
        </Button>
      </div>
    );
  };

  return (
    <>
      <Card>
        <h3 className="text-xl font-bold text-slate-800 mb-4">
          Kết quả thi của học sinh
        </h3>
        {renderContent()}
        {renderPagination()}
      </Card>
      {selectedResult && (
        <ResultDetailModal
          isAdminView={true}
          userId={selectedResult.user.id}
          examId={selectedResult.exam.id}
          onClose={() => setSelectedResult(null)}
        />
      )}
    </>
  );
};

export default ReportsPage;
