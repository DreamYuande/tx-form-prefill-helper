// 收集表头部时间文案解析：覆盖填写页真实出现的四种形态
const assert = require('assert');
const path = require('path');
const api = require(path.join(__dirname, '..', 'form-prefill-helper.user.js'));
const now = Date.parse('2026-12-07T12:00:00+08:00');

// 只设开始时间
assert.equal(api.openingTime('10-31 20:26开始', now), '2026-10-31T20:26:00');
assert.equal(api.openingTime('2027-01-01 09:00开始', now), '2027-01-01T09:00:00');
assert.equal(api.openingTime('每周收集, 10-31 20:26开始', now), '2026-10-31T20:26:00');
// 同日起止：文案里没有“开始”二字，取起点
assert.equal(api.openingTime('10-31 20:26-21:26', now), '2026-10-31T20:26:00');
assert.equal(api.openingTime('10-31 20:26 - 21:26', now), '2026-10-31T20:26:00');
// 跨日起止
assert.equal(api.openingTime('10-31 20:26至11-01 09:00', now), '2026-10-31T20:26:00');
assert.equal(api.openingTime('2027-01-01 09:00至2027-01-02 09:00', now), '2027-01-01T09:00:00');
// 只设截止时间：没有开放时刻，不能把截止时间当成开放时间
assert.equal(api.openingTime('10-31 20:26截止', now), '');
// 其他写法与容错
assert.equal(api.openingTime('2026年10月31日 20:26 开始填写', now), '2026-10-31T20:26:00');
assert.equal(api.openingTime('2026/10/31 20:26开始', now), '2026-10-31T20:26:00');
assert.equal(api.openingTime('10-31 20:26:30开始', now), '2026-10-31T20:26:30');
assert.equal(api.openingTime('10-31 20：26开始', now), '2026-10-31T20:26:00');
assert.equal(api.openingTime('未设置', now), '');
assert.equal(api.openingTime('名单收集', now), '');
assert.equal(api.openingTime('2026级新生 12-07 报名', now), '');
assert.equal(api.openingTime('', now), '');
// 按天开放（docs.qq.com 填写页实测文案）：只有日期区间，没有时分
assert.equal(api.openingTime('12-07至12-15', now), '2026-12-07T00:00:00');
assert.equal(api.readOpening('12-07至12-15', now).kind, 'date');
assert.equal(api.openingTime('10-31至11-02', now), '2026-10-31T00:00:00');
assert.equal(api.readOpening('10-31 20:26开始', now).kind, 'time');
// 未开放时的弹窗正文：“本次收集暂未开始，开始时间为: MM-DD HH:mm”
assert.equal(api.openingFromNotice('本次收集暂未开始，开始时间为: 12-07 20:00').at, '2026-12-07T20:00:00');
assert.equal(api.openingFromNotice('本次收集暂未开始，开始时间为: 2027-01-01 09:00').at, '2027-01-01T09:00:00');
assert.equal(api.openingFromNotice('本次收集暂未开始'), null);
// 原有断言保持
assert.equal(api.openingTime('报名表 10-31 20:26开始', Date.parse('2026-10-24T12:00:00Z')), '2026-10-31T20:26:00');
console.log('PASS: 头部时间文案解析，开始/截止/同日起止/跨日起止/跨年及容错。');
