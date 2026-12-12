/* 构建数据：解析 data/lambda-raw.tsv → 合并示例 → 写 data/formulas.json + index.html 种子 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const RAW = path.join(ROOT, 'data', 'lambda-raw.tsv');
const JSON_OUT = path.join(ROOT, 'data', 'formulas.json');
const HTML = path.join(ROOT, 'index.html');

const CAT_MAP = { 人事: 'hr', 日期: 'date', 文本: 'text', 数分: 'stat', 其他: 'other' };

function stripStrings(s) {
  return s.replace(/"(?:[^"]|"")*"/g, '""');
}

function balanced(formula) {
  const s = stripStrings(formula);
  let depth = 0;
  for (const c of s) {
    if (c === '(') depth++;
    else if (c === ')') { depth--; if (depth < 0) return false; }
  }
  return depth === 0;
}

function quotesBalanced(formula) {
  let inStr = false;
  for (let i = 0; i < formula.length; i++) {
    if (formula[i] === '"') {
      if (inStr && formula[i + 1] === '"') { i++; continue; }
      inStr = !inStr;
    }
  }
  return !inStr;
}

function extractLambdaParams(formula) {
  const start = formula.indexOf('LAMBDA(');
  if (start < 0) return [];
  let depth = 1, inStr = false, buf = '', parts = [];
  for (let j = start + 7; j < formula.length; j++) {
    const c = formula[j];
    if (inStr) {
      if (c === '"') {
        if (formula[j + 1] === '"') { buf += '""'; j++; continue; }
        inStr = false;
      }
      buf += c; continue;
    }
    if (c === '"') { inStr = true; buf += c; continue; }
    if (c === '(') { depth++; buf += c; continue; }
    if (c === ')') { depth--; if (depth === 0) break; buf += c; continue; }
    if (c === ',' && depth === 1) { parts.push(buf); buf = ''; continue; }
    buf += c;
  }
  parts.push(buf);
  return parts
    .map((s) => s.trim().replace(/^\[|\]$/g, '').trim())
    .filter((s) => /^[_A-Za-z\u4e00-\u9fa5][_A-Za-z0-9\u4e00-\u9fa5]*$/.test(s));
}

function bump(v, type) {
  const m = String(v).replace(/^v/, '').match(/^(\d+)\.(\d+)\.(\d+)$/) || [null, '1', '0', '0'];
  let [maj, min, pat] = [+m[1], +m[2], +m[3]];
  if (type === '修复') pat += 1;
  else if (type === '升级') min += 1, pat = 0;
  else if (type === '重构') maj += 1, min = 0, pat = 0;
  return `${maj}.${min}.${pat}`;
}

function slugify(name, used) {
  let base = name.replace(/[.\s/]+/g, '-').replace(/[^\w\u4e00-\u9fa5-]/g, '').toLowerCase();
  if (!base) base = 'lambda';
  let id = base, n = 2;
  while (used.has(id)) { id = base + '-' + n++; }
  used.add(id);
  return id;
}

const raw = fs.readFileSync(RAW, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
const errors = [];
const items = [];

raw.forEach((line, idx) => {
  const cols = line.split('\t');
  if (cols.length < 3) { errors.push(`第 ${idx + 1} 行少于 3 列：${line.slice(0, 40)}`); return; }
  const [catName, name, ...rest] = cols;
  const formula = rest.join('\t').trim();
  if (!formula.startsWith('=')) errors.push(`第 ${idx + 1} 行公式不以 = 开头：${name}`);
  if (!balanced(formula)) errors.push(`第 ${idx + 1} 行括号不配对：${name}`);
  if (!quotesBalanced(formula)) errors.push(`第 ${idx + 1} 行引号不配对：${name}`);
  if (!/\)$/.test(formula)) errors.push(`第 ${idx + 1} 行公式未以 ) 结尾：${name}`);
  const category = CAT_MAP[catName.trim()];
  if (!category) errors.push(`第 ${idx + 1} 行未知分类：${catName}`);
  items.push({ category, name: name.trim(), formula });
});

if (errors.length) {
  console.error('校验失败 ' + errors.length + ' 处：');
  errors.forEach((e) => console.error('  - ' + e));
  process.exit(1);
}

const oldFormulas = fs.existsSync(JSON_OUT)
  ? (JSON.parse(fs.readFileSync(JSON_OUT, 'utf8')).formulas || [])
  : [];

const used = new Set();
const formulas = items.map((it) => {
  const params = extractLambdaParams(it.formula);
  const args = params.map((p) => '{{' + p + '}}').join(', ');
  const call = '=' + it.name + '(' + args + ')';
  const id = slugify(it.name, used);
  const parts = it.name.split('.').filter(Boolean);
  const tags = Array.from(new Set(parts.slice(1))).slice(0, 4);
  const today = new Date().toISOString().slice(0, 10);
  const prev = oldFormulas.find((x) => x.id === id);
  let version = prev && prev.version ? prev.version : '1.0.0';
  let versions = prev && prev.versions && prev.versions.length ? prev.versions.slice() : [];
  const lastDef = versions.length ? versions[versions.length - 1].definition : null;
  if (!versions.length) {
    versions = [{ version, date: today, type: '新增', summary: '从个人公式表导入', formula: call, definition: it.formula }];
  } else if (lastDef && lastDef !== it.formula) {
    version = bump(version, '修复');
    versions.push({ version, date: today, type: '修复', summary: '由 lambda-raw.tsv 更新定义', formula: call, definition: it.formula });
  }
  return {
    id,
    title: it.name,
    category: it.category,
    tags,
    summary: params.length ? `LAMBDA 自定义函数，参数：${params.join('、')}` : 'LAMBDA 自定义函数，无需参数，直接调用',
    detail: '在「公式 → 名称管理器 → 新建」中把下面的定义保存为该名称，之后在单元格里用调用方式即可使用。',
    formula: call,
    definition: it.formula,
    params: params.map((p) => ({ name: p, desc: '', example: '' })),
    notes: '',
    compat: { excel: '365/2021+（LAMBDA）', wps: '新版（LAMBDA）', level: 'both' },
    level: '进阶',
    createdAt: today,
    updatedAt: today,
    version,
    versions,
  };
});

// 合并原有示例模板（若存在）
let demo = [];
if (fs.existsSync(JSON_OUT)) {
  demo = oldFormulas
    .filter((f) => !f.definition)
    .filter((f) => !['idcard_birth', 'idcard_gender', 'text_date', 'datedif_age', 'workday'].includes(f.id))
    .map((f) => {
      const catMap = { lookup: 'lookup', stat: 'stat', text: 'text', date: 'date', logic: 'logic', array: 'array', clean: 'clean', hr: 'hr' };
      return { ...f, category: catMap[f.category] || f.category };
    });
}

const categories = [
  { id: 'hr', name: '人事', icon: '👔' },
  { id: 'date', name: '日期', icon: '📅' },
  { id: 'text', name: '文本', icon: '✏️' },
  { id: 'stat', name: '数分', icon: '📊' },
  { id: 'other', name: '其他', icon: '🧩' },
  { id: 'lookup', name: '查找引用', icon: '🔍' },
  { id: 'logic', name: '条件判断', icon: '🔀' },
  { id: 'array', name: '动态数组', icon: '⚡' },
  { id: 'clean', name: '数据清洗', icon: '🧹' },
  { id: 'golf', name: 'Code Golf', icon: '🏌️' },
];

const data = {
  schemaVersion: 2,
  appName: 'Excel 公式库',
  updatedAt: new Date().toISOString(),
  categories,
  formulas: [...formulas, ...demo],
};

// 校验分类引用
const catIds = new Set(categories.map((c) => c.id));
data.formulas.forEach((f) => { if (!catIds.has(f.category)) errors.push('分类引用无效：' + f.id + ' → ' + f.category); });

const pretty = JSON.stringify(data, null, 2);
fs.writeFileSync(JSON_OUT, pretty + '\n', 'utf8');

// 更新 index.html 内嵌种子
let html = fs.readFileSync(HTML, 'utf8');
const seed = JSON.stringify(data);
const next = html.replace(
  /(<script id="seed-data" type="application\/json">)[\s\S]*?(<\/script>)/,
  (m, a, b) => a + seed + b,
);
if (next === html) { console.error('未能替换 index.html 中的 seed-data'); process.exit(1); }
fs.writeFileSync(HTML, next, 'utf8');

const byCat = {};
data.formulas.forEach((f) => { byCat[f.category] = (byCat[f.category] || 0) + 1; });
console.log('导入完成：' + formulas.length + ' 条 LAMBDA + ' + demo.length + ' 条模板示例 = ' + data.formulas.length + ' 条');
console.log('分类分布：' + JSON.stringify(byCat));
console.log('无参数公式：' + formulas.filter((f) => !f.params.length).length + ' 条');
console.log('JSON 大小：' + (pretty.length / 1024).toFixed(1) + ' KB');
