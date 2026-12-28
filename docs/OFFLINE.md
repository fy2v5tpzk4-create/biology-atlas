# Biology Atlas 1.0.0-rc.6 · 离线版 / Offline edition

**候选版，原创代码使用 MIT 许可证。** 详见同目录 LICENSE 与 THIRD_PARTY。未公开发布。

解压后用允许本地脚本的浏览器打开 index.html，无需账号。文件预览不能执行脚本时，可在解压目录运行 `python3 -m http.server 8000 --bind 127.0.0.1` 并用本机浏览器打开 http://127.0.0.1:8000/ 。平板可由管理员提供可信 HTTPS 站点，先确认设置中的「离线缓存就绪」。缓存更新需关闭旧页面。实体 iPad 未测试。

从顶部「新手教程」开始显微镜或花朵课程。可跳过、继续和重玩。显微镜内可单独启动盲样 A/B。低倍找视野，必要时放大，选择结构并点图标记，分别提交身份和依据。看不清可选证据不足。两张同时交卷后复盘。自由实验可从渗透演示开始，记录天平读数并打开分析。离开前在保存面板下载完整备份，仅恢复可信文件。教程与盲样各自存放在本机，未包含在实验备份内。

**Release candidate. Original project code uses MIT.** See LICENSE and THIRD_PARTY. Extract the ZIP and open index.html with a browser allowing local scripts. If blocked, run the loopback command above in the extracted folder. Use Settings to verify offline caching on a trusted HTTPS site. Close old tabs after an update. Physical iPad Safari is untested.

Switch languages with the top bar. Try Tutorials for microscopy or flower layers. In Microscopy open Blind identification, inspect both slides, mark visible structures and give evidence or explain why it is insufficient. Submit both together. In Free lab start osmosis, record the balance and open Analysis. Download full backups under Save and restore only trusted files. Practice progress stays separate on this device. Browser storage may be cleared. Private races require a separate trusted server. Educational models only.

# 显微观察与课堂标注 / Observation & annotation

## 学生

1. 在显微镜或虚拟解剖的自由视图打开「显微观察与课堂标注」。可选原有的 50 张切片或 15 张解剖剖面。第一次打开切片会带入显微镜的中心、物镜和已完成的测量。再次打开保留笔记，可用「载入显微镜当前视野和测量」追加当前读数。观察本显示清晰的原始模型，不复制照明、染色与失焦效果。
2. 「移动」可拖动视野。选择测量尺，点两个端点或拖线。切换物镜和百分比缩放后，线段与箭头锚定原图。离开画面时可缩小或居中找回。「标注箭头」先填写标签再拖向目标，或按起点、箭尖的顺序点两下。序号对应图下的文字。点击撤销标记可删除最近一条。
3. 「低倍 / 高倍对照」有独立的物镜、中心与缩放。拖动低倍视野后，可令高倍对准低倍中心。再次点对照返回单视野。洋葱表皮与口腔上皮示范用原图标出细胞壁和细胞核。示范修改不保存，点「返回我的记录」开始自己的记录。
4. 填标题和笔记，在点阵纸上用手指、触控笔或鼠标手绘。填写标签、手绘比例尺和证据。手绘图需自行画比例线，注明它代表的长度。图纸不自动校准。解剖图仅供观察，不可测实际尺寸。
5. 教师布置的任务使用「导入任务」打开 JSON。逐项写出判断与理由。证据不足时勾选该项并说明限制。点击「导出带标注」或「导出无标注」，将生成的 HTML 交给教师。两版均保留笔记、手绘笔迹、证据、答案和适用的模型比例尺。无标注版移除箭头、测量线、读数和标签字段。笔记或手绘中自己写入的文字仍然保留。
6. 同一浏览器、地址和配置下，刷新后重新打开观察本，选择原图恢复记录，或点击「学生作答」恢复最近任务。重新导入相同公开任务可找回其作答。浏览器清理存储会丢失进度，HTML 是可打印记录，不能重新导入编辑。

## 教师

选「教师备课」和图像，设置初始视野与公开题干。在题干中明确要求辨认的区域和顺序，避免写入答案。「隐藏样本名和图中标签」默认开启，关闭后可显示图名和库中提示。填写目标名称、参考答案与给分点、分值，在图上放置参考箭头。二维解剖可从原图结构表带入名称和功能。每项 1–100 分，最多 10 项。点击「添加」可继续设置，使用下拉框切换目标。

导出学生任务 JSON，再单独导出教师参考 HTML。教师箭头、结构名称和评分规则不随学生任务或作答记录传输。学生只收到图像索引、视野、题干、标签开关与分值。评分由教师完成。教师图层保存在教师使用的浏览器中，每幅图保留一份最近备课。学生版是本地预览，不能防止同机用户切换模式或查阅源文件。分开使用教师和学生浏览器配置，切勿分享教师配置、参考 HTML 或整个教师资料包。仅分发离线应用和所选的 student 目录内任务。

## Scale and controls

Open **Observation & annotation** in Microscope or Dissection. Pan, select a ruler or arrow, and drag or tap both endpoints. Enter arrow labels before placement. **Low / high** gives two independent fields with shared specimen annotations. Align the high-power centre to the low-power view as needed. The onion and cheek demos are temporary. Resume your own work through Notebook. Add a title, notes, freehand drawing, labels, a manually drawn scale and visual evidence. Clean HTML removes overlay marks, measurements and label fields. Both exports retain freehand strokes and your written evidence.

The diagram library uses unitless coordinates. Only the simulated slide catalog has a model calibration. For objective O and display zoom z, field width is 18000/(O·z) µm. The inverse screen transform maps a point u in a 600-unit drawing to specimen coordinate c + (u−300)·width/600, with c the view centre. Distance is the Euclidean norm between endpoints, converted to millimetres by dividing by 1000. This value is independent of screen density and subsequent zoom. Repeated taps can differ due to touch resolution. The scale is illustrative and unsuitable for measuring real-world specimens.

## Classroom workflow

In Teacher, choose an image and set the initial view. Write a public prompt identifying regions in order. Keep names and hints hidden as needed. For each target enter the private name, rubric, points and a reference arrow. Send only the student task JSON and the offline application. Keep the separate answer key private. Use different browser profiles. There is no account authentication. Open task accepts JSON. Students can select Insufficient evidence and must give reasons. Export HTML for manual review. Reload and reopen the notebook to resume local work. Practice and teacher records remain separate from the lab backup.

## RC.6

虚拟解剖可打开眼球与双子叶植物茎的局部三维模型。拖动旋转或用方向键，点表面或结构名，选择单独查看。局部模型及平面解剖图不可测真实长度。显微图为模型标定。生态的元素存量和独立能量示例分开计算。旧存档中未分类的糖按双糖估计，未区分的油体积无法还原。需要可比读数时重新建立该组实验。

Open the eye or stem in Dissection. Rotate by dragging or using arrow keys, then select or isolate structures. Only simulated slide coordinates have a length scale. The ecology energy example is independent of the nutrient ledger. For comparisons with legacy sugar or oil mixtures, start a fresh trial. All readings are educational simulations.
