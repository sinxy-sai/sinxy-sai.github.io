# 源码札记 · 视觉设计记录

工业编辑设计提供稳定的版面，生成式图形负责表现变化。以下每条记录对应一处设计，均不超过 100 字。

## 全站

| 位置 | 设计想法 |
| --- | --- |
| 浅色 | 用暖白纸面、炭黑字和细灰线排版。橙色链接在浅底上加深，图中的发光层保留高亮。 |
| 深色 | 首次访问采用石墨底和暖白字，信号橙集中在日轮、艇身、阅读入口和选中状态。回访沿用已保存的主题。 |
| 字体 | 中文用粗字重建立编辑标题，日期、计数、图签和代码使用等宽字，保持数字列稳定。 |
| 栅格 | 导航、栏目和页脚共用外边线。索引页留宽给图和数据，正文缩窄，避免阅读跨越太长。 |
| 表面 | 大留白和单线分隔组织目录，切角、对位线与密刻度集中在画面和操作区。 |
| 内页背景 | 文章叠片、归档地形和搜索波形各有轮廓。标签页单独使用随主题变化的线框曲面。 |
| 背景运动 | 滚动时纹线与采样点错速，扫描线只在背景可见时移动。阅读页只保留页首侧边的微弱图形。 |
| 触摸反馈 | 触到链接与控制件时出现短促的对位印记。轻点栏目留白可扰动背景，手指开始滑动就取消反馈。 |
| 点阵反馈 | 光晕仅扩散到指针附近的点，点会膨胀并向外偏移。轻点发出一圈短波，竖滑不触发。 |
| 滚动显影 | 文章图解在进入视口时已可辨认，滚动只改变细部刻度和线条。标题、摘要和操作保持可见。 |
| 标志 | 三片橙色翼面构成向右上方飞行的轮廓，与等宽作者名并排。 |
| 浏览器图标 | 深色方底上保留三片橙色翼面，与页头共用同一轮廓。 |
| 分享预览 | 没有封面时保留标题和摘要，不引用已删除的图片。有封面的文章仍可显示自己的封面。 |
| 桌面导航 | 保留文章、标签、搜索与主题快捷入口。按 `/` 搜索，最右侧按钮打开完整站点目录。 |
| 手机菜单 | 全屏橙色目录逐行展开，悬停或聚焦栏目时编号和旋转线稿联动。Esc 收起，并把焦点还给菜单。 |
| 切页 | 斜边沿着页面扫过，返回时方向相反。导航和共享文章标题独立交接，减少动态设置下直接换页。 |
| 主题切换 | 从主题按钮向外展开新配色，太阳和月亮各自旋转交接。已选主题保留，减少动态时直接切换。 |
| 键盘焦点 | 用可见的虚线框提示焦点。文章图的描线和标签图的高亮也响应键盘操作。 |
| 页脚 | 大号作者名、虚线航迹和箭头组成整行回顶链接。版权、RSS 和社交入口单独排在下方。 |

## 首页

