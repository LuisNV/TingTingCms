import { Link } from 'react-router';
import { HskTag, StatusTag } from '@/shared/ui';
import type { Vocab } from '../../domain/entities/Vocab';

export function VocabTable({ rows, onOpen }: { rows: Vocab[]; onOpen: (id: string) => void }) {
  return (
    <div className="box">
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Từ</th><th>Pinyin</th><th>Nghĩa</th><th>Cấp</th><th className="num">Ví dụ</th><th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((v) => (
                <tr
                  key={v.id}
                  className="row-link"
                  tabIndex={0}
                  onClick={() => onOpen(v.id)}
                  onKeyDown={(e) => e.key === 'Enter' && onOpen(v.id)}
                >
                  <td className="w-hz" lang="zh-CN">{v.hz}</td>
                  <td className="w-py">{v.py}</td>
                  <td className="w-vi">
                    <b>{v.vi}</b>
                    <small>{v.pos}{v.note ? ' · ' + v.note : ''}</small>
                  </td>
                  <td><HskTag level={v.hsk} /></td>
                  <td className="num">{v.examples.length}</td>
                  <td><StatusTag status={v.status} /></td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="empty">
                  Không có từ nào khớp. <Link to="/vocab/new">Thêm từ mới</Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
