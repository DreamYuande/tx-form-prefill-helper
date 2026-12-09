// 离线验证用的小服务器：只服务本地测试页与两个接口，不访问外网。
// 用法：node tests/harness/server.cjs [port]
const http = require('http');
const fs = require('fs');
const path = require('path');

const SCRIPT_PATH = path.join(__dirname, '..', '..', 'form-prefill-helper.user.js');
const PORT = Number(process.argv[2] || process.env.PORT || 18923);

// 两个题目：一个必填文本、一个单选，足够让面板渲染出正常字段。
const FORM = JSON.stringify({
  questions: [
    { id: 1, type: 'SIMPLE', title: '姓名', required: true, dataType: 1, qdata: {} },
    { id: 2, type: 'RADIO', title: '是否参加', dataType: 1, qdata: { options: [{ id: 'a', title: '参加' }, { id: 'b', title: '不参加' }] } },
  ],
  sections: [{ qlist: ['1', '2'] }],
});

// 油猴 API 的本地替身：所有 GM_* 都走 localStorage 或内存，GM_xmlhttpRequest 返回可控脚本正文。
const SHIM = `
window.__remoteScript = '// ==UserScript==\\n// @version 1.2.5\\n// ==/UserScript==\\n';
window.__gmMenu = {};
window.GM_getValue = (k, d) => { try { const v = localStorage.getItem('gm:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
window.GM_setValue = (k, v) => { try { localStorage.setItem('gm:' + k, JSON.stringify(v)); } catch (e) {} };
window.GM_deleteValue = k => { try { localStorage.removeItem('gm:' + k); } catch (e) {} };
window.GM_setClipboard = () => {};
window.GM_registerMenuCommand = (name, fn) => { window.__gmMenu[name] = fn; };
window.GM_info = { script: { version: '1.2.5', downloadURL: 'https://raw.githubusercontent.com/local/fixture/form-prefill-helper.user.js' } };
window.GM_xmlhttpRequest = o => setTimeout(() => {
  if (/fail/.test(o.url)) { o.onerror && o.onerror(); return; }
  o.onload && o.onload({ status: 200, responseText: window.__remoteScript });
}, 120);
`;

const HEAD = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>表单预填助手 · 本地测试页</title>
<style>body{font:14px/1.6 "Microsoft YaHei",sans-serif;margin:40px}</style></head><body>
<div class="form-header"><div class="form-header-title-content">本地测试收集表</div>
<div class="form-header-time-setting">12-07 20:26开始</div></div>
<p>本地固定装置：用于验证面板与检查更新按钮，不联网。</p>
`;

function page() {
  const code = fs.readFileSync(SCRIPT_PATH, 'utf8');
  const open = '<' + 'script>', close = '<' + '/script>';
  return HEAD + open + SHIM + close + open + code + close + '</body></html>';
}

const routes = {
  '/cgi-bin/online_docs/user_info': () => ({ type: 'application/json', body: JSON.stringify({ retcode: 0, ret: 0 }) }),
  '/form/data/get': () => ({
    type: 'application/json',
    body: JSON.stringify({ retcode: 0, data: { globalPadId: 'DPaBcD9001', initialAttributedText: { text: FORM } } }),
  }),
};

http.createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (url.pathname === '/favicon.ico') { res.writeHead(204).end(); return; }
  const route = routes[url.pathname];
  if (route) { const r = route(); res.writeHead(200, { 'Content-Type': r.type, 'Cache-Control': 'no-store' }); res.end(r.body); return; }
  if (/^\/form\/D[\w-]+$/.test(url.pathname)) { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(page()); return; }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('not found');
}).listen(PORT, '127.0.0.1', () => console.log(`harness ready http://127.0.0.1:${PORT}/form/DPaBcD9001`));
