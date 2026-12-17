import { Alert, Button, Pagination, Skeleton } from "antd";
import { PAGE_SIZE } from "./listing";

export const ListState = ({ loading, error, onRetry }: { loading: boolean; error: string | null; onRetry: () => void }) => loading
  ? <div><Skeleton active paragraph={{ rows: 6 }} /></div>
  : error ? <div><Alert showIcon type="error" message="Không tải được danh sách" description={error} action={<Button onClick={onRetry}>Thử lại</Button>} /></div> : null;

export const Pager = ({ page, total, onChange }: { page: number; total: number; onChange: (page: number) => void }) => total > PAGE_SIZE
  ? <div className="flex justify-center mt-5 border-t border-slate-100 pt-5"><Pagination current={page} pageSize={PAGE_SIZE} total={total} showSizeChanger={false} onChange={onChange} /></div> : null;
