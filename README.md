# Mlab 虚拟细胞技术全景

[打开技术全景](https://axy2333axy.github.io/Mlab-virtual-cell/)　·　[方法练习](https://axy2333axy.github.io/Mlab-virtual-cell/methods.html)　·　[回顾基础知识](https://axy2333axy.github.io/Mlab-virtual-cell/review.html)

首页以公开资料说明虚拟细胞的主要技术节点。选择成纤维细胞、骨骼肌肌管或卵巢颗粒细胞，查看能复用的资源、局限和需要补充的证据。选择手头材料，判断是否需要训练。首页不运行外部生物模型。方法附录中的互动读数为教学合成，文献发现与演示运算分开标明。没有上传实验数据的功能。答题状态仅保存在浏览器中。

## 方法附录

1. 第 1–3 课检验模型是否学会处理效应，演示供体权重和稀有细胞分布。
2. 第 4 课在浏览器中重新拟合岭回归，比较留孔、留供体、插值和外推。可下载 180 行教学数据与测试预测。CSV 中 scenario_id 的 1 至 4 对应页面上从左到右的四种拆分。
3. 第 5–7 课依次讨论组合交互、带正负方向的网络和代谢通量的可行范围。教学计算不等同于运行同名研究软件。
4. 第 8 课阅读原始研究并匹配任务。第 9 课按目标、数据、拆分方式生成 Markdown 方案草稿。

## 本地使用与维护

打开 index.html 浏览技术全景。让 methods.html 和 review.html 保存在同一文件夹即可访问方法附录和基础课。旧的首页 #lab1 至 #lab9 链接仍然有效。阅读论文原文需要联网。

首页源码在 src/overview.html、src/overview.css 和 src/overview.js。方法课内容在 src/lessons.js，运算在 src/model.js。改动后用 Node.js 在仓库根目录运行以下命令，不需要安装第三方包。

```sh
node build.mjs
node check.mjs
```

index.html 和 methods.html 均为自动生成的单文件页面。发布时与相应源码一起保存。GitHub Pages 的发布源为 main 分支根目录。
