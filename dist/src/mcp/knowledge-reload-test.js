import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { clearKnowledgeCache, getQaAnswerEvidence, getQaAnswerEvidenceRows, qaAnswerDigest } from './loader.js';
import { searchVietnameseLogic } from './search.js';
const before = process.cwd();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kiem-tra-tai-lai-kho-'));
const data = path.join(tmp, 'knowledge', 'vi');
const q = 'Đối chiếu phiếu tồn sau khi tải lại kho thế nào?';
const b = 'Cẩm nang đối chiếu phiếu tồn';
function writeFixture(n, staleAnnotation = false) {
    const qaRow = {
        id: 'vi-thu', questionVi: q, answerVi: 'Nội dung hỏi đáp bản ' + n, moduleNameVi: 'Kho hàng', questionType: 'Xử lý lỗi',
        tags: ['phiếu tồn'], alternativeQuestionsVi: ['Cách đối chiếu phiếu tồn sau lúc làm mới?', 'Kho nạp lại thì rà phiếu tồn bằng cách nào?'],
    };
    fs.writeFileSync(path.join(data, 'qa', 'qa-bank.json'), JSON.stringify([qaRow]));
    fs.writeFileSync(path.join(data, 'playbooks', 'doi-chieu.md'), '# ' + b + '\n\n## Phiếu tồn cần kiểm tra\nNội dung cẩm nang bản ' + n + '\n');
    fs.writeFileSync(path.join(data, 'qa', 'answer-evidence.json'), JSON.stringify([{ id: 'vi-thu', answerDigest: qaAnswerDigest(staleAnnotation ? { ...qaRow, answerVi: 'Nội dung hỏi đáp bản ' + (n - 1) } : qaRow), conditionsVi: 'Điều kiện mẫu bản ' + (staleAnnotation ? n - 1 : n) }]));
    fs.writeFileSync(path.join(data, 'last.json'), JSON.stringify({ fixture: n }));
    fs.renameSync(path.join(data, 'last.json'), path.join(data, 'manifest.json'));
}
function check(n, staleAnnotation = false) {
    const hits = searchVietnameseLogic(q, 'all', 1);
    assert.match(hits[0]?.summaryVi ?? '', new RegExp('hỏi đáp bản ' + n));
    // Cache returns copies; changing caller text cannot contaminate next answer.
    hits[0].summaryVi = 'Không được làm bẩn cache';
    assert.match(searchVietnameseLogic(q, 'all', 1)[0]?.summaryVi ?? '', new RegExp('hỏi đáp bản ' + n));
    assert.match(searchVietnameseLogic('Phiếu tồn cần kiểm tra', 'playbook', 1)[0]?.summaryVi ?? '', new RegExp('cẩm nang bản ' + n));
    assert.equal(getQaAnswerEvidenceRows().length, 1);
    if (staleAnnotation) {
        assert.equal(getQaAnswerEvidence().length, 0, 'Giữ nguyên ID nhưng đổi đáp án phải ẩn chú thích cũ');
    }
    else {
        assert.equal(getQaAnswerEvidence().find(row => row.id === 'vi-thu')?.conditionsVi, 'Điều kiện mẫu bản ' + n);
    }
}
try {
    fs.mkdirSync(path.join(data, 'qa'), { recursive: true });
    fs.mkdirSync(path.join(data, 'playbooks'), { recursive: true });
    process.chdir(tmp);
    writeFixture(1);
    check(1);
    writeFixture(2);
    clearKnowledgeCache();
    check(2);
    writeFixture(3, true);
    await sleep(3100);
    check(3, true);
    writeFixture(4);
    await sleep(3100);
    check(4);
    fs.writeFileSync(path.join(data, 'qa', 'qa-bank.json'), '[');
    assert.throws(() => clearKnowledgeCache());
    check(4);
    writeFixture(5);
    const file = path.join(data, 'qa', 'qa-bank.json');
    const [row] = JSON.parse(fs.readFileSync(file, 'utf8'));
    fs.writeFileSync(file, JSON.stringify([row, { ...row, id: 'changed', answerVi: 'Khác biệt.' }]));
    assert.throws(() => clearKnowledgeCache());
    check(4);
    writeFixture(6);
    clearKnowledgeCache();
    check(6);
    console.log('Đạt: nạp lại thủ công và theo manifest đều cập nhật hỏi đáp, cẩm nang, chú thích và chỉ mục mà không khởi động lại.');
}
finally {
    process.chdir(before);
    fs.rmSync(tmp, { recursive: true, force: true });
}
