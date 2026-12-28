import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalogHit, modulePermission, namedFieldEvidence } from '../../dist/src/mcp/fact-catalog.js';
import { getBusinessRulesIndex, getPermissionRulesIndex } from '../../dist/src/mcp/loader.js';

test('A short verb needs the full module, a single action and no extra conditions', () => {
  const module = 'Bảo mật thông tin khách hàng và dữ liệu nhạy cảm';
  for (const action of ['Xem', 'Chỉnh sửa']) {
    const policy = getPermissionRulesIndex().find((r) => r.moduleNameVi === module && r.actionVi === action);
    assert.ok(policy);
    for (const body of [
      'Nhóm kiểm thử đối chiếu quyền ' + action + ' ở ' + module,
      'Tại ' + module + ', nhân viên thử ' + action + ', kiểm tra riêng bước phân quyền',
      'Kiểm tra quyền của hai tài khoản thử khi ' + action + ' trong ' + module,
    ]) {
      const hit = modulePermission(body);
      assert.equal(hit?.referenceId, policy.id, body);
      assert.ok(hit.review.choices.length > 1);
      for (const extra of [
        ' nếu là người phụ trách',
        ' sau khi khóa',
        ' và xóa',
        ' trên mobile',
        ' ngoài phạm vi',
      ])
        assert.equal(modulePermission(body + extra), undefined);
    }
  }
  assert.equal(modulePermission('Kiểm tra quyền xem và chỉnh sửa ở ' + module), undefined);
  assert.equal(modulePermission('Kiểm tra quyền xem ở Bảo mật thông tin'), undefined);
});

test('A specific operation takes precedence over its prefix when both validate the same field', () => {
  for (const entity of ['tin nhắn SMS nhóm', 'tin nhắn SMS']) {
    const body = 'Thử cột “Mô tả” ở Tiếp thị qua tin nhắn khi thêm mới ' + entity;
    const hit = namedFieldEvidence(body);
    assert.equal(hit?.review.scope, entity);
    assert.equal(namedFieldEvidence(body + ' rồi cập nhật tin nhắn SMS'), undefined);
  }
});

test('Duplicate validation records may agree, but different policies for one action need clarification', () => {
  const module = 'Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp';
  const hit = namedFieldEvidence('Trong ' + module + ', cập nhật mẫu trò chuyện với trường “mẫu loại”');
  assert.ok(hit);
  assert.equal(hit.review.scope, 'mẫu trò chuyện');
  assert.ok(getBusinessRulesIndex().some((r) => r.id === hit.referenceId && r.moduleNameVi === module));
  assert.deepEqual(hit.review.validation, ['Trường "mẫu loại": phải là số nguyên']);
  let note;
  assert.equal(
    catalogHit('Quyền xóa mẫu trò chuyện ở ' + module, (s) => {
      note = s;
    }),
    undefined,
  );
  assert.match(note, /nhiều quy tắc/);
});

test('An explicitly named permission selects only its own policy within one module', () => {
  const module = 'Chăm sóc khách hàng qua Zalo, Facebook và WhatsApp';
  for (const action of ['chỉnh sửa mẫu trò chuyện', 'xóa mẫu trò chuyện']) {
    const body = 'Kiểm tra quyền khi ' + action + ' trong phân hệ ' + module;
    const alternatives = ['Truy cập quản trị', 'Truy cập (Quản lý Facebook Page)'];
    let note;
    assert.equal(
      catalogHit(body, (s) => {
        note = s;
      }),
      undefined,
    );
    for (const label of alternatives) {
      assert.ok(note.includes(label));
      const hit = catalogHit(body + ', xét quyền “' + label + '”');
      assert.deepEqual(hit?.review.permissions, [label]);
      assert.equal(hit.review.operation, action);
      assert.equal(catalogHit(body + ', không xét quyền ' + label), undefined);
    }
    assert.equal(catalogHit(body + ', xét quyền ' + alternatives.join(' hoặc ')), undefined);
  }
});
