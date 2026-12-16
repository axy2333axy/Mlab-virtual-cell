# Mlab 虚拟细胞研究指南

**[虚拟细胞能做什么？](https://axy2333axy.github.io/Mlab-virtual-cell/)**　·　[六页组会讲解](https://axy2333axy.github.io/Mlab-virtual-cell/#seminar)　·　[组会讲义](https://axy2333axy.github.io/Mlab-virtual-cell/four-uses.pdf)　·　[动手模拟](https://axy2333axy.github.io/Mlab-virtual-cell/#simulate)

首页按四种科研用途组织课程。每篇把模型预测、真实测量、数据要求和结论范围分开讲。KGN 练习中的 A、B、C、D 是假设，真实案例和数据另附文献。讲解模式可用左右键翻页，Esc 返回用途列表。

| 用途 | 真实案例 |
| --- | --- |
| [实验前筛候选](https://axy2333axy.github.io/Mlab-virtual-cell/#use/screen) | [斑马鱼胚胎的基因调控与分化](https://www.nature.com/articles/s41586-022-05688-9) |
| [估算未测指标](https://axy2333axy.github.io/Mlab-virtual-cell/#use/estimate) | [用 RNA 估算人免疫细胞表面蛋白](https://pmc.ncbi.nlm.nih.gov/articles/PMC9979929/) |
| [寻找作用机制](https://axy2333axy.github.io/Mlab-virtual-cell/#use/why) | [检验人脂肪细胞的一种蛋白分解假设](https://pmc.ncbi.nlm.nih.gov/articles/PMC4246081/) |
| [预演新方案](https://axy2333axy.github.io/Mlab-virtual-cell/#use/compare) | [在 A549 细胞中检验联合处理预测](https://pmc.ncbi.nlm.nih.gov/articles/PMC10258562/) |

## 动手模拟细胞

首页的模拟器在浏览器里计算一条胰岛素信号通路。可以比较有无胰岛素、一次和两次输入、保留或去除 IRS-1，播放一小时的变化并下载模拟 CSV。图中的亮点表示 GLUT4 的大致分布。示意位置没有做空间模拟。这些结果不能直接推断葡萄糖摄取量或 KGN、肌管的实验反应。

采用 [Sedaghat、Sherman 和 Quon 的模型](https://doi.org/10.1152/ajpendo.00571.2001) 与[作者公开的无反馈方程](https://artielbm.github.io/Models/Insulin/)。src/insulin.js 将受体相关浓度换算为 pM，按 0.001 分钟步长积分。默认 100 nM、15 分钟对应原文图 7D。分两次输入及 IRS-1 初始量设为零是本站的推演，未在此独立验证。交互与界面在 src/bench.js、src/bench.html、src/bench.css。页面另述的 [ERK1/2 蛋白降解假设检验](https://pmc.ncbi.nlm.nih.gov/articles/PMC4246081/) 出自另一项研究。

主课只保留四种用途、KGN 假设练习、技术进展、组会讲解与模拟。旧讲义、分步课程和资源页不再出现在主课导航中。已收藏的历史链接仍可用。

## 本地使用与维护

离线使用时将 index.html、four-uses.pdf 和 art 文件夹放在一起，打开 index.html。查看文献原文需要联网。

技术与文献页的源码在 src/overview.html、src/overview.css 和 src/overview.js。方法课内容在 src/lessons.js，运算在 src/model.js。改动后用 Node.js 在仓库根目录运行以下命令，不需要安装第三方包。

```sh
node build.mjs
node check.mjs
```

主课 index.html 和兼容旧书签的 roadmap.html 共用 src/roadmap.html、src/course.js、src/roadmap.css。四种用途和组会讲解共用 src/uses-data.js、src/uses.js 和 src/uses.css。只有 roadmap.html 载入旧课的 src/archive.html、src/roadmap.js 和 src/roadmap-data.js。guide.html、methods.html、review.html 和旧讲义保留原址，供已收藏的链接访问。

更新讲义时，从首页或组会模式打印 four-uses.pdf（六页），选择 A4 纵向，开启背景图形并关闭页眉页脚。GitHub Pages 的发布源为 main 分支根目录。
