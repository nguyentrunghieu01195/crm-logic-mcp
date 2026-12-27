// Select a single setting by its full label. User-supplied parameters describe
// the sample only. Conclusions must come from the corresponding side of the rule.
import { getSystemSettings } from './loader.js';
import { fold } from './business-focus.js';
import { canon } from './fact-catalog.js';
import { requestScope } from './requirements.js';
function applicable(query, r) {
    const requested = requestScope(query), scope = requestScope(r.settingNameVi + ' ' + r.moduleNameVi + ' ' + r.whereToConfigVi);
    return (requested.version.length <= 1 &&
        requested.version.every((v) => scope.version.includes(v)) &&
        requested.integration.every((v) => scope.integration.includes(v)) &&
        requested.platform.every((v) => scope.platform.includes(v)));
}
const uncertain = /\b(?:khong chac|chua chac|chua ro|chua biet|khong ro|khong phai|co le|chua xac nhan|khong the|chua the|thay vi|bo qua|ngoai tru|tru khi|hay la|hoac)\b/;
const denial = /\b(?:khong|chua|cam|khong duoc|khong the|truoc khi|khong can|khong con|chua tung|khong muon)$/;
// Locate the literal suffix before canonicalization removes signs, decimal
// separators and the colon between hours and minutes.
function valueAfter(query, label) {
    const words = label.split(' ');
    const pattern = new RegExp('(?:^|[^a-z0-9])' + words.join('[^a-z0-9]+') + '(?=$|[^a-z0-9])');
    const raw = fold(query);
    const match = pattern.exec(raw);
    return match
        ? raw
            .slice(match.index + match[0].length)
            .replace(/^[”"')\s:=]+/, '')
            .replace(/^(?:la|thanh|bang|o muc|toi da|luc|vao) +/, '')
        : '';
}
function clockValue(raw) {
    const m = raw.match(/^(\d{1,2})(?::(\d{2})|\s*(?:gio|h)(?:\s*(\d{1,2})(?:\s*phut)?)?)(?![:\d])(?=\s|[.,!?]|$)/);
    if (!m)
        return;
    const hour = Number(m[1]), minute = Number(m[2] ?? m[3] ?? 0);
    if (hour > 23 || minute > 59)
        return;
    return [hour, minute].map((n) => String(n).padStart(2, '0')).join(':');
}
function change(r, q, query) {
    const label = canon(r.settingNameVi);
    const pos = (' ' + q + ' ').indexOf(' ' + label + ' ');
    if (pos < 0 || label.length < 4)
        return;
    const prefix = q.slice(0, pos).trim(), tail = q.slice(pos + label.length).trim();
    if (/\bkhong dung\b/.test(prefix) ||
        /\bkhong dung (?:tuy chon|che do|tinh nang|cau hinh|tham so)\b/.test(tail))
        return;
    if (uncertain.test(prefix + ' ' + tail))
        return;
    const name = '“' + r.settingNameVi + '”';
    const match = prefix.match(/\b(bat|tat)(?: (?:tuy chon|cau hinh|cai dat|tinh nang|che do|cong tac|tham so)){0,2}$/);
    // "Bắt buộc" is not a switch operation.
    const switches = (prefix + ' ' + tail).match(/\b(?:bat(?! buoc| dau)|tat(?! ca))\b/g) ?? [];
    if (match) {
        if (denial.test(prefix.slice(0, match.index).trim()) || switches.length !== 1)
            return;
        const on = match[1] === 'bat';
        return { on, action: (on ? 'Bật ' : 'Tắt ') + name };
    }
    if (switches.length || denial.test(prefix))
        return;
    // No active record is a state, not an instruction to switch the feature off.
    // Only use a time scope explicitly described by the fallback rule.
    const fallback = canon(r.effectWhenDisabledVi);
    const afterLabel = fold(query).split(fold(r.settingNameVi))[1]?.trim() ?? '';
    const monthly = /^(?:toi kiem tra )?khong co (?:ban|cau hinh)$/.test(prefix) &&
        /^phu (?:du|ca|tron) thang(?:[.!?;]|$)/.test(afterLabel) &&
        /khong co (?:ban|cau hinh) phu du thang/.test(fallback);
    const expired = /^(?:tat ca cac|moi) ban$/.test(prefix) &&
        /^(?:deu )?het hieu luc truoc dau ky(?:[.!?;]|$)/.test(afterLabel) &&
        /khong co ban hieu luc/.test(fallback) &&
        /dau ky/.test(canon(r.effectWhenEnabledVi));
    if (monthly || expired) {
        if (/\b(?:nhung|thay the|bo sung|cap nhat|vua them|gia han|tao moi|nghi viec)\b/.test(tail))
            return;
        const state = monthly
            ? 'Không có bản ' + name + ' phủ đủ tháng'
            : 'Tất cả các bản ' + name + ' đều hết hiệu lực trước đầu kỳ';
        return {
            on: false,
            action: 'Kiểm tra tình trạng hiệu lực của ' + name,
            precondition: state,
            data: state,
            readOnly: true,
        };
    }
    const edit = prefix.match(/\b(dat|dieu chinh|thay doi|doi|cau hinh|thiet lap|cap nhat|nhap|chon)(?: muc| gia tri| tham so)?$/);
    if (edit && denial.test(prefix.slice(0, edit.index).trim()))
        return;
    const before = prefix.match(/\b(?:de trong|bo trong|bo trong gia tri|khong nhap)(?: (?:muc|truong|tuy chon|gia tri))?$/);
    const suffix = valueAfter(query, label);
    const empty = canon(suffix.split(/[.!?;]/)[0]).match(/\b(de trong|bo trong|xoa het lua chon|khong chon muc nao)\b/);
    if (empty || before) {
        if ((before && denial.test(prefix.slice(0, before.index).trim())) ||
            (empty && denial.test(tail.slice(0, empty.index).trim())) ||
            (before && /^\d/.test(suffix)) ||
            !/(?:de trong|khong co|khong nhap|chua cau hinh|khong chon)/.test(canon(r.effectWhenDisabledVi)))
            return;
        return { on: false, action: 'Để trống ' + name };
    }
    const selection = tail.match(/^(?:(?:toi|nhan vien|quan tri vien) )?(?:chon|dat|nhap|thiet lap|cap nhat)\b/);
    if (!edit && !selection)
        return;
    const rule = canon(r.effectWhenEnabledVi);
    // Paired named choices are explicit in the effect descriptions. Avoid
    // treating the negative label as a negation of the user's operation.
    const choices = [r.effectWhenEnabledVi, r.effectWhenDisabledVi].map((effect) => effect.match(/^Chọn ([^,.]{2,35}?) để /iu)?.[1]);
    if (selection && choices.every(Boolean)) {
        const selected = choices.filter((option) => (' ' + tail + ' ').includes(' chon ' + canon(option) + ' '));
        if (selected.length !== 1)
            return;
        return { on: selected[0] === choices[0], action: 'Chọn “' + selected[0] + '” trong ' + name };
    }
    if (/\b(?:thoi diem|thoi gian|gio ap dung)\b/.test(label) && /\bgio da (?:chon|dat)\b/.test(rule)) {
        const time = clockValue(suffix);
        if (!time || /\b(?:khong|chua) (?:chon )?(?:che do )?bat buoc\b/.test(q))
            return;
        return {
            on: true,
            action: 'Đặt ' + name + ' lúc ' + time,
            data: 'Đối chiếu ngay trước, tại và sau mốc ' + time,
            precondition: r.effectWhenEnabledVi.match(/^Nếu ([^,]+),/iu)?.[1],
        };
    }
    if (/^[-−+]\s*\d|^\d+[.,]\d/.test(suffix))
        return;
    const amount = tail.match(/^(?:(?:la|thanh|bang|o muc|toi da) )?(\d{1,12})(?: |$)/)?.[1];
    if (/^\d/.test(suffix) && !amount)
        return;
    const unit = suffix.match(/^\d+\s*(%|phan tram|phut|ngay|gio|thang|dong|vnd|met|ky tu|chu so)(?=\s|[.,!?]|$)/)?.[1];
    if (amount && amount.length > 6 && unit !== 'dong' && unit !== 'vnd')
        return;
    if (amount && unit) {
        const scope = label + ' ' + rule;
        const units = {
            phut: [/\bphut\b/, ' phút'],
            ngay: [/\bngay\b/, ' ngày'],
            gio: [/\bgio\b/, ' giờ'],
            thang: [/\bthang\b/, ' tháng'],
            met: [/\b(?:met|ban kinh)\b/, ' mét'],
            'ky tu': [/\b(?:do dai|ky tu)\b/, ' ký tự'],
            'chu so': [/\b(?:do dai|chu so)\b/, ' chữ số'],
            dong: [/\b(?:muc tien|so tien|tien|dong tien|(?:muc )?giam tru)\b/, ' đồng'],
            '%': [/\b(?:ty le|phan tram|ty trong)\b/, '%'],
        };
        const [supported, display] = units[unit === 'phan tram' ? '%' : unit === 'vnd' ? 'dong' : unit];
        if (!supported.test(scope))
            return;
        if (amount !== '0' && !/\b(?:do dai|do rong)\b/.test(label)) {
            return { on: true, action: 'Đặt ' + name + ' bằng ' + amount + display };
        }
    }
    if (amount === '0') {
        // The rule must describe setting zero, not merely returning zero.
        if (!/\b(?:dat|luu|nhap)(?: gia tri)? 0\b/.test(canon(r.effectWhenDisabledVi)))
            return;
        return { on: false, action: 'Đặt ' + name + ' bằng 0' };
    }
    if (amount && /\bdo rong\b/.test(label)) {
        const scale = rule.match(/\bnhan [a-z ]{1,40} voi (\d{1,5}) diem anh\b/);
        if (!scale)
            return;
        return {
            on: true,
            action: 'Đặt ' + name + ' bằng ' + amount,
            data: 'Đo chiều rộng hiển thị theo điểm ảnh',
            calculation: amount + ' × ' + scale[1] + ' = ' + Number(amount) * Number(scale[1]) + ' điểm ảnh.',
        };
    }
    if (amount && /\b(?:do dai|gioi han|toi da|so ngay|so phut|ban kinh)\b/.test(label)) {
        const sample = tail.match(/\b(\d{1,6}) (?:chu so|ky tu)\b/);
        if (sample && /\bdo dai\b/.test(rule) && /\bvuot\b/.test(rule) && Number(sample[1]) <= Number(amount))
            return;
        return {
            on: true,
            action: 'Đặt ' + name + ' bằng ' + amount,
            data: sample ? 'Dữ liệu thử dài ' + sample[1] + ' ký tự' : undefined,
        };
    }
    // Only infer the configured side if the scenario names a documented
    // feature/condition as well as the control. Never infer from the label alone.
    const data = [];
    for (const feature of r.relatedFeaturesVi) {
        if ((' ' + tail + ' ').includes(' ' + canon(feature) + ' ') && !label.includes(canon(feature)))
            data.push(feature);
    }
    if (/\bchua chot\b/.test(rule) && /\b(?:chua chot|ky luong con mo)\b/.test(tail))
        data.push('Kỳ chưa chốt');
    if (/\bphong ban\b/.test(rule) && /\bphong\b/.test(tail) && /\b(?:tron|du|toan bo) thang\b/.test(tail))
        data.push('Đúng phòng ban và hiệu lực trọn tháng');
    const lookup = tail.match(/\bchon (?:them )?(email|dien thoai|so dien thoai|ma khach)\b/);
    if (lookup && rule.includes(lookup[1]) && /\bma (?:khach )?chua khop\b/.test(tail)) {
        data.push('Mã chưa khớp, chọn thêm ' +
            {
                'dien thoai': 'điện thoại',
                'so dien thoai': 'số điện thoại',
                'ma khach': 'mã khách',
                email: 'email',
            }[lookup[1]]);
    }
    if (!data.length)
        return;
    return { on: true, action: 'Thiết lập ' + name, data: [...new Set(data)].join(', ') };
}
export function settingOperation(query) {
    const q = canon(query);
    const options = getSystemSettings().flatMap((r) => {
        const edit = change(r, q, query);
        return edit && applicable(query, r) ? [{ r, ...edit }] : [];
    });
    return options.length === 1 ? options[0] : undefined;
}
