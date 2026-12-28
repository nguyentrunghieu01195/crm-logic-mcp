import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectBranch } from '../../dist/src/mcp/process-branches.js';
import { analyzeQuerySemantics } from '../../dist/src/mcp/query-semantics.js';
import * as focus from '../../dist/src/mcp/business-focus.js';

test('A contextual module label does not add a field or a metric', () => {
  assert.equal(
    focus.withoutModuleLabel(
      'Quyền in phiếu trong phân hệ Kho hàng & Xuất nhập tồn',
      'Kho hàng & Xuất nhập tồn',
    ),
    'Quyền in phiếu',
  );
  assert.equal(
    focus.withoutModuleLabel('Thử đối soát số lượt ở Tính toán chỉ số KPI', 'Tính toán chỉ số KPI'),
    'Thử đối soát số lượt',
  );
  assert.equal(
    focus.withoutModuleLabel('Xem số điện thoại trong phan he Tong dai dien thoai', 'Tổng đài điện thoại'),
    'Xem số điện thoại',
  );
  assert.equal(
    focus.withoutModuleLabel('So sánh tồn kho và doanh số', 'Tồn kho'),
    'So sánh tồn kho và doanh số',
  );
});
test('An actor is not a requested field, but changing that field is', () => {
  for (const phrase of ['vừa hủy phiếu', 'đặt lại cấu hình', 'đã khôi phục lệnh']) {
    assert.equal(analyzeQuerySemantics('Người phụ trách ' + phrase).requestedFields.length, 0);
    assert.equal(
      analyzeQuerySemantics('Người phụ trách ' + phrase + ' rồi thay người phụ trách.').requestedFields.length,
      1,
    );
  }
});
const statement = ['Sau khi tạm dừng lượt phân phối, các kiện chưa giao được giữ lại trong kho.'];
test('A post-action inspection of unsent items does not negate the preceding operation', () => {
  const selected = (q) => selectBranch(statement, q)?.examples[0];
  assert.equal(
    selected('Lượt phân phối đang chạy thì tôi bấm tạm dừng. Đối chiếu các kiện chưa giao.').expected,
    'các kiện chưa giao được giữ lại trong kho.',
  );
  assert.equal(
    selected('Lượt phân phối đang chạy thì tôi bấm tạm dừng. Đối chiếu các kiện chưa giao.').type,
    'positive',
  );
  for (const q of [
    'Lượt phân phối chưa tạm dừng.',
    'Lượt phân phối đang chạy. Tôi chưa bấm tạm dừng.',
    'Lượt phân phối đang chạy, tôi không bấm tạm dừng.',
    'Lượt phân phối đang chạy. Tôi bấm tạm dừng lượt thu hồi.',
    'Lượt phân phối đang chạy, tôi bấm tạm dừng rồi hủy lượt.',
  ])
    assert.equal(selected(q), undefined, q);
});

import { catalogHit } from '../../dist/src/mcp/fact-catalog.js';
test('An explicitly quoted object disambiguates a repeated action and cannot be replaced by the module name', () => {
  const base = 'Kiểm tra quyền xóa lịch đi tuyến tại phân hệ Lịch đi tuyến & Check-in điểm bán, đối tượng “';
  for (const name of ['tuyến', 'lịch đi tuyến'])
    assert.equal(catalogHit(base + name + '”')?.review.scope, name);
  let ask;
  assert.equal(
    catalogHit(base + 'vùng mới”', (s) => {
      ask = s;
    }),
    undefined,
  );
  assert.ok(ask);
});
test('An actor in the second clause can inspect an unrelated attribute', () => {
  assert.deepEqual(
    analyzeQuerySemantics('Mở hồ sơ, người phụ trách muốn kiểm tra tên nhóm').requestedFields,
    [],
  );
  assert.equal(
    analyzeQuerySemantics('Mở hồ sơ, người phụ trách muốn kiểm tra người phụ trách').requestedFields.length,
    1,
  );
});
