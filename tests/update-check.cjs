// 检查更新：版本解析与比较、远端 @version 提取、本地头部版本可读
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const api = require(path.join(__dirname, '..', 'form-prefill-helper.user.js'));

// 数字段解析：忽略前缀 v、空白和预发布后缀
assert.deepEqual(api.parseVersion('1.2.5'), [1, 2, 5]);
assert.deepEqual(api.parseVersion('v1.2.5'), [1, 2, 5]);
assert.deepEqual(api.parseVersion(' 1.2.5\n'), [1, 2, 5]);
assert.deepEqual(api.parseVersion('1.2.4-beta.1'), [1, 2, 4, 1]);
assert.deepEqual(api.parseVersion(''), []);
assert.deepEqual(api.parseVersion(null), []);

// 比较：相等、大小、缺位补零、多位数不能按字符串比
assert.equal(api.compareVersion('1.2.5', '1.2.5'), 0);
assert.equal(api.compareVersion('1.2.5', '1.2'), 1);
assert.equal(api.compareVersion('1.2', '1.2.0'), 0);
assert.equal(api.compareVersion('1.10.0', '1.9.9'), 1);
assert.equal(api.compareVersion('1.2.4', '1.2.5'), -1);
assert.equal(api.compareVersion('2.0.0', '1.99.99'), 1);
assert.equal(api.compareVersion('1.2.5.1', '1.2.5'), 1);

// 远端元数据块里的 @version
assert.equal(api.remoteVersion('// ==UserScript==\n// @name x\n// @version      1.9.9\n// ==/UserScript==\n'), '1.9.9');
// 不带缩进也认
assert.equal(api.remoteVersion('// ==UserScript==\n//@version 2.3.0\n'), '2.3.0');
// 注释里提到 @version 但没给值时不误判
assert.equal(api.remoteVersion('// 检查更新：读取 @version 字段\nconst v = "@version";'), '');
// 远端返回 HTML 错误页
assert.equal(api.remoteVersion('<html><body>404</body></html>'), '');

// 本地脚本头部必须自带可解析的版本号，否则按钮一按就报错
const self = fs.readFileSync(path.join(__dirname, '..', 'form-prefill-helper.user.js'), 'utf8');
const own = api.remoteVersion(self);
assert.ok(own, '脚本头部必须能取到 @version');
assert.equal(api.compareVersion(own, own), 0);

console.log('PASS: 版本解析与比较、远端 @version 提取、本地头部版本可读。');
