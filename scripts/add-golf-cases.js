const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'data', 'formulas.json');

const d = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const now = new Date().toISOString();
const exists = new Set(d.formulas.map((f) => f.id));

const cases = [
  {
    id: 'golf-case-palindrome',
    title: '案例｜数字回文（自身+反写）',
    category: 'golf',
    tags: ['Code Golf', '案例', 'LAMBDA', '递归'],
    summary: '反复「自身 + 反写」直到回文，递归 LAMBDA 的最短可读形态。',
    formula: '=LET(f,LAMBDA(f,n,LET(r,--CONCAT(MID(n,SEQUENCE(LEN(n),,LEN(n),-1),1)),IF(n=r,n,f(f,n+r)))),f(f,A2))',
    detail: '【案例数据】134→565（1 步）、193→584→1069→10670→18271→35552→61105→111221→233332（8 步）、169→1130→1441（2 步）、474 本身回文（0 步）。\n'
      + '【逐段】① SEQUENCE(LEN(n),,LEN(n),-1) 生成倒序位置；② MID 逐位取字符 + CONCAT 拼成反写 + -- 转数值；③ n=r 时返回，否则 f(f,n+r) 递归（自引用必须把 f 当参数传进去）；④ 外层 f(f,A2) 启动。\n'
      + '【坑】-- 不能省，CONCAT 返回文本；生产环境给递归加步数上限。\n'
      + '【字符数】可读版 100 字符；抽变量版 111 字符，几乎不亏。',
    notes: '递归深度到 8 步为主，个别数可能接近迭代上限，建议加 IF(步数>50, "超限", ...) 保护。',
    compat: 'Excel 365/2021+ / WPS 新版',
    level: '进阶',
    version: '1.0.0',
  },
  {
    id: 'golf-case-special-base',
    title: '案例｜特殊进制逆运算（每位进制不同）',
    category: 'golf',
    tags: ['Code Golf', '案例', 'BASE', 'MAP'],
    summary: '每位进制不同时，用「序号 ÷ 权重取整再取余」批量生成全部数。',
    formula: '=LET(m,--TEXTSPLIT(A2,"-"),n,PRODUCT(m),w,MAP(SEQUENCE(4),LAMBDA(k,PRODUCT(INDEX(m,SEQUENCE(4-k+1,,k+1))))),idx,SEQUENCE(n,,0),BYROW(MOD(INT(idx/TOROW(w)),TOROW(m)),LAMBDA(r,TEXTJOIN("-",,r))))',
    detail: '【案例数据】A2="2-5-4-3"（千位逢2、百位逢5、十位逢4、个位逢3），总量 2×5×4×3=120，输出 0-0-0-0、0-0-0-1、0-0-0-2、0-0-1-0…\n'
      + '【算理】权重 = 右侧所有进制的连乘：个位1、十位3、百位12、千位60。第 k 位 = MOD(INT(序号/权重), 该位进制)。\n'
      + '【逐段】① --TEXTSPLIT 转数值数组；② PRODUCT 求总量；③ MAP 求每位权重（第 k 位右侧连乘）；④ SEQUENCE 生成序号；⑤ idx/TOROW(w) 广播成 120×4，INT+MOD 得每位数；⑥ BYROW+TEXTJOIN 拼成 0-0-0-0。\n'
      + '【坑】TOROW 方向：idx 列向量、w/m 必须转行向量才能广播；m=1 时整列恒 0。',
    notes: 'BYROW 是合规的逐行处理，不是题目禁止的「列与列 & 拼接」。',
    compat: 'Excel 365/2021+ / WPS 新版',
    level: '进阶',
    version: '1.0.0',
  },
  {
    id: 'golf-case-paren',
    title: '案例｜括号行动（只加一对括号求最小）',
    category: 'golf',
    tags: ['Code Golf', '案例', 'REPLACE', 'WPS'],
    summary: '枚举左右括号位置，求值后排序取最小；REPLACE 第 3 参数写 0 即「插入」。',
    formula: '=LET(e,B10,p,ROW(1:25),q,COLUMN(A:Z),cand,TOCOL(REPLACE(REPLACE(e,p,0,"("),q,0,")")),v,EVALUATE(cand),TAKE(SORT(HSTACK(cand,v)),1,1))',
    detail: '【案例数据】302-293 → 30(2-293) = -8730；88*255-593 → 88*25(5-593) = -1293600；518+712*318 → 518+7(1)2*318 = 4970。\n'
      + '【算理】括号把「减号左边」变成乘数：30(2-293) = 30*(2-293) = -8730。\n'
      + '【逐段】① REPLACE(e,p,0,"(") 在 25 个位置插左括号（长度 0 = 插入）；② 再插右括号得 25×26 候选；③ TOCOL 压平；④ EVALUATE 求值（WPS 专属）；⑤ SORT+HSTACK+TAKE 取最小。\n'
      + '【坑】REPLACE 第 3 参数别省，写 0；越界位置要 IFERROR；Excel 365 无 EVALUATE，需自写解析器。',
    notes: 'EVALUATE 仅 WPS 可用，Excel 365 请改用递归 LAMBDA 解析四则运算。',
    compat: 'WPS（EVALUATE）',
    level: '进阶',
    version: '1.0.0',
  },
];

let added = 0;
for (const c of cases) {
  if (exists.has(c.id)) continue;
  d.formulas.push({
    ...c,
    params: [],
    createdAt: now,
    updatedAt: now,
    versions: [{ version: c.version, date: now.slice(0, 10), type: '新增', summary: 'Code Golf 深度案例', formula: c.formula, definition: c.definition || '' }],
  });
  added++;
}

d.updatedAt = now;
fs.writeFileSync(DATA, JSON.stringify(d, null, 2) + '\n', 'utf8');
console.log('added', added, 'total', d.formulas.length);
