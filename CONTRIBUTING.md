# Contributing / 参与贡献

Original code and documentation use the [MIT License](LICENSE). Preserve all third-party terms. Security concerns go through [private reporting](SECURITY.md).

1. Start with a small, reproducible example, including version, language, browser and input type. For a model change cite a source, units, domain and an example with a hand-computed result.
2. Use Node 24. Run `npm ci --ignore-scripts`, `npm run build`, `npm test` and `npm run check`. Use the [README](README.md) for Linux browser prerequisites. Run `sh scripts/verify.sh` for release work. Reproduce UI changes in both languages and check touch, keyboard, narrow layouts, offline and restoration.
3. Keep views disposable. Remove listeners on unmount, preserve stable sample IDs, avoid user data in markup and keep practice storage separate. For schema changes add migration, invalid-data, backup recovery and conflict tests. Never remove a mode or skip a test to hide a failure.
4. Run `node scripts/formulas.js` after equation changes. Review catalog diffs and include their rationale before updating the baseline hash. A new dependency needs a lockfile, a license review, the inventory from `scripts/notices.js` and any required notices. Use only materials you can license. Keep generated screenshots and any teacher keys outside the source tree.
5. Submit a focused change with tests run, limitations and scrubbed images. Describe ownership and license of each asset. Avoid student records, tokens, private URLs, machine paths, dependency trees and generated archives. Use Prettier on changed JS. Include a changelog entry for user-visible changes.

请先说明目的、复现步骤及预期结果。科学修订需注明来源、量纲、假设与可独立复算的例子。同步更新中英文、对应测试、模型表和授权记录，保护历史存档及课程隔离。说明未测设备和未通过项目。安全问题请走私密渠道。

Review the [code of conduct](CODE_OF_CONDUCT.md) and [build guide](docs/BUILD.md). During RC maintenance, prioritize reproducible correctness, save compatibility, accessibility, privacy and source attribution. For scientific changes include a reference, units, assumptions, a numerical or visual counterexample and a regression check. Do not include private class files.
