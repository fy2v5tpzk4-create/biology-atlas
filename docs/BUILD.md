# 构建与复现 / Build and reproduction

从源码 ZIP 的根目录或独立仓库执行。开发端用 Node.js 24、npm 锁文件和 Python 3.9+。正式离线运行仅需解压后的浏览器文件。首次开发安装需要 npm 仓库或已填充缓存。仓库不含 node_modules、浏览器、用户状态或机器配置。

```sh
npm ci --ignore-scripts
npm run build
npm test
npm run check
npm run package
python3 scripts/audit.py
(cd release && sha256sum -c SHA256SUMS)
```

The lockfile includes optional esbuild binaries by platform. CI targets Linux x64. On other hosts the matching optional dependency must be available. The first build creates dist/index.html, sw.js and catalog.json. The offline ZIP adds its readme and license files. To serve only on this machine, use `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`. Keep the same origin for storage. The private competition server is a separate optional process.

## 运行全套验收

安装 Poppler 的 pdftotext、中文字体和浏览器系统依赖。浏览器安装需要网络。若已有缓存，可配置 Playwright 的浏览器路径。Chromium 测试优先使用系统安装。回环测试需要允许绑定本机端口，不能使用公共地址替代。测试结束关闭临时进程。

```sh
npx playwright-core install --with-deps chromium webkit firefox
sh scripts/verify.sh
node scripts/stress.js
npm audit --audit-level=high
```

Use `python3 scripts/audit.py --history` in a full Git checkout. It inspects all reachable objects and nested project archives. The plain command works in a snapshot. Review matches before distribution. The audit is local. The separate npm audit contacts the registry with dependency metadata.

## 独立复现 / Independent rebuild

在首次安装已填充缓存后运行。自动化测试允许在同机独立目录重建，不等于跨平台字节一致。校验文件没有数字签名。

```sh
root=$(pwd)
work=$(mktemp -d)
unzip -q release/Public-Source.zip -d "$work"
cd "$work"
npm ci --offline --ignore-scripts --no-fund --no-audit
npm run package
npm test
diff -r dist "$root/dist"
cmp release/Public-Source.zip "$root"/release/Public-Source.zip
cmp release/*-offline.zip "$root"/release/*-offline.zip
```

`npm run package` produces `release/Public-Source.zip`, the separate offline ZIP and their SHA-256 file. It does not push, create a remote repository or publish a package. Only distribute the reviewed snapshot. Keep all class records, answers and generated media outside the public tree.

## 维护清单

更改模型时更新公式、对应测试、科学报告和假设。修改图片或清单时复核来源、课程与术语，审核目录基线后再变更。新增受控文件先审核暂存区，再运行 `git ls-files | LC_ALL=C sort > scripts/source-files.txt`。`npm run check` 校验文件范围、依赖声明、公式、素材索引、相对链接、CSP、缓存版本与目录哈希。历史报告保留原版本的结果和限制。