| 位置 | 设计想法 |
| --- | --- |
| 开屏 | 构建时用飞行起点的相机和城市模型生成一张透明 WebP，内嵌在首页。静态画面和实时时间轴共用太阳位置、桥拱与楼群轮廓。前 240 毫秒固定机位，让实时光照和飞鸟逐渐接上。 |
| 阅读入口 | 橙色切角按钮直接抵达本页的最新文章。作者的 GitHub 链接紧随其后，页头另有完整文章索引。 |
| SX–01 | 用体素生成逐段收窄的艇身，补上尾翼、悬舱、支架、四组螺旋桨和灯带。凹陷处根据相邻体素遮挡程度调暗。 |
| 光照 | 艇身由斜照的暖光和天空反光塑形。金属边缘随着机位变化泛光，铆钉、接缝和喷涂保留工业质感。 |
| 东河远景 | 薄云随地平线倾斜，远楼融入落日的暖雾。高层玻璃映出冷色天空，水面把金色倒影拉成断续的光带。飞过两座桥塔时，光照逐渐过渡到街景。 |
| 桥塔 | 石缝在桥墩转角保持同一高度，拱顶按弧线逐块砌合。主缆的金属切面接住夕光，灯晕随桥身遮挡，桥塔在车道上投下边缘渐柔的长影。 |
| 下城 | 从[布鲁克林大桥](https://www.nyc.gov/html/dot/html/infrastructure/brooklyn-bridge.shtml)的双拱进入曼哈顿。天际线中有[世贸一号楼](https://www.som.com/projects/one-world-trade-center/)的三角玻璃幕墙、伍尔沃斯大厦的绿顶和[市政大楼](https://home4.nyc.gov/site/dcas/business/dcasmanagedbuildings/david-n-dinkins-manhattan-municipal-building.page)的柱廊与金色塔顶。 |
| 桥景左侧 | 画面左缘露出[百老汇 26 号标准石油大厦](https://s-media.nyc.gov/agencies/lpc/lp/1930.pdf#page=16)的柱廊、阶梯形石灰岩塔顶和金属火盆。[8 Spruce 公寓](https://www.permasteelisagroup.com/historic-project/eight-spruce-street/)的金属褶面与[美国运通大厦](https://wirednewyork.com/skyscrapers/3-world-financial-center/)的锥顶错开。把哈德逊河畔的 [Brookfield Place](https://www.bfplny.com/faq/) 移到前景，让冬季花园的玻璃拱顶露在两楼之间。 |
| 左转看河岸 | 暂停在开场，向右拖动画面。从冬季花园往左依次能看见[杰斐逊市场图书馆](https://villagepreservation.org/2012/02/01/the-jefferson-market-library-a-striking-landmark-shines-again/)的红砖钟塔、[安索尼亚酒店](https://s-media.nyc.gov/agencies/lpc/lp/0285.pdf)的双圆顶、[IAC 大厦](https://www.permasteelisagroup.com/historic-project/iac-building/)的弧面玻璃和 [VIA 57 West](https://big.dk/projects/via-57-west-2350) 围绕内院升起的斜屋面。 |
| 沿岸远端 | [惠特尼美术馆](https://whitney.org/about/our-building)的露台与室外楼梯逐级退让。[古根海姆博物馆](https://www.guggenheim.org/about-us/architecture/frank-lloyd-wright-and-the-guggenheim)的白色螺旋和[斯塔雷特–利哈伊大楼](https://s-media.nyc.gov/agencies/lpc/lp/1295.pdf)的连续横窗延伸到宽屏画幅边缘。 |
| 左岸后排 | [范德比尔特一号](https://www.kpf.com/project/one-vanderbilt)的玻璃塔冠、[公园街 15 号](https://www.nyc.gov/assets/lpc/downloads/pdf/presentation-materials/20170502/15-park-row.PDF#page=6)的铜穹顶和[联合爱迪生大厦](https://s-media.nyc.gov/agencies/lpc/lp/2313.pdf)的钟面错开。更远处通过[西 53 街 53 号](https://www.jeannouvel.com/en/projects/53w53/)的斜撑、[联合国总部](https://www.un.org/sites/un2.un.org/files/unheadquarters_2022.pdf#page=6)的玻璃长面和[公园大道 432 号](https://www.vinoly.com/works/432-park-avenue/)的混凝土方格区分轮廓。
| 桥景右侧 | 把[摩根大通总部](https://www.jpmorganchase.com/newsroom/stories/jpmc-celebrates-new-global-hq-at-270-park-ave)的斜撑、[梅西百货](https://www.architectmagazine.com/project-gallery/macys-herald-square/)的临街雨棚和[广场酒店](https://s-media.nyc.gov/agencies/lpc/lp/0265.pdf)的铜顶排进同一镜头。梅西百货上方露出[赫尔姆斯利大厦](https://s-media.nyc.gov/agencies/lpc/lp/1297.pdf)的铜顶和金色穹顶。[哈德逊城市广场 30 号](https://www.kpf.com/project/10-30-hudson-yards)用蓝色玻璃幕墙和斜顶勾出轮廓，[Edge 观景台](https://www.kpf.com/project/edge)从楼角挑出。画面最右端是[伦纳德街 56 号](https://www.herzogdemeuron.com/projects/305-56-leonard-street/)的错层悬挑阳台。 |
| 下城塔顶 | 在蓝灰色玻璃幕墙之间，露出[松树街 70 号](https://www.nyc.gov/assets/lpc/downloads/pdf/presentation-materials/20220809/70-Pine-Street.pdf)的多层退台和华尔街 40 号的绿色锥顶。经过世贸中心后能看见[大都会人寿钟楼](https://www.skyscraper.org/tallest-towers/metropolitan-life-insurance-tower/)和[华尔街一号](https://onewallstreet.com/building/)的石灰岩窗柱。 |
| 东河岸线 | 参考[东河滨水步道](https://edc.nyc/project/east-river-waterfront-esplanade)分层组织滨水交通。公交车和出租车沿上层街道通行，高架下方留出步道、商亭和自行车道。树池、长椅、石拱与挑檐下的灯光沿河延伸。 |
| 亲水空间 | 桥左参考[15 号码头](https://www.shoparc.com/projects/east-river-waterfront/)，在两间玻璃厅上方设置草坪、躺椅和露天茶座。桥右的亲水台阶连着市集和栈桥。以南街海港博物馆的 [Wavertree 号](https://southstreetseaportmuseum.org/wavertree/)为原型制作三桅帆船，收帆停靠在航道外。渡轮经过时，尾波打散水中的倒影。 |
| 街谷 | 为单次飞行压缩街区间距和楼高。第五大道转角参照[第五大道 510 号银行旧址](https://www.som.com/projects/510-fifth-avenue-renovation-and-adaptive-reuse/)，透过玻璃可以看见发光天花、金库门和扶梯。高架列车沿横街驶过。掠过出租车、消防梯和地铁入口后，沿[熨斗大厦](https://www.nyc.gov/assets/lpc/downloads/pdf/presentation-materials/20240521/175-Fifth-Avenue.pdf#page=77)的弧形转角转向[中央车站](https://grandcentralterminal.com/what-to-see/)的钟面与三扇拱窗。 |
| 熨斗广场 | 约 11 秒，飞鸟掠过横穿 23 街的车流，沿[熨斗广场](https://flatironnomad.nyc/uploaded/files/PDFs/Flatiron_PR_RFP_w_Attachments.pdf#page=2)转弯。斜向路缘围出一片步行区，街钟、花箱、遮阳伞和露天座椅在镜头前依次错开。 |
| 23 街路口 | 斑马线把行人岛、M23 公交站和沿街商店连起来。转过街角，先看到公交车和候车亭，再看到条纹雨棚下面的橱窗。 |
| 广场东侧 | 赫斯特大厦的窗格沿斜切玻璃接到钢梁，纽约人寿大厦的石柱和尖拱在夕光下投出深浅相间的阴影。黑金塔的扇形饰面随转弯逐片反光。飞向车站时，能看到 Dior 的黄铜窗框和橱窗里的褶帘。 |
| 旗舰店门面 | Tiffany 的店名嵌在阿特拉斯钟上方的石材横带。下层的蓝色雨棚、吊灯和礼盒与顶层的波纹玻璃分开着色。 |
| 街角橱窗 | 约 12.5 秒，从路口斜望 [Tiffany 第五大道旗舰店](https://press.tiffany.com/our-story/tiffany-flagship/)的阿特拉斯时钟和波纹玻璃顶层。沿街向后看，能看到 [Walker Tower](https://azahner.com/projects/walker-tower/) 的金属尖顶和[雪莉荷兰酒店](https://www.nyc.gov/assets/lpc/downloads/pdf/presentation-materials/20230131/768-Fifth-Avenue.pdf#page=27)的铜塔尖。 |
| 中城楼群 | [花旗中心](https://s-media.nyc.gov/agencies/lpc/lp/2582.pdf)的斜顶、[通用电气大楼](https://s-media.nyc.gov/agencies/lpc/lp/1412.pdf#page=26)的镂空塔冠和[华尔道夫酒店](https://s-media.nyc.gov/agencies/lpc/lp/1812.pdf#page=10)的双塔错落排开。派拉蒙钟楼左侧露出[纽约客酒店](https://www.nyc.gov/assets/planning/download/pdf/about/cpc/250185.pdf#page=71)的退台和[屋顶红字](https://www.wyndhamhotels.com/content/dam/assets/common-authored/pdf/Wyndham_NewYorker_MeetingsCollection.pdf#page=1)，远处可见洛克菲勒广场 30 号的退台和[皇冠大厦](https://s-media.nyc.gov/agencies/lpc/lp/2678.pdf#page=6)的八角顶。 |
| 建筑标识 | 楼群按航线调整位置和比例。用塔冠、窗柱和屋顶轮廓区分地标，去掉没有实景依据的高层楼名牌。店名保留在入口和雨棚，车站题字、出租车导向和[派拉蒙剧院](https://www.paramountbuilding.com/history)门楣各自依附于建筑。 |
| 站前广场 | 公园大道高架桥让开中间的车道。双头灯、金属拱肋、亮着灯的门廊和两排候客的出租车，沿着桥上下错开。 |
| 路面 | 沥青上的双黄线、轮迹和斑驳反光共享同一层表面。街灯与建筑投影随街区生成，车和行人的贴地阴影跟着它们移动。 |
| 临街楼面 | 近处的窗柱、檐线和窗式空调投出有厚度的轮廓。玻璃反光随观察角度变化，窗框、砖缝和室内卷帘按屏幕上的实际大小逐步淡入远景贴图。 |
| 街区光影 | 车灯的光晕跟随车身，橱窗映出斜阳和对街的楼群。飞进时代广场，屏幕的红蓝光落在两侧墙面、车身和沥青路上。离开广场后，落日仍在原来的方向，云带随镜头转向。 |
| 时代广场 | 18.1 秒越过车站，顺着弧形灯牌和滚动字幕俯冲，掠过[TKTS 红阶梯](https://www.timessquarenyc.org/entertainment/tkts-times-square)，从[时代广场一号楼的落球](https://onetimessquare.com/faqs)旁抬升。回望广场时能看见[一号楼背面的观景台和玻璃电梯](https://onetimessquare.com/press-release/one-times-square-launches-times-travel)。[纽约时报大厦](https://www.rpbw.com/project/the-new-york-times-building)的陶瓷遮阳杆、[尼克博克酒店](https://s-media.nyc.gov/agencies/lpc/lp/1556.pdf#page=9)的红砖铜顶和[美国银行大厦](https://cookfox.com/projects/one-bryant-park/)的折面玻璃围合公园远景。街面屏幕内容由程序绘制。 |
| 玻璃店 | 约 22 秒，两侧灯牌之间露出[Apple 第五大道店](https://www.apple.com/newsroom/2019/09/apple-fifth-avenue-the-cube-is-back/)的玻璃立方体。为衔接公园，店面移到压缩后的广场出口。贴近玻璃时可以看见悬挂标志、螺旋楼梯和两侧的圆形天窗。 |
| 公园天际线 | 第 24.2 秒进入中央公园。飞出时代广场前，视距逐渐延伸到场景中的 1,450 米，让北端街区遮住部分落日。沿湖住宅参考了[中央公园北路 111 号](https://www.cityrealty.com/nyc/harlem/111-central-park-north/review/34881)的玻璃立面和阳台，西北方向能看到[河滨教堂](https://www.trcnyc.org/history/)的钟塔。为了适应压缩后的航线，楼高和间距经过调整。 |
| 中央公园 | 从[皮埃尔酒店](https://www.ramsa.com/pdf/OHNY%20Open%20Weekend%202020%2C%20RAMSA%20CPS%20Walking%20Tour.pdf#page=5)的铜屋顶掠向草坪和湖岸。转向西侧时抬头看[埃尔多拉多公寓](https://s-media.nyc.gov/agencies/lpc/lp/1521.pdf)的尖顶和[圣雷莫公寓](https://s-media.nyc.gov/agencies/lpc/lp/1519.pdf)的双塔，随后贴近池面看[盖普斯托桥](https://www.centralparknyc.org/locations/gapstow-bridge)。水中的倒影来自镜像机位，随转弯和水波移动。 |
| 林木 | 从草坪上空俯瞰，树梢分成大小不一的叶簇。沿湖低飞时，叶纹随树枝摆动，树冠下层和相邻树木的背光面落在阴影里。桥边的藤蔓、岸石和草丛在水面留下倒影。 |
| 湖面与塔顶 | 盖普斯托桥的拱石沿水线逐渐变暗，水波打散楼群的倒影。镜头拉高时，克莱斯勒大厦的扇形钢板逐层反射天空，转入鸟眼特写时光照平滑过渡到瞳孔里的倒影。 |
| 回望中城 | 飞过石桥后仰望[帝国大厦](https://www.esbnyc.com/about/architecture-design)的退台和[克莱斯勒大厦](https://old.skyscraper.org/EXHIBITIONS/TEN_TOPS/chrysler.php)的七层金属拱冠。为把几个街区连成一次飞行，地标方位和间距经过调整。 |
| 鸟的视角 | 转弯前先偏转视线，随后侧倾压低高度。滑翔与拍翼交替，翼尖偶尔进入视野，同行的鸟在越过屋顶时分开。 |
| 镜头 | 全片循环 59 秒。开场 32.4 秒是飞鸟的第一人称长镜头。随后镜头从瞳孔向外退，两座塔楼缩成角膜上的倒影。 |
| 飞鸟特写 | 头颈和胸腹共用连续的曲面，深色颊纹沿着羽毛过渡到浅色喉部和胸腹横斑。拍翼时肩部先抬起，腕部和外侧飞羽稍后跟上，尾羽随之开合。 |
| 转场 | 鸟眼特写遮住画面时，景深处切换为贴近飞鸟的巨大艇身。镜头跟住飞鸟侧脸，约 37 秒时飞鸟加速出画，镜头继续退到飞艇全景。随后切入动力舱和艇首，最后沿尾流回环。 |
| 结构透视 | 城市切成冷色坐标网，模型按组拆开，线框、扫描线和随部件移动的引线标出结构。 |
| 放映控制 | 时间轴按九段真实时长分配刻度。可暂停、拖动定位、点选段落或跳到下一段，窄屏仅保留段落序号。左下角随航线更新地名。暂停后点选第三、四段可直接看全景。 |
| 自由观察 | 城市段拖动可以转头看街景。「查看飞艇」进入自由观察，拖动或用方向键转动飞艇，Home 复位。返回后保留原来的播放位置。 |
| 放大画面 | 用原生对话框承载同一画布和时间轴，Esc 退出并将焦点归还原按钮。 |
| 画质 | 播放、暂停、拖动时间轴和放大时均按设备像素比绘制，最低为 1.5 倍。倒影与主画布分辨率一致。WebGL 把树影、草坪和步道合成一张地表图，避免重叠面在移动时交替盖住彼此。 |
| 公园性能 | 远处保留树冠主体，靠近时逐渐展开外围叶簇。倒影按入镜湖面裁剪，为水波预留采样边距。浏览器支持 GPU 查询时，播放过程中限制排队的帧数，暂停和跳转不等待队列。 |
| 绘制 | 按街区跳过视野外的几何面。城市、飞鸟和飞艇共用 WebGL 上下文，切换模型时同时绑定各自的顶点和索引。WebGL 不可用时，二维画布沿用同一套模型和镜头，简化羽色、窗面光照和水面倒影。封面离开视口、浏览器标签页隐藏或全屏目录打开时暂停绘制。 |
| 文章栏头 | 标题旁标出实际篇数，可在图文与列表视图间切换，本次会话记住选择。 |
| 图文编排 | 图解左右交错，配合分层标题、日期、摘要和标签。窄屏改为先图后文，紧凑视图保留栏目、日期和标题。 |
| Vue 封面 | 从 `count` 和 `label` 画出两条不同终点的轨迹。橙色流线绕过 `effect`，标出已建立的依赖。 |
| Go 封面 | 两排等轴单元分别表示共享数组与新数组，橙色单元标出写入的 99 和 77。 |
| 通用封面 | 未配置专图时用抽象剖面，不冒充文章的实验数据。未来添加文章不会出现空白卡。 |
| 封面交互 | 移动指针时图解随之倾斜，信号路径、标题和箭头一起响应悬停或键盘聚焦。 |

## 目录与内页

| 位置 | 设计想法 |
| --- | --- |
| 栏目标题 | 文章索引和标签索引在宽屏固定左栏，右侧滚动浏览条目。归档、搜索与关于页沿用编号和游标。 |
| 面包屑 | 用斜线交代层级，当前项用橙色，实际访问路径不变。 |
| 文章列表 | 大幅技术图解与文章标题共用入口。系列名、日期与摘要分层排列，窄屏按阅读顺序排为单列。 |
| 分页 | 上下页是直角控制格，页码用等宽字居中。不可用的方向保留位置但不伪装成链接。 |
| 标签图 | 每个标签对应一条扭转曲面。指针或键盘切换时，截面逐点移向新位置，橙色线条标出转动方向。 |
| 全部标签 | 按行列出编号、线纹、名称与实际篇数。展开预览最近五篇相关文章，保留该标签的完整索引链接和地址锚点。 |
| 手机标签页 | 曲面缩至标题右侧，标签列表独占下方宽度。点按展开文章，标签仍可直接分享。 |
| 单个标签 | 以等宽符号和实际篇数标出当前筛选条件，继续沿用文章索引的行式结构。 |
| 归档刻度 | 一年分为十二个真实月份。只有有文章的月份使用橙色并可跳转，落点高亮对应分组。 |
| 搜索 | 把 Pagefind 放在有图签的检索台里。关键词命中用橙色，快捷词来自真实标签并写入 URL。 |
| 关于 | 右侧方法图概括「复现、定位、核验」。原文仍是主栏，窄屏方法图改在正文后。 |
| 404 | 用断开的层面表达路径缺失。回首页或搜索时，邻近图层轻移回应操作。 |

## 阅读页

| 位置 | 设计想法 |
| --- | --- |
| 标题与工具 | 用全角竖线将系列名和本篇标题分层排版，检索及读屏保留完整标题。返回入口、编辑链接和实验入口独立排列。 |
| 阅读信息 | 用计量栏排列字数、预计阅读、发布与最后编辑。首尾的短色线标示计量区边界，窄屏改为两列。 |
| 编辑历史 | 用版本轨道标记首次发布和真实的文件提交。文件初次入库不算编辑，提交号可查看差异。 |
| 桌面目录 | 目录停在阅读栏旁，当前小节用橙色短游标标记，锚点链接保留原生跳转。 |
| 手机目录 | 用原生折叠框保留章节数，展开后内容轻入场，文档仍按正常阅读方向排布。 |
| 阅读进度 | 用屏幕顶部细橙线显示实际滚动进度，不新增悬浮控件挡正文。 |
| 正文背景 | 两侧栏外保留缓慢流动的线迹和采样点。依赖文用连线，切片文用单元格，中央保持清净。 |
| 快捷回顶 | 页脚、侧目录和方形游标共用向上平滑滚动。仍保留原生锚点，减少动态时直接到达。 |
| 标题锚点 | 二级标题带等宽序号。目录可平滑滚动到小节，落点短暂出现橙色标线，地址保留小节锚点。 |
| 代码与复制 | 代码框上沿标明语言，右端放置复制按钮和中文操作反馈。窄屏允许在代码框内横向滚动。 |
| 引用与表格 | 左侧细橙线标引用，与正文区分。表格保留细边线及窄屏横向滚动。 |
| 图片查看 | 放大后使用暗色检视层及细描边。保留键盘退出、焦点归还、滚轮与触摸操作。 |
| Vue 交互实验 | 读 `count` 建立依赖，写入新值沿线发出通知，改 `label` 或重复写值时不会重跑。 |
| Go 交互实验 | 分别从同一个原数组试两种容量，高亮被写单元并显示原数组与返回切片。 |
| 页末和相邻文章 | 标签和分享归在正文结束线后，上一篇与下一篇箭头按方向轻移。 |
| 减少动态效果 | 短片默认停在东河桥塔的首帧，关闭惯性和自动旋转。仍可逐段查看或主动播放，实验和文章功能照常使用。 |
| 无脚本 | 构建时生成东河桥景、标签线稿与文章图解。目录和标签可原生展开，隐藏需要脚本的播放与切换控件。 |
