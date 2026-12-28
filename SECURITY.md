# Security policy / 安全说明

Only the latest release candidate is under active review. Previous candidates are historical. There is no guaranteed response time or long-term support commitment.

## Private reporting

Use GitHub **Security → Report a vulnerability** only when the owner has enabled private reporting. Until then use an established private channel to the project owner. If none is available, request a private contact without sharing details. Do not open public issues with sensitive details. Send version, browser, offline or hosted context, impact and a minimal redacted reproduction. Exclude credentials, student information, room codes, user files and live endpoints. Maintainers should acknowledge privately, reproduce with synthetic data, prepare a regression test and coordinate disclosure after a fix.

发现安全或隐私问题，请使用已开启的 GitHub 私密漏洞报告，或联系项目所有者的既有私密渠道。当前交付不含已启用的公开仓库或报告地址。未建立渠道时只请求联系方式。不要在公开 Issue 粘贴漏洞细节、个人资料或存档。

## Safe use and deployment

- Local storage and downloaded files are unencrypted. Use a separate browser profile on shared devices. Export a trusted backup before replacing saves or clearing browser data. Review free-text labels and notes before sharing reports. Local exercises and answer keys can be inspected.
- Restore only known backups and designs. Import validation checks shape and some ranges. The application does not authenticate imported content. Treat generated HTML and spreadsheet files as documents from the person who supplied the data.
- Keep the HTML and worker together on a dedicated trusted origin. Use HTTPS except for loopback, avoid shared origins and close old tabs after updates. The CSP permits HTTPS connections for optional private races. The core experience has no analytics.
- `server/race.js` is optional. Its CLI binds to loopback. An empty ALLOW_ORIGIN permits all origins for compatibility with local files. When hosting, set the exact trusted Origin including scheme and port, restrict network access, rate-limit at a TLS reverse proxy and suppress identifying logs. Origin checks do not authenticate participants. Keep the room code private and never share player tokens. Data expire after one hour and are swept every minute. Proxies can see IP addresses. No public multiplayer service is included.
- Builds use a lockfile and disabled install scripts. Run `npm audit` before release. A zero advisory result does not rule out defects. Recheck licenses, screenshots, backups, secrets and lockfile changes for every release. Git history needs a separate review if imported elsewhere.

本地进度与下载文件未加密。共享设备请分开使用浏览器配置。只导入可信文件。私人赛默认允许跨来源访问，校园部署需限制来源和网络范围。详见[私人赛部署](docs/challenge.md)。

## Release review

Run `npm run check` after building. Use `python3 scripts/audit.py --history` after packaging from a full Git checkout. The scanner reviews common secret patterns, local paths, identifying contact patterns, image metadata, Git objects and nested ZIP entries. Inspect images, uncommon secrets and free text manually. The MIT license covers original project work. Publication is a separate action.
