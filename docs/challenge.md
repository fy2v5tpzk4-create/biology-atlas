# 考核与竞赛 / Assessment and races

45 份实验考核复用教学模型。在给定基线下，选择只改变自变量的第二组，并预测**正确对照设计**的变化方向。对照设计与趋势判断默认各 50 分。可在题内调整权重与达标线，改动后重新统计达标实验，原始提交保存在实验记录。通过整份 JSON 存档迁移设置与历史。100 题双语识别库包含未知物鉴定、结构功能、生态与实验设计。每题在同主题内抽取三个干扰项。题目为独立练习，非官方试题或成绩。

45 paired comparisons reuse the quantitative teaching models. Pick the trial changing only the independent variable and predict the direction for that controlled trial. Each component defaults to 50 points. Changing weights or threshold clears the pass counter. Reports retain individual submissions. Settings travel with a full JSON save. The 100 independent identification clues each draw distractors from their own topic. These are practice scores only.

## 本地 / Offline

每日种子为进入模式时的 UTC 日期。每轮十题，现实时间 120 秒，不随模拟调速。每题 10 个百分点，未答题为零。综合分为正确率百分数乘 1000 加剩余秒数。同设备轮流比赛，最近 200 轮保存在本地，显示当天排名。离开模式会中止未完成比赛。

Local play uses the UTC date at mode entry. Take turns on the same device. The ten-question round lasts 120 wall-clock seconds. Each correct answer earns ten percentage points. Overall score is percentage times 1000 plus seconds remaining. Speed ranking sorts by elapsed time alone. The current day's results appear from the last 200 saved local attempts. Leaving the mode abandons unfinished rounds.

## 私人比赛 / Private room deployment

1. 在项目根目录用 Node 24+ 运行 `node server/race.js`。服务只监听 127.0.0.1，默认端口 8787。单机测试用两个独立浏览器配置以免触发多标签写冲突。
2. 班级部署时在可信校园网络用 HTTPS 反向代理转发 POST /race 与 OPTIONS /race，限制请求速率和请求体，关闭请求体及个人标识日志。可设 PORT 和 ALLOW_ORIGIN 限定端口和请求必须携带的准确 Origin。离线文件可能使用 null 来源。默认允许跨来源读取，不使用 Cookie。
3. 在好友与班级中填写可信服务器根地址。房主创建后私下发送房间码，其他人加入后房主启动。等待五秒倒计时。比赛期间避免切换模块和语言。房间最多 50 人。服务器重启或创建满一小时后数据消失。

Run `node server/race.js` in the project root with Node 24+. There are no runtime dependencies. For a classroom, put a trusted, rate-limited HTTPS reverse proxy in front of 127.0.0.1:8787, forward POST and OPTIONS /race, restrict network access and disable identifying logs. PORT changes the listening port. ALLOW_ORIGIN requires the exact request Origin when configured, default * supports offline files. Use the server base URL in Friends & class. Share only the random room code privately. After all join, the host starts a five-second countdown. Stay in the mode and language throughout. Up to 50 participants per room, 500 rooms in memory. Rooms expire at one hour or restart. A minute timer also sweeps idle rooms. Origin checks supplement network access controls.

服务端随机分配私密令牌和种子，验证加入时间、房主权限、答题顺序、答案范围、最小间隔与截止时间，依据服务器接收时间重算成绩。只在结束后共享匿名编号与操作回放。不要求姓名、学号或邮箱。网络延迟影响速度榜，服务无法阻止外部查阅、自动解题或他人代答。仅限低风险教学比赛。失联可切回每日竞赛。

The server uses private random player tokens, withholds the seed until start, and checks host authority, deadlines, sequence numbers, choice range and minimum 180 ms interval. It recomputes scores from timestamped answers, releasing replays only when all finish or time expires. No names, emails or student IDs are requested. Latency affects speed. External help, bots solving a public deck and impersonation remain possible. Use only for low-stakes practice. Daily play remains available offline.

## 验证 / Verification

- `node --test tests/challenge.js` checks clue uniqueness, controlled trial designs, multiplayer rules, replay and loopback HTTP.
- `node server/smoke.js` runs a standalone touch test with Chromium at CHROMIUM or /usr/bin/chromium. It submits all 45 practicals, one clue, a daily race and a live single-player private room, opening both replays.

## 营养侦探 / Nutrient detective

额外的盲样考核使用器材仓库中的蒸馏水、淀粉液、葡萄糖液、白蛋白液、食用油和牛奶。四种检验分别调用自由实验的移液、温度与显色模型，逐次生成空白、阳性参照和未知样本结果。仅就这六种候选物作出判断。正确识别得 70 分，现有证据仅匹配一种候选物得 30 分。报告保留检验顺序、颜色和仍符合证据的候选物。颜色是教学示意，不能用于实际样本定量。

A separate blinded practical draws from six bench samples. Iodine, Benedict’s, Biuret and Sudan III use the bench transfer, temperature and colour models, each with fresh blank, positive reference and unknown portions. A correct identification earns 70 points. Evidence isolating a single candidate earns 30 points. Reports store test order, colours and remaining matches. These qualitative colours support inference among the six candidates only.
