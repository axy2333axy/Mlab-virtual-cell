# Mlab 虚拟细胞研究指南

[进入课程](https://axy2333axy.github.io/Mlab-virtual-cell/)　[动手模拟](https://axy2333axy.github.io/Mlab-virtual-cell/#uses/lab)　[直接看三组对照](https://axy2333axy.github.io/Mlab-virtual-cell/#simulate/effect/results)

首页可切换「研究案例」和「动手模拟」。把鼠标移到任一问题上，或直接点击粒子，就能切换示意。粒子只用于展示问题，实验结果以模拟页的数据为准。选中粒子区域后，方向键可旋转粒子，空格可暂停，回车可切换。组会演示支持左右键和触屏滑动翻页，按 Esc 返回首页。

## 在细胞上操作

- [加入干扰素 β](https://axy2333axy.github.io/Mlab-virtual-cell/#simulate/effect) 后，左侧显示干预前，中央显示模型预测。点击右侧「揭晓实测」后，三幅图按同一位置对齐。悬停预览，点按锁定。也可以用左右键、下拉框或基因名单。蓝色上三角代表上调，棕色下三角代表下调，实测图中的圆圈标出漏判，叉号标出反向。
- [直接看 IL1B 的三组读数](https://axy2333axy.github.io/Mlab-virtual-cell/#simulate/effect/results) 会立即显示 CD14⁺ 单核细胞的公开实测结果，模型参考 3 类细胞。用其他条件练习时，可先预测再揭晓，也可点「直接看三组对比」。
- [关闭基因](https://axy2333axy.github.io/Mlab-virtual-cell/#simulate/why) 时，先选择基因和实验，点开关，再揭晓实测。模型只给发育方向，百分比来自论文中各组的细胞占比。揭晓前可用图下的开关切换正常组和预测，揭晓后可逐行对照三个细胞群。
- [单药筛选](https://axy2333axy.github.io/Mlab-virtual-cell/#simulate/screen) 和[两种物质搭配](https://axy2333axy.github.io/Mlab-virtual-cell/#simulate/compare) 使用相同的生长读数刻度。负值表示低于起点，生长读数不能解释为存活率。

可以暂停动效，系统开启减少动态效果时默认静止显示。点阵图用于解释方向、排名和数值。图形位置、细胞形态及动画时间都没有对应的实测含义。

### 读懂基因变化

图中的大数字是干预前、模型预测与实验测得的平均对数读数。后两列的小箭头标出相对起点的变化。若模型预测的下降超过起始值，页面标注「超出范围」并保留原始预测差值。

筛选标准可调。默认按实测变化的绝对值是否达到 1.00，将 50 个基因分成上调、下调和小变化。实测达到门槛且预测未达到时标记为漏判。预测和实测变化异号时标记为反向，包括很小的变化。这两种标记可和前面的分类重叠。门槛只用于展示，不代表统计显著性或蛋白功能。改变门槛不会重新训练模型。导出的 CSV 包含当前门槛、原始变化量和分类。

## 四个研究问题

选择研究对象，查看输入，再打开预测与实测。页面用本地 JavaScript，数据直接嵌入网页。留出的实测值在揭晓前与图表和动画隔离，浏览器源代码里仍有这些数值，适合教学，不能当作事先注册的盲测。切换实验条件会重新隐藏答案。课堂例子中的人 KGN 和营养物 A、D 都是假设，未上传组内数据。

| 科研用途 | 自己试一遍 | 网页实际完成的工作 |
| --- | --- | --- |
| 筛选新干预物 | [Google 的五个候选](https://axy2333axy.github.io/Mlab-virtual-cell/#simulate/cellgemma)　[在另一套数据上训练](https://axy2333axy.github.io/Mlab-virtual-cell/#simulate/screen) | 复盘 CellGemma 的真实筛选与送检记录，另用 NCI-60 训练课堂小模型。 |
| 发现未知效应 | [预测 50 个基因的变化](https://axy2333axy.github.io/Mlab-virtual-cell/#simulate/effect) | 按未处理时的相似程度，从别的免疫细胞推测一种细胞受干扰素 β 刺激后的反应。 |
| 寻找新机制 | [切换 noto 和 lhx1a](https://axy2333axy.github.io/Mlab-virtual-cell/#simulate/why) | 重看 CellOracle 的发育方向预测，核对三组突变或失去功能后的细胞占比。 |
| 预演新实验 | [比较九种浓度搭配](https://axy2333axy.github.io/Mlab-virtual-cell/#simulate/compare) | 查阅 comboFM 原研究的整对留出预测，现场计算实测名次、差距和单用参照。 |

单药筛选和基因反应练习都可以先预测、再揭晓。揭晓后，切换「预测前 3」与「实测前 3」或对应的前 5 名，查看哪些候选被模型漏掉。两种排序的坐标范围相同。

两项现场运算只拟合教学模型。网页没有调用 CellGemma、scGen、CellOracle 或 comboFM 的权重。实验材料来自已发表论文和公开技术报告。选例包含成功和失败的情况。网页提供的验证分数只描述这份教学数据和切分方式。

## 数据、归属与复算

- **Google DeepMind** 的 [CellGemma 技术报告表 A.21](https://storage.googleapis.com/deepmind-media/gemma/cellgemma-report.pdf#page=85) 和 [原始研究介绍](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/)。手工核对综合前十中送检的第 1、2、3、7、8 名，保留化合物、对应靶点、预测 RNA 对数变化，按图 5 与附图 A.12–15 概括细胞表面蛋白实验。未检测的项目不作为阴性。数据在 src/lab-ui.js 的 labGemData 中。
- **Julkunen 等** 的 [comboFM 研究](https://www.nature.com/articles/s41467-020-19950-z) 和 [NCI-ALMANAC 公开整理数据](https://zenodo.org/records/4135059)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 署名、提取部分数值并再计算。原始压缩包 comboFM_data.zip 中用到 NCI-ALMANAC_subset_555300.csv 和 source_data_figures/Fig2_FigS1/comboFM-5_new_drug_combinations.csv，可分别另存为 mono.csv、comboPred.csv。脚本检查两份 CSV 的 CRC32。单药按英文名交替分成 25 个已知和 25 个待预测项，浓度及重复记录处理见脚本。用其余 59 个细胞系的已知项均值和总体标准差标准化，带截距的岭回归惩罚系数固定为 10。参照为每个候选在其他细胞系的均值。比较平均绝对误差和前三名重合数。合用练习取 5 对药物在 60 种细胞系的 3×3 矩阵。两种书写顺序核实同折、相同实测后平均预测值。NCI 生长读数的[解释见原始方法](https://dctd.cancer.gov/drug-discovery-development/assays/high-throughput-screening-services/nci60/submitting-compounds/screening-methodology.pdf)。这些药物和浓度仅用于学习公开数据。
- **Kang 等** 的[原始研究](https://pmc.ncbi.nlm.nih.gov/articles/PMC5784859/)及 [GSE96583](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE96583) 第二批数据。参照 [scGen](https://www.nature.com/articles/s41592-019-0494-8) 的跨类型留出问题。取有完整配对且每个条件每位供者至少 15 个单细胞的 6 类细胞。按 8 位供者等权汇总。使用 150 个由控制组挑选的基因计算欧氏距离，以倒数加权汇总其他 1、3、5 类细胞的反应。50 个待预测基因是教学选取的免疫相关面板。只保留汇总值，不记录供者身份和单细胞明细。
- **Kamimoto 等** [CellOracle 原文及附表](https://pmc.ncbi.nlm.nih.gov/articles/PMC9946838/)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 提取附表 4 的部分占比，图示重新绘制。将 Supplementary Table 4（41586_2022_5688_MOESM6_ESM.xlsx）另存为 co6.xlsx。表格中第 2 张表的 E、F 列分别是对照和处理后的比例。网页用未舍入的数计算相对变化，和正文的近似百分数可能有末位舍入差别。模型预测方向按原文图 3–5 概括。

用 Python 3、NumPy、pandas、SciPy 1.15 或以上版本可以重新生成 src/atlas.js。把上面提及的原始文件放在仓库外同一目录内。脚本只读取本地文件，不执行外部代码。GEO 文件按下表重命名。

| GEO 记录 | 附件文件名 | 本地文件名 |
| --- | --- | --- |
| GSE96583 | GSE96583_batch2.genes.tsv.gz | kg_genes.tsv.gz |
| GSE96583 | GSE96583_batch2.total.tsne.df.tsv.gz | kg_meta.tsv.gz |
| GSM2560248 | GSM2560248_2.1.mtx.gz | k82.1.mtx.gz |
| GSM2560248 | GSM2560248_barcodes.tsv.gz | k8barcodes.tsv.gz |
| GSM2560249 | GSM2560249_2.2.mtx.gz | k92.2.mtx.gz |
| GSM2560249 | GSM2560249_barcodes.tsv.gz | k9barcodes.tsv.gz |

```sh
python tools/prepare_atlas.py /path/to/public-data
```

## 拓展练习

### 胰岛素通路

在第三、四种用途下方可进一步[模拟胰岛素信号](https://axy2333axy.github.io/Mlab-virtual-cell/#simulate/add)。可以比较有无胰岛素、一次和两次输入、保留或去除 IRS-1，播放一小时的变化并下载模拟 CSV。图中的亮点表示 GLUT4 的大致分布。示意位置没有做空间模拟。这些结果不能直接推断葡萄糖摄取量或 KGN、肌管的实验反应。

采用 [Sedaghat、Sherman 和 Quon 的模型](https://doi.org/10.1152/ajpendo.00571.2001) 与[作者公开的无反馈方程](https://artielbm.github.io/Models/Insulin/)。src/insulin.js 将受体相关浓度换算为 pM，按 0.001 分钟步长积分。默认 100 nM、15 分钟对应原文图 7D。分两次输入及 IRS-1 初始量设为零是本站的推演，未在此独立验证。交互与界面在 src/bench.js、src/bench.html、src/bench.css。

主课保留四种用途、技术进展、组会讲解与模拟。旧讲义、分步课程和资源页不再出现在主课导航中。已收藏的历史链接仍可用。

## 本地使用与维护

离线学习只需打开 index.html。需要下载讲义时，把 four-uses.pdf 放在同一目录。旧版路线图中的配图依赖 art 文件夹。查看文献原文需要联网。

技术与文献页的源码在 src/overview.html、src/overview.css 和 src/overview.js。方法课内容在 src/lessons.js，运算在 src/model.js。改动后用 Node.js 在仓库根目录运行以下命令，不需要安装第三方包。

```sh
node build.mjs
node check.mjs
```

主课 index.html 和兼容旧书签的 roadmap.html 共用 src/roadmap.html、src/course.js、src/roadmap.css。首页版式与粒子交互在 src/studio.css 和 src/studio.js。模拟面板的交互在 src/viewer.js，绘制在 src/specimen.js，样式在 src/glass.css。三组联动视图的读数、分类和交互在 src/comparison.js，绘制和样式分别在 src/comparison-plot.js、src/comparison.css。图表和动画共用 src/lab-ui.js 各阶段返回的数据。四种用途和组会讲解共用 src/uses-data.js、src/uses.js 和 src/uses.css。只有 roadmap.html 载入旧课的 src/archive.html、src/roadmap.js 和 src/roadmap-data.js。guide.html、methods.html、review.html 和旧讲义保留原址，供已收藏的链接访问。

更新讲义时，从首页或组会模式打印 four-uses.pdf（六页），选择 A4 纵向，开启背景图形并关闭页眉页脚。GitHub Pages 的发布源为 main 分支根目录。
