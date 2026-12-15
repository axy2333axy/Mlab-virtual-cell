# Mlab 虚拟细胞方法课

[打开进阶课程](https://axy2333axy.github.io/Mlab-virtual-cell/)　·　[回顾基础知识](https://axy2333axy.github.io/Mlab-virtual-cell/review.html)

适合做过细胞培养、能读基本实验数据，想学习计算模型的同学。前七节的所有互动读数都为教学合成，文献发现与演示运算分开标明。没有上传实验数据的功能。答题状态仅保存在浏览器中。

## 建议路线

1. 第 1–3 课检验模型是否学会处理效应，演示供体权重和稀有细胞分布。
2. 第 4 课在浏览器中重新拟合岭回归，比较留孔、留供体、插值和外推。可下载 180 行教学数据与测试预测。CSV 中 scenario_id 的 1 至 4 对应页面上从左到右的四种拆分。
3. 第 5–7 课依次讨论组合交互、带正负方向的网络和代谢通量的可行范围。教学计算不等同于运行同名研究软件。
4. 第 8 课阅读原始研究并匹配任务。第 9 课按目标、数据、拆分方式生成 Markdown 方案草稿。

## 本地使用与维护

直接打开 index.html 即可学习进阶内容。让 review.html 和 index.html 保存在同一文件夹即可往返基础课。阅读论文原文需要联网。

课程内容在 src/lessons.js，运算在 src/model.js。改动后用 Node.js 在仓库根目录运行以下命令，不需要安装第三方包。

```sh
node build.mjs
node check.mjs
```

index.html 是生成的单文件页面。发布时与相应源码一起保存。GitHub Pages 的发布源为 main 分支根目录。
