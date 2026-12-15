# Mlab 虚拟细胞研究指南

**[从零开始学研究流程](https://axy2333axy.github.io/Mlab-virtual-cell/)**　·　[七步讲义](https://axy2333axy.github.io/Mlab-virtual-cell/roadmap.pdf)

从功能变化、基因表达、基因作用、物质去向和细胞交流中选择一个问题，再分步查看研究目标、数据、结论范围与设备。首页提供选题引导，每条路线都能分步学习、回顾和重新开始。进度仅保存在当前浏览器。分组练习来自 GEO 公开的 KGN 样本记录。五个交互示例使用虚构数字或关系。

[看一分钟示例](https://axy2333axy.github.io/Mlab-virtual-cell/quick.html)　·　[30 秒讲稿](https://axy2333axy.github.io/Mlab-virtual-cell/quick.html#talk)　·　[单页 PDF](https://axy2333axy.github.io/Mlab-virtual-cell/brief.pdf)　·　[技术与文献](https://axy2333axy.github.io/Mlab-virtual-cell/guide.html)　·　[方法练习](https://axy2333axy.github.io/Mlab-virtual-cell/methods.html)　·　[回顾基础知识](https://axy2333axy.github.io/Mlab-virtual-cell/review.html)

一分钟入门页用一个虚构的肌管例子说明怎样先做预测，再用独立实验检验。页面可复制口头讲稿。图像只用于解释原理，演示不调用外部生物模型。

技术与文献页介绍成纤维细胞、骨骼肌肌管和卵巢颗粒细胞可用的公开资源及局限。方法附录中的互动读数为教学合成，文献发现与演示运算分开标明。没有上传实验数据的功能。答题状态仅保存在浏览器中。

## 方法附录

1. 第 1–3 课检验模型是否学会处理效应，演示供体权重和稀有细胞分布。
2. 第 4 课在浏览器中重新拟合岭回归，比较留孔、留供体、插值和外推。可下载 180 行教学数据与测试预测。CSV 中 scenario_id 的 1 至 4 对应页面上从左到右的四种拆分。
3. 第 5–7 课依次讨论组合交互、带正负方向的网络和代谢通量的可行范围。教学计算不等同于运行同名研究软件。
4. 第 8 课阅读原始研究并匹配任务。第 9 课按目标、数据、拆分方式生成 Markdown 方案草稿。

## 本地使用与维护

将 art 文件夹、index.html、quick.html、brief.pdf、roadmap.html、roadmap.pdf、guide.html、methods.html、review.html 保存在同一文件夹，打开 index.html。原先的首页技术节点、三类细胞、训练建议和 #lab1 至 #lab9 链接均可用。阅读论文原文需要联网。

一分钟入门及单页讲解的源码在 src/intro.html、src/intro.css 和 src/intro.js。技术与文献页的源码在 src/overview.html、src/overview.css 和 src/overview.js。方法课内容在 src/lessons.js，运算在 src/model.js。改动后用 Node.js 在仓库根目录运行以下命令，不需要安装第三方包。

```sh
node build.mjs
node check.mjs
```

index.html 与 roadmap.html 是同一份课程，使用 art 文件夹中的插图。它们和 quick.html、guide.html、methods.html 由构建脚本生成。七步课程资料在 src/roadmap-data.js，页面、样式、交互和打印逻辑在 src/roadmap.html、src/roadmap.css 和 src/roadmap.js。更新打印稿后，分别将 quick.html 和 roadmap.html 按 A4 纵向打印到 brief.pdf 和 roadmap.pdf，开启背景图形并关闭页眉页脚，确认分别为一页和八页。发布时与相应源码一起保存。GitHub Pages 的发布源为 main 分支根目录。
