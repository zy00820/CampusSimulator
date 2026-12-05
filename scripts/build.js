// BlueOS 手表应用构建脚本
// 自动寻找 blueos-pack 并打包
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const manifestPath = path.join(root, 'src/manifest.json');

const TARGETS = [
  { id: 'square', label: '方屏', deviceType: 'watch-square', designWidth: 390 }
];

function parseArgs(argv) {
  const options = { target: 'square', mode: 'release' };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--target') { options.target = argv[i + 1]; i += 1; }
    else if (arg === '--mode') { options.mode = argv[i + 1]; i += 1; }
  }
  return options;
}

function findPacker() {
  // 1. 环境变量
  if (process.env.BLUEOS_PACK && fs.existsSync(process.env.BLUEOS_PACK)) return process.env.BLUEOS_PACK;
  
  // 2. 本地 blueos-pack
  const localPacker = path.join(root, 'node_modules/blueos-pack/bin/index.js');
  if (fs.existsSync(localPacker)) return localPacker;

  // 3. 系统搜索 BlueOS Studio 解压位置
  const searchDirs = [
    '/tmp/blueos-extracted',
    '/tmp/blueos-pack',
    process.env.HOME + '/.blueos-pack'
  ];
  for (const dir of searchDirs) {
    if (!fs.existsSync(dir)) continue;
    const found = spawnSync('find', [dir, '-name', 'blueos-pack', '-type', 'd'], { encoding: 'utf8' });
    if (found.stdout && found.stdout.trim()) {
      const lines = found.stdout.trim().split('\n');
      const match = lines.find(l => l.includes('node_modules/blueos-pack'));
      if (match) {
        const candidate = path.join(match, 'bin/index.js');
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  return null;
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const target = TARGETS.find(t => t.id === options.target) || TARGETS[0];
  const packer = findPacker();

  if (!packer) {
    console.error('[error] 找不到 blueos-pack！');
    console.error('  请先下载 BlueOS Studio Win 版并用 innoextract 提取，或设置 BLUEOS_PACK 环境变量。');
    process.exit(1);
  }

  console.log('=== 校园模拟器 构建 ===');
  console.log('打包器:', packer);
  console.log('目标:', target.label, '(' + target.deviceType + ', designWidth=' + target.designWidth + ')');
  console.log('模式:', options.mode);

  // 临时修改 manifest
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const origDT = manifest.deviceTypeList;
  const origDW = manifest.config.designWidth;
  manifest.deviceTypeList = [target.deviceType];
  manifest.config.designWidth = target.designWidth;
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');

  try {
    const args = [
      packer,
      options.mode === 'debug' ? 'build' : 'release',
      '--device-type', target.deviceType,
      '--force', '--enable-snapshot', 'false'
    ];
    const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
    if (result.status !== 0) {
      console.error('[error] 构建失败 (退出码 ' + result.status + ')');
      process.exit(1);
    }

    // 找产物
    const distDir = path.join(root, 'dist', target.deviceType, options.mode);
    if (fs.existsSync(distDir)) {
      const files = fs.readdirSync(distDir).filter(f => f.endsWith('.rpk'));
      files.forEach(f => {
        const stat = fs.statSync(path.join(distDir, f));
        console.log('\n✅ 成功: dist/' + target.deviceType + '/' + options.mode + '/' + f + ' (' + (stat.size / 1024).toFixed(1) + ' KB)');
      });
    } else {
      console.error('[error] 构建完成但未找到产物');
      process.exit(1);
    }
  } finally {
    // 恢复 manifest
    manifest.deviceTypeList = origDT;
    manifest.config.designWidth = origDW;
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  }
}

main();
