import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";
import Input from "../../components/Input";
import apiService from "../../services/api";
import type { UserProfile, PagedResponse } from "../../types";

const UsersPage: React.FC = () => {
  const [usersPage, setUsersPage] = useState<PagedResponse<UserProfile> | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({
    username: "",
    email: "",
    fullname: "",
  });
  const [searchTerm, setSearchTerm] = useState("");

  const fetchUsers = useCallback(
    async (page: number, currentFilters: typeof filters) => {
      try {
        setIsLoading(true);
        const data = await apiService.user.getList({
          pageNum: page,
          pageSize: 10,
          ...currentFilters,
        });
        setUsersPage(data);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Đã xảy ra lỗi không xác định."
        );
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      // Simple search: search the same term in multiple fields
      setFilters({
        username: searchTerm,
        email: searchTerm,
        fullname: searchTerm,
      });
      setCurrentPage(1); // Reset to first page on new search
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    fetchUsers(currentPage, filters);
  }, [currentPage, filters, fetchUsers]);

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= (usersPage?.totalPages ?? 1)) {
      setCurrentPage(newPage);
    }
  };

  const renderRole = (role: string) => {
    const style =
      role === "ADMIN"
        ? "bg-indigo-100 text-indigo-800"
        : "bg-sky-100 text-sky-800";
    return (
      <span
        className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${style}`}
      >
        {role === "ADMIN" ? "Giáo viên" : "Học sinh"}
      </span>
    );
  };

  const renderContent = () => {
    if (isLoading)
      return (
        <p className="text-center text-slate-500 py-8">
          Đang tải danh sách người dùng...
        </p>
      );
    if (error)
      return <p className="text-center text-red-500 py-8">Lỗi: {error}</p>;
    if (!usersPage || usersPage.content.length === 0) {
      return (
        <p className="text-center text-slate-500 py-8">
          Không tìm thấy người dùng nào.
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
                Họ và tên
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
              >
                Email
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
              >
                Vai trò
              </th>
              <th scope="col" className="relative px-6 py-3">
                <span className="sr-only">Hành động</span>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {usersPage.content.map((user) => (
              <tr key={user.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <img
                        className="h-10 w-10 rounded-full"
                        src={
                          user.image ||
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            user.fullname || user.username
                          )}&background=${
                            user.role === "ADMIN" ? "4338ca" : "0284c7"
                          }&color=fff`
                        }
                        alt=""
                      />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-slate-900">
                        {user.fullname || user.username}
                      </div>
                      <div className="text-sm text-slate-500">
                        {user.username}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                  {user.email}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {renderRole(user.role)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <Button
                    as={Link}
                    to={`/teacher/users/${user.id}`}
                    variant="light"
                    size="sm"
                  >
                    Xem chi tiết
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
    if (!usersPage || usersPage.totalPages <= 1) return null;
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
          Trang {currentPage} / {usersPage.totalPages}
        </span>
        <Button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === usersPage.totalPages}
          variant="light"
          size="sm"
        >
          Trang sau
        </Button>
      </div>
    );
  };

  return (
    <Card>
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-4">
        <h3 className="text-xl font-bold text-slate-800">
          Danh sách Người dùng
        </h3>
        <Input
          id="userSearch"
          placeholder="Tìm theo tên, username, email..."
          className="w-full md:w-80"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      {renderContent()}
      {renderPagination()}
    </Card>
  );
};

export default UsersPage;
