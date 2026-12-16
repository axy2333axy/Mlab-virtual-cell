# Mlab 虚拟细胞研究指南

**[虚拟细胞能做什么？](https://axy2333axy.github.io/Mlab-virtual-cell/)**　·　[六页组会讲解](https://axy2333axy.github.io/Mlab-virtual-cell/#seminar)　·　[组会讲义](https://axy2333axy.github.io/Mlab-virtual-cell/four-uses.pdf)　·　[七步讲义](https://axy2333axy.github.io/Mlab-virtual-cell/roadmap.pdf)

首页按四种科研用途组织课程。每篇把模型预测、真实测量、数据要求和结论范围分开讲。KGN 练习中的 A、B、C、D 是假设，真实案例和数据另附文献。讲解模式可用左右键翻页，Esc 返回用途列表。

| 用途 | 真实案例 |
| --- | --- |
| [实验前筛候选](https://axy2333axy.github.io/Mlab-virtual-cell/#use/screen) | [斑马鱼胚胎的基因调控与分化](https://www.nature.com/articles/s41586-022-05688-9) |
| [估算未测指标](https://axy2333axy.github.io/Mlab-virtual-cell/#use/estimate) | [用 RNA 估算人免疫细胞表面蛋白](https://pmc.ncbi.nlm.nih.gov/articles/PMC9979929/) |
| [寻找作用机制](https://axy2333axy.github.io/Mlab-virtual-cell/#use/why) | [检验人脂肪细胞的一种蛋白分解假设](https://pmc.ncbi.nlm.nih.gov/articles/PMC4246081/) |
| [预演新方案](https://axy2333axy.github.io/Mlab-virtual-cell/#use/compare) | [在 A549 细胞中检验联合处理预测](https://pmc.ncbi.nlm.nih.gov/articles/PMC10258562/) |

[进阶七步课程](https://axy2333axy.github.io/Mlab-virtual-cell/#path)可从功能变化、基因表达、基因作用、物质去向和细胞交流中选择一个方向，再分步查看研究目标、数据、结论范围与设备。首页提供选题引导，每条路线都能分步学习、回顾和重新开始。进度仅保存在当前浏览器。分组练习来自 GEO 公开的 KGN 样本记录。五个交互示例使用虚构数字或关系。

[动手模拟细胞](https://axy2333axy.github.io/Mlab-virtual-cell/#simulate)　·　[单页 PDF](https://axy2333axy.github.io/Mlab-virtual-cell/brief.pdf)　·　[技术与文献](https://axy2333axy.github.io/Mlab-virtual-cell/guide.html)　·　[方法练习](https://axy2333axy.github.io/Mlab-virtual-cell/methods.html)　·　[回顾基础知识](https://axy2333axy.github.io/Mlab-virtual-cell/review.html)

## 动手模拟细胞

首页的模拟器在浏览器里计算一条胰岛素信号通路。可以比较有无胰岛素、一次和两次输入、保留或去除 IRS-1，播放一小时的变化并下载模拟 CSV。图中的亮点表示 GLUT4 的大致分布。示意位置没有做空间模拟。这些结果不能直接推断葡萄糖摄取量或 KGN、肌管的实验反应。

采用 [Sedaghat、Sherman 和 Quon 的模型](https://doi.org/10.1152/ajpendo.00571.2001) 与[作者公开的无反馈方程](https://artielbm.github.io/Models/Insulin/)。src/insulin.js 将受体相关浓度换算为 pM，按 0.001 分钟步长积分。默认 100 nM、15 分钟对应原文图 7D。分两次输入及 IRS-1 初始量设为零是本站的推演，未在此独立验证。交互与界面在 src/bench.js、src/bench.html、src/bench.css。页面另述的 [ERK1/2 蛋白降解假设检验](https://pmc.ncbi.nlm.nih.gov/articles/PMC4246081/) 出自另一项研究。

技术与文献页介绍成纤维细胞、骨骼肌肌管和卵巢颗粒细胞可用的公开资源及局限。方法附录中的互动读数为教学合成，文献发现与演示运算分开标明。没有上传实验数据的功能。答题状态仅保存在浏览器中。

## 方法附录

1. 第 1–3 课检验模型是否学会处理效应，演示供体权重和稀有细胞分布。
2. 第 4 课在浏览器中重新拟合岭回归，比较留孔、留供体、插值和外推。可下载 180 行教学数据与测试预测。CSV 中 scenario_id 的 1 至 4 对应页面上从左到右的四种拆分。
3. 第 5–7 课依次讨论组合交互、带正负方向的网络和代谢通量的可行范围。教学计算不等同于运行同名研究软件。
4. 第 8 课阅读原始研究并匹配任务。第 9 课按目标、数据、拆分方式生成 Markdown 方案草稿。

## 本地使用与维护

将 art 文件夹、index.html、four-uses.pdf、brief.pdf、roadmap.html、roadmap.pdf、guide.html、methods.html、review.html 保存在同一文件夹，打开 index.html。原先的首页技术节点、三类细胞、训练建议和 #lab1 至 #lab9 链接均可用。阅读论文原文需要联网。

技术与文献页的源码在 src/overview.html、src/overview.css 和 src/overview.js。方法课内容在 src/lessons.js，运算在 src/model.js。改动后用 Node.js 在仓库根目录运行以下命令，不需要安装第三方包。

```sh
node build.mjs
node check.mjs
```

index.html 与 roadmap.html 是同一份课程，使用 art 文件夹中的插图。它们和 guide.html、methods.html 由构建脚本生成。七步课程资料在 src/roadmap-data.js，页面、样式、交互和打印逻辑在 src/roadmap.html、src/roadmap.css 和 src/roadmap.js。用途案例在 src/uses-data.js，课程和讲解模式共用 src/uses.js、src/uses.css。更新打印稿时，从首页或组会模式打印 four-uses.pdf（六页），从 #path 打印 roadmap.pdf（八页）。均选择 A4 纵向、背景图形开启、关闭页眉页脚。发布时与相应源码一起保存。GitHub Pages 的发布源为 main 分支根目录。
