// 校园模拟器 - 工程级体检脚本
// 检查 manifest、页面、JS 语法、资源引用
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
let passed = 0;
let failed = 0;

function ok(msg) { passed++; console.log('  [OK] ' + msg); }
function fail(msg) { failed++; console.log('  [FAIL] ' + msg); }

// ===== 1. manifest.json =====
console.log('== 1. manifest.json ==');
const manifestPath = path.join(root, 'src/manifest.json');
if (!fs.existsSync(manifestPath)) {
  fail('manifest.json 不存在');
} else {
  try {
    const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    ok('包名: ' + m.package);
    ok('入口: ' + m.router.entry);
    ok('路由数: ' + Object.keys(m.router.pages).length);
    ok('designWidth: ' + m.config.designWidth);
    ok('features: ' + (m.features || []).map(f => f.name).join(', '));

    // 检查每个路由有没有对应 index.ux
    let routeOk = true;
    for (const [name, cfg] of Object.entries(m.router.pages)) {
      const pagePath = path.join(root, 'src', name, cfg.component + '.ux');
      if (!fs.existsSync(pagePath)) {
        fail('路由 ' + name + ' 缺文件: ' + pagePath);
        routeOk = false;
      }
    }
    if (routeOk) ok('所有路由文件存在');

    // 检查图标
    const iconPath = path.join(root, 'src', m.icon);
    if (fs.existsSync(iconPath)) ok('图标存在: ' + m.icon);
    else fail('图标缺失: ' + m.icon);
  } catch (e) {
    fail('JSON 解析失败: ' + e.message);
  }
}

// ===== 2. app.ux =====
console.log('== 2. app.ux ==');
const appUx = path.join(root, 'src/app.ux');
if (fs.existsSync(appUx)) { ok('存在'); } else { fail('缺失'); }

// ===== 3. 页面检查 =====
console.log('== 3. 页面 .ux 文件 ==');
function checkUx(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    // 顺序检查：template → script → style
    const tIdx = content.indexOf('<template>');
    const sIdx = content.indexOf('<script>');
    const stIdx = content.indexOf('<style>');
    if (tIdx === -1) { fail(filePath + ': 缺 <template>'); return false; }
    if (sIdx === -1) { fail(filePath + ': 缺 <script>'); return false; }
    if (stIdx === -1) { fail(filePath + ': 缺 <style>'); return false; }
    if (!(tIdx < sIdx && sIdx < stIdx)) {
      fail(path.basename(path.dirname(filePath)) + ': 顺序应为 template → script → style');
      return false;
    }
    // 检查没有 CommonJS require
    if (/[^.]require\s*\(/.test(content)) {
      fail(path.basename(path.dirname(filePath)) + ': 有 require()，BlueOS 不认');
      return false;
    }
    // 检查 @keyframes (笔记说不可靠)
    if (/@keyframes/.test(content)) {
      fail(path.basename(path.dirname(filePath)) + ': 有 @keyframes，运行时可能不认');
      return false;
    }
    ok(path.basename(path.dirname(filePath)));
    return true;
  } catch (e) {
    fail(filePath + ': ' + e.message);
    return false;
  }
}

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const f of list) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) results = results.concat(walk(p));
    else if (f.endsWith('.ux')) results.push(p);
  }
  return results;
}

const uxFiles = walk(path.join(root, 'src'));
for (const f of uxFiles) checkUx(f);

// ===== 4. JS 模块 =====
console.log('== 4. JS 模块 ==');
const jsFiles = [];
function walkJs(dir) {
  const list = fs.readdirSync(dir);
  for (const f of list) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walkJs(p);
    else if (f.endsWith('.js')) jsFiles.push(p);
  }
}
walkJs(path.join(root, 'src'));

for (const f of jsFiles) {
  try {
    new Function(fs.readFileSync(f, 'utf8'));
    ok(path.relative(root, f));
  } catch (e) {
    // Function 不认 ESM import/export，只要不是真正的语法错误就算过
    if (/export|import/i.test(e.message) || /Unexpected token.*export/.test(e.message)) {
      ok(path.relative(root, f) + ' (ESM)');
    } else {
      fail(path.relative(root, f) + ': ' + e.message);
    }
  }
}

// ===== 5. 资源 =====
console.log('== 5. 资源图片 ==');
const imgDir = path.join(root, 'src/assets/images');
if (fs.existsSync(imgDir)) {
  const imgs = fs.readdirSync(imgDir).filter(f => f.match(/\.(png|jpg|gif)$/i));
  ok('图片数: ' + imgs.length);
  let totalSize = 0;
  imgs.forEach(function(f) { totalSize += fs.statSync(path.join(imgDir, f)).size; });
  ok('图片总大小: ' + (totalSize / 1024).toFixed(1) + ' KB');
}

// ===== 汇总 =====
console.log('\n== 汇总 ==');
console.log('  通过: ' + passed);
console.log('  失败: ' + failed);
if (failed === 0) {
  console.log('  ✅ 全部通过！');
  process.exit(0);
} else {
  console.log('  ❌ 有 ' + failed + ' 项失败，请修正');
  process.exit(1);
}
