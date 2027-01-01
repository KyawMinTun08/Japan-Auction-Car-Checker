/* JACC Phase 1+2 UI — additive layer.
   - Language toggle (Myanmar / English / Chinese): ALL login-card text plus
     main headings/labels via exact-text mapping. Car data is never translated.
   - Bottom-nav active state, grade badges, compare 2-3 cars from loaded data.
   No backend calls. Existing functions/IDs are not modified. */
(function () {
  'use strict';

  var I18N = {
    my: { home:'Home', cars:'Cars', search:'Search', member:'Member', more:'More',
      dashboard:'Dashboard', explorer:'Explorer', pricing:'Pricing', chassis:'Chassis',
      trends:'Trends', locations:'Locations', compare:'နှိုင်းယှဉ်ရန်', selected:'စီး ရွေးထားတယ်',
      need:'နှိုင်းယှဉ်ဖို့ ကား 2 စီး ရွေးပါ', max:'အများဆုံး 3 စီးပဲ ရွေးလို့ရတယ်',
      close:'ပိတ်ရန်', compareTitle:'ကားနှိုင်းယှဉ်ရန်', grade:'Grade' },
    en: { home:'Home', cars:'Cars', search:'Search', member:'Member', more:'More',
      dashboard:'Dashboard', explorer:'Explorer', pricing:'Pricing', chassis:'Chassis',
      trends:'Trends', locations:'Locations', compare:'Compare', selected:'cars selected',
      need:'Select 2 cars to compare', max:'Select up to 3 cars',
      close:'Close', compareTitle:'Compare cars', grade:'Grade' },
    zh: { home:'首页', cars:'车辆', search:'搜索', member:'会员', more:'更多',
      dashboard:'仪表盘', explorer:'车辆浏览', pricing:'价格', chassis:'车架号',
      trends:'趋势', locations:'地点', compare:'对比', selected:'辆已选',
      need:'请选择2辆车进行对比', max:'最多选择3辆车',
      close:'关闭', compareTitle:'车辆对比', grade:'等级' }
  };
  /* Exact-text label map for existing nav/tab headings (short labels only). */
  var LABELS = {
    'Dashboard':'dashboard', 'Explorer':'explorer', 'Pricing':'pricing',
    'Chassis Lookup':'chassis', 'Chassis':'chassis', 'Trends':'trends',
    'Member Account':'member', 'Locations':'locations', 'Home':'home',
    'Cars':'cars', 'Search':'search', 'Member':'member', 'More':'more'
  };
  /* Exact-text translations: [original page text, English, Chinese].
     Myanmar mode always restores the original page text exactly.
     Only whole text nodes / placeholders matching these strings are
     translated, so car names, chassis, prices and user data never change. */
  var TEXTS = [
    /* ---- Login visual + card (all visible text) ---- */
    ['Japan Auction Intelligence','Japan Auction Intelligence','日本拍卖情报'],
    ['Know the car','Know the car','先了解这辆车'],
    ['before you','before you','再决定'],
    ['bid.','bid.','竞拍。'],
    ['JACC brings chassis identity, auction pricing and JDM reference data into one focused workspace for serious car buyers.','JACC brings chassis identity, auction pricing and JDM reference data into one focused workspace for serious car buyers.','JACC 将车架号、拍卖价格和 JDM 参考数据整合在一个工作台中，专为认真的购车者而设。'],
    ['01 Chassis lookup','01 Chassis lookup','01 车架号查询'],
    ['Chassis lookup','Chassis lookup','车架号查询'],
    ['02 Grade reference','02 Grade reference','02 等级参考'],
    ['Grade reference','Grade reference','等级参考'],
    ['03 Auction insights','03 Auction insights','03 拍卖洞察'],
    ['Auction insights','Auction insights','拍卖洞察'],
    ['Trusted workspace · MaeSot · Klang9 · Border-44','Trusted workspace · MaeSot · Klang9 · Border-44','可信工作台 · MaeSot · Klang9 · Border-44'],
    ['Members Only','Members Only','仅限会员'],
    ['Japan Auction','Japan Auction','日本拍卖'],
    ['Car Checker','Car Checker','车辆查询'],
    ['MaeSot · Klang9 · Border-44','MaeSot · Klang9 · Border-44','MaeSot · Klang9 · Border-44'],
    ['Access Password','Access Password','访问密码'],
    ['Password ထည့်ပါ','Enter your password','请输入密码'],
    ['Show password','Show password','显示密码'],
    ['Show / hide password','Show / hide password','显示 / 隐藏密码'],
    ['Save Login on this device','Save Login on this device','在此设备上保存登录'],
    ['App / Website ပြန်ဖွင့်လျှင် password ပြန်မရိုက်ရအောင် မှတ်ထားမည်','Remember me so you do not need to re-enter your password when reopening the app / website','记住登录，重新打开 App / 网站时无需再次输入密码'],
    ['Password ကို plain text အဖြစ် မသိမ်းပါ။ ဒီ device ထဲမှာ encrypted အဖြစ်သာ သိမ်းမည်။','Your password is never stored as plain text. It is stored encrypted on this device only.','密码不会以明文保存，仅以加密形式保存在此设备上。'],
    ['ဒီ device မှာ Save Login မှတ်ထားပါသည်','Save Login is remembered on this device','此设备已保存登录'],
    ['Login အောင်မြင်ပြီးနောက် encrypted Save Login မှတ်မည်','Encrypted Save Login will be stored after a successful login','登录成功后将以加密形式保存登录'],
    ['Save Login မဖွင့်ထားပါ','Save Login is off','保存登录未开启'],
    ['ဒီ app/browser မှာ secure Save Login မရနိုင်ပါ — ဒီ session ကိုပဲ အသုံးပြုမည်','Secure Save Login is not available in this app/browser — this session only will be used','此 App/浏览器不支持安全保存登录 — 仅使用本次会话'],
    ['Sign In →','Sign In →','登录 →'],
    ['⏳ Checking...','⏳ Checking...','⏳ 正在验证...'],
    ['Password မမှတ်မိပါက Telegram bot မှ','Forgot your password? Use the Telegram bot','忘记密码？请使用 Telegram 机器人'],
    ['command သုံးပါ','command','命令'],
    ['သို့မဟုတ်','or','或'],
    ['Telegram မလိုအပ်ပါ — Google Account တစ်ခုတည်းနဲ့ Web Premium Member ဖြစ်နိုင်ပါတယ်','No Telegram needed — become a Web Premium Member with just a Google Account','无需 Telegram — 仅用 Google 账号即可成为 Web Premium 会员'],
    ['Become a Member','Become a Member','成为会员'],
    ['JACC Bot','JACC Bot','JACC 机器人'],
    ['/start နှိပ်၍ Membership ဝယ်ပါ','Tap /start to buy a Membership','点击 /start 购买会员'],
    ['ဆက်လုပ်ရန် →','Continue →','继续 →'],
    ['⚠️ Admin ဆက်သွယ်ပါ: @JapanAuctionCar_Bot','⚠️ Contact admin: @JapanAuctionCar_Bot','⚠️ 请联系管理员：@JapanAuctionCar_Bot'],
    ['⏰ Membership ကုန်ဆုံးပြီ — /renew လုပ်ပါ','⏰ Membership expired — please /renew','⏰ 会员已过期 — 请 /renew 续费'],
    ['⚠️ Login service action မကိုက်ညီပါ — Admin ကို ဆက်သွယ်ပါ','⚠️ Login service mismatch — contact admin','⚠️ 登录服务不匹配 — 请联系管理员'],
    ['⚠️ Server error — ခဏနေရင် ပြန်ကြိုးစားပါ','⚠️ Server error — please try again shortly','⚠️ 服务器错误 — 请稍后再试'],
    ['📴 Internet မရှိသေးပါ — Online ပြန်ဖြစ်မှ Login လုပ်ပါ','📴 No internet yet — log in when you are back online','📴 暂无网络 — 联网后再登录'],
    /* ---- Google pending / payment ---- */
    ['Web Premium Signup','Web Premium Signup','Web Premium 注册'],
    ['Payment လိုအပ်ပါသေးတယ်','Payment is still required','仍需付款'],
    ['Package ရွေးပြီး Kpay/Wave/CB Pay နဲ့ ငွေလွှဲပါ — Admin approve လုပ်ပြီးရင် ဒီ page ကို ပြန်ဖွင့်ရုံနဲ့ access ရပါလိမ့်မယ် (Telegram မလိုပါ)','Choose a package and pay with KPay/Wave/CB Pay — after admin approval, just reopen this page to get access (no Telegram needed)','选择套餐并用 KPay/Wave/CB Pay 付款 — 管理员批准后，重新打开此页面即可获得访问权限（无需 Telegram）'],
    ['Package period','Package period','套餐期限'],
    ['1 month','1 month','1 个月'],['2 months','2 months','2 个月'],['3 months','3 months','3 个月'],
    ['Payment account','Payment account','付款账户'],
    ['Phone / account number','Phone / account number','电话 / 账号'],
    ['Copy','Copy','复制'],
    ['QR ကို ပြသရန် payment method ရွေးပါ','Select a payment method to show the QR','选择付款方式以显示二维码'],
    ['⬇ Save QR','⬇ Save QR','⬇ 保存二维码'],
    ['Upload payment slip','Upload payment slip','上传付款凭证'],
    ['JPG၊ PNG သို့မဟုတ် WEBP · အများဆုံး 8 MB · ကြည်လင်သော slip တစ်ပုံသာ ရွေးပါ','JPG, PNG or WEBP · max 8 MB · choose one clear slip image','JPG、PNG 或 WEBP · 最大 8 MB · 请选择一张清晰的凭证图片'],
    ['Payment slip image','Payment slip image','付款凭证图片'],
    ['📤 Submit payment slip','📤 Submit payment slip','📤 提交付款凭证'],
    ['🚪 Logout','🚪 Logout','🚪 退出登录'],
    ['JACC App ချိတ်ဆက်နေသည်','Connecting to JACC App','正在连接 JACC App'],
    ['Server response စောင့်နေသည်','Waiting for server response','等待服务器响应'],
    /* ---- Sidebar / header / tabs ---- */
    ['Live Data','Live Data','实时数据'],['Main','Main','主要'],['Tools','Tools','工具'],
    ['Dashboard','Dashboard','仪表盘'],['Explorer','Explorer','车辆浏览'],['Pricing','Pricing','价格'],
    ['Chassis Lookup','Chassis Lookup','车架号查询'],['Trends','Trends','趋势'],
    ['Member Account','Member Account','会员账户'],['Locations','Locations','地点'],
    ['Export CSV','Export CSV','导出 CSV'],['Refresh','Refresh','刷新'],['🔄 Refresh','🔄 Refresh','🔄 刷新'],
    ['JACC version အသစ် ရပါပြီ','A new JACC version is available','JACC 新版本已可用'],
    ['Update Now','Update Now','立即更新'],
    ['JACC · Live Auction Data','JACC · Live Auction Data','JACC · 实时拍卖数据'],
    ['Live','Live','实时'],['⬇ Install','⬇ Install','⬇ 安装'],['↗ Share','↗ Share','↗ 分享'],['↓ CSV','↓ CSV','↓ CSV'],
    ['⊞ Dashboard','⊞ Dashboard','⊞ 仪表盘'],['🚘 Explorer','🚘 Explorer','🚘 车辆浏览'],
    ['📈 Pricing','📈 Pricing','📈 价格'],['🔍 Chassis','🔍 Chassis','🔍 车架号'],['📊 Trends','📊 Trends','📊 趋势'],
    /* ---- Dashboard ---- */
    ['Total Cars','Total Cars','车辆总数'],['Avg Price (THB)','Avg Price (THB)','平均价格 (THB)'],
    ['Top Model','Top Model','热门车型'],['Auction sites','Auction sites','拍卖场'],
    ['Loading...','Loading...','加载中...'],
    ['JACC Intelligence Console','JACC Intelligence Console','JACC 智能控制台'],
    ['Japanese auction data,','Japanese auction data,','日本拍卖数据，'],
    ['made clear.','made clear.','一目了然。'],
    ['Chassis number ထည့်ပြီး model၊ price နဲ့ JDM information ကို တစ်နေရာတည်းမှာ စစ်ပါ။','Enter a chassis number to check model, price and JDM information in one place.','输入车架号，在一处查看车型、价格和 JDM 信息。'],
    ['✓ JDM grade lookup','✓ JDM grade lookup','✓ JDM 等级查询'],['✓ Member data','✓ Member data','✓ 会员数据'],
    ['Find a vehicle by chassis','Find a vehicle by chassis','按车架号找车'],
    ['Search chassis','Search chassis','搜索车架号'],
    ['Try a chassis like','Try a chassis like','试试这样的车架号'],
    ['JACC AI Search','JACC AI Search','JACC AI 搜索'],
    ['Verified car knowledge · Burmese friendly','Verified car knowledge · Burmese friendly','可靠车辆知识 · 支持缅甸语'],
    ['Premium · 10/day','Premium · 10/day','Premium · 每天10次'],
    ['ကားအကြောင်း မေးပါ','Ask about a car','询问车辆'],
    ['ဥပမာ — Crown 2012 ဈေးနှုန်း၊ Grade နဲ့ chassis အချက်အလက်မေးပါ','Example — ask Crown 2012 price, grade and chassis details','例如 — 询问 Crown 2012 价格、等级和车架号信息'],
    ['AI နဲ့မေးမည် →','Ask AI →','问 AI →'],
    ['Crown 2012 ဈေး','Crown 2012 price','Crown 2012 价格'],
    ['Car model · year · price · location · chassis · Grade reference ကို မေးနိုင်ပါတယ်။','Ask about car model · year · price · location · chassis · grade reference.','可询问车型 · 年份 · 价格 · 地点 · 车架号 · 等级参考。'],
    ['Find → Request → Completed','Find → Request → Completed','查找 → 申请 → 完成'],
    ['ကားရှာပြီး Request တင်ရန်','Find a car and submit a Request','找车并提交申请'],
    ['Website မှာ ကားအချက်အလက်ကို စစ်ပြီး Telegram Bot ထဲကနေ request တင်ပါ။ Status history ကို ဒီ Website မှာ ပြန်ကြည့်နိုင်ပါတယ်။','Check car details on the website, then submit a request in the Telegram Bot. View status history back on this website.','在网站查看车辆信息，然后在 Telegram 机器人提交申请。可在此网站查看状态记录。'],
    ['Find','Find','查找'],['Request','Request','申请'],['Broker','Broker','经纪人'],['Auction','Auction','拍卖'],['Completed','Completed','完成'],
    ['Telegram မှ Request တင်ရန် ↗','Submit Request via Telegram ↗','通过 Telegram 提交申请 ↗'],
    ['Request/Deposit/Cancel စည်းကမ်းချက်များကို Bot ထဲမှာ ဖတ်ပြီးမှ အတည်ပြုပါ။','Read the Request/Deposit/Cancel rules in the Bot before confirming.','确认前请在机器人中阅读申请/押金/取消规则。'],
    ['Customer Journey · Secure session','Customer Journey · Secure session','客户流程 · 安全会话'],
    ['My Request Status','My Request Status','我的申请状态'],
    ['Request ID တစ်ခုချင်းစီရဲ့ လက်ရှိအဆင့်၊ broker assignment နှင့် နောက်တစ်ဆင့်ကို ဒီနေရာမှာ ကြည့်နိုင်ပါတယ်။','See each Request ID current stage, broker assignment and next step here.','在此查看每个申请 ID 的当前阶段、经纪人分配和下一步。'],
    ['↻ Refresh','↻ Refresh','↻ 刷新'],
    ['Request history ကို စစ်နေပါတယ်…','Checking request history…','正在查询申请记录…'],
    ['Personal workspace','Personal workspace','个人工作区'],['Saved Searches','Saved Searches','收藏的搜索'],
    ['နေ့စဉ်ပြန်ရှာရမည့် filter များကို ဒီ device ထဲမှာ လွယ်လွယ်ကူကူ သိမ်းထားပါ။','Save filters you search daily, easily on this device.','将每天搜索的筛选条件轻松保存在此设备上。'],
    ['Explorer မှာ Model၊ Gate၊ Year သို့မဟုတ် Price filter ရွေးပြီး','In Explorer, choose Model, Gate, Year or Price filters and tap','在车辆浏览中选择车型、地点、年份或价格筛选，然后点击'],
    ['☆ Save search','☆ Save search','☆ 保存搜索'],
    ['ကိုနှိပ်ပါ။','to save.','保存。'],
    ['ဒီ saved searches များကို JACC account တစ်ခုချင်းစီအလိုက် ဒီ device ၏ browser ထဲမှာသာ သိမ်းထားပါသည်။','These saved searches are stored only in this device browser, per JACC account.','这些收藏搜索仅按 JACC 账号保存在此设备浏览器中。'],
    ['Recent Auction Cars','Recent Auction Cars','最新拍卖车辆'],['View all  →','View all  →','查看全部  →'],['View all&nbsp; →','View all  →','查看全部  →'],
    ['Chassis Spotlight','Chassis Spotlight','车架号精选'],['JACC insight','JACC insight','JACC 洞察'],
    ['Latest reference','Latest reference','最新参考'],
    ['ကားအချက်အလက်ကို စုစည်းနေပါတယ်။','Gathering car information.','正在汇总车辆信息。'],
    ['🏭 Browse by Brand','🏭 Browse by Brand','🏭 按品牌浏览'],
    ['Brand ရွေးပြီး ကားများကြည့်','Choose a brand to view cars','选择品牌查看车辆'],
    ['to explore more brands','to explore more brands','查看更多品牌'],
    ['🚗 Browse by Body Type','🚗 Browse by Body Type','🚗 按车身类型浏览'],
    ['ကားအမျိုးအစား ရွေးပြီးကြည့်','Choose a body type to view','选择车身类型查看'],
    ['to explore more body types','to explore more body types','查看更多车身类型'],
    ['📅 Entries by Date','📅 Entries by Date','📅 按日期记录'],['🏆 Top Models','🏆 Top Models','🏆 热门车型'],
    ['📋 Recent Entries','📋 Recent Entries','📋 最新记录'],
    ['Date','Date','日期'],['Chassis','Chassis','车架号'],['Model','Model','车型'],['Color','Color','颜色'],
    ['Year','Year','年份'],['Price','Price','价格'],['Location','Location','地点'],['Added By','Added By','添加者'],
    /* ---- Member ---- */
    ['JACC Premium Member','JACC Premium Member','JACC Premium 会员'],['Member','Member','会员'],
    ['Active Member','Active Member','有效会员'],['Premium · Channel + Web','Premium · Channel + Web','Premium · 频道 + 网站'],
    ['Package','Package','套餐'],['Status','Status','状态'],['Expires','Expires','到期'],['Active','Active','有效'],
    ['Member Information','Member Information','会员信息'],
    ['လက်ရှိ account အချက်အလက်ကို စစ်ဆေးရန်','Check current account information','查看当前账号信息'],
    ['Private','Private','私密'],['Username','Username','用户名'],['Member ID','Member ID','会员 ID'],
    ['Membership package','Membership package','会员套餐'],['Access status','Access status','访问状态'],
    ['Expire date','Expire date','到期日期'],['Days remaining','Days remaining','剩余天数'],
    ['My Activity','My Activity','我的活动'],
    ['ဒီ account ၏ browser workspace summary','Browser workspace summary for this account','此账号的浏览器工作区摘要'],
    ['ကား records loaded','car records loaded','已加载车辆记录'],['Saved searches','Saved searches','收藏的搜索'],
    ['Premium access','Premium access','Premium 访问'],
    ['Quick Access','Quick Access','快捷入口'],
    ['အသုံးများသော account action များ','Frequently used account actions','常用账号操作'],
    ['JACC data နှင့် market summary ပြန်ကြည့်ရန်','View JACC data and market summary','查看 JACC 数据和市场摘要'],
    ['Saved searches / Cars','Saved searches / Cars','收藏搜索 / 车辆'],
    ['ကားများနှင့် ကိုယ်ပိုင် search workspace','Cars and your personal search workspace','车辆和您的个人搜索工作区'],
    ['Password help','Password help','密码帮助'],
    ['Web password အတွက် JACC Bot ကိုဖွင့်ရန်','Open JACC Bot for web password','打开 JACC 机器人获取网站密码'],
    ['Join Telegram Channel','Join Telegram Channel','加入 Telegram 频道'],
    ['Telegram app မလိုဘဲ Channel invite link ရယူရန်','Get a Channel invite link without the Telegram app','无需 Telegram App 即可获取频道邀请链接'],
    ['Payment & Renewal','Payment & Renewal','付款与续费'],
    ['Membership သက်တမ်းတိုးရန်','Renew your membership','续费会员'],
    ['Secure flow','Secure flow','安全流程'],['Payment method','Payment method','付款方式'],
    ['Payment slip workflow','Payment slip workflow','付款凭证流程'],
    ['Package၊ amount နှင့် payment method ကို ရွေးပြီး slip ကို Website မှ တိုက်ရိုက်တင်နိုင်ပါသည်။ Admin စစ်ဆေးပြီးမှ membership အတည်ပြုပါမည်။','Choose package, amount and payment method, then upload the slip directly on the website. Membership is confirmed after admin review.','选择套餐、金额和付款方式，然后直接在网站上传凭证。管理员审核后确认会员资格。'],
    ['Renew / Upgrade via JACC Bot','Renew / Upgrade via JACC Bot','通过 JACC 机器人续费 / 升级'],
    ['Alternative payment QR flow','Alternative payment QR flow','备用付款二维码流程'],
    ['Security note:','Security note:','安全提示：'],
    ['Password၊ session token နှင့် payment account information ကို public page တွင် မပြပါ။','Password, session token and payment account information are not shown on public pages.','密码、会话令牌和付款账号信息不会显示在公开页面上。'],
    ['Save Login','Save Login','保存登录'],
    ['ဒီ device အတွက် login setting ကို စစ်နေသည်','Checking login setting for this device','正在检查此设备的登录设置'],
    ['ဒီ device မှာ Login ကို encrypted အဖြစ် မှတ်ထားပါသည်','Login is stored encrypted on this device','登录已加密保存在此设备上'],
    ['ဒီ device မှာ Save Login ဖွင့်ထားပါသည်','Save Login is on for this device','此设备已开启保存登录'],
    ['Save Login မမှတ်ထားပါ','Save Login is not remembered','未保存登录'],
    ['Forget saved login','Forget saved login','删除已保存登录'],
    ['🚪 Logout from JACC','🚪 Logout from JACC','🚪 退出 JACC'],
    ['📍 JACC Locations','📍 JACC Locations','📍 JACC 地点'],
    ['Admin မှ ထည့်ထားသော branch / office များ','Branches / offices added by admin','管理员添加的分店 / 办公室'],
    /* ---- Explorer / pricing / chassis / trends ---- */
    ['🔧 Filters · ကားရှာဖွေရန်','🔧 Filters · Search cars','🔧 筛选 · 搜索车辆'],
    ['▲ Hide','▲ Hide','▲ 隐藏'],
    ['Model · ကားအမျိုး','Model · Car type','车型 · 车辆类型'],
    ['Gate · တည်နေရာ','Gate · Location','地点 · 位置'],
    ['Year · ထုတ်နှစ်','Year · Model year','年份 · 出厂年'],
    ['Color · အရောင်','Color','颜色'],
    ['All Models','All Models','全部车型'],['All Locations','All Locations','全部地点'],
    ['All Years','All Years','全部年份'],['All Colors','All Colors','全部颜色'],
    ['Price Range · ဈေးနှုန်း (฿)','Price Range (฿)','价格范围 (฿)'],
    ['From','From','从'],['Newest First','Newest First','最新优先'],
    ['Price ↑','Price ↑','价格 ↑'],['Price ↓','Price ↓','价格 ↓'],['Year ↓','Year ↓','年份 ↓'],
    ['🔍 ရှာ','🔍 Search','🔍 搜索'],['✕ Clear','✕ Clear','✕ 清除'],
    ['Average Price','Average Price','平均价格'],['All priced cars','All priced cars','全部有价车辆'],
    ['Lowest','Lowest','最低'],['Highest','Highest','最高'],['With Price','With Price','有价格'],
    ['Have price data','Have price data','有价格数据'],
    ['Avg Price by Model','Avg Price by Model','按车型平均价格'],
    ['Price Distribution','Price Distribution','价格分布'],
    ['Price Summary by Model','Price Summary by Model','按车型价格汇总'],
    ['Count','Count','数量'],['Avg Price','Avg Price','平均价格'],['Min','Min','最低'],['Max','Max','最高'],
    ['🔍 Chassis Lookup','🔍 Chassis Lookup','🔍 车架号查询'],
    ['Chassis number ထည့်ပြီး ကားအချက်အလက်ရှာရန်','Enter a chassis number to find car details','输入车架号查找车辆信息'],
    ['Search →','Search →','搜索 →'],['မြန်မာလိုရှင်းပြ ↗','Explain in Burmese ↗','用缅甸语解释 ↗'],
    ['🤖 AI Car Search','🤖 AI Car Search','🤖 AI 车辆搜索'],
    ['Gemini · ကားအကြောင်းအရာအတွက်သာ','Gemini · Car topics only','Gemini · 仅限车辆话题'],
    ['10/day','10/day','每天10次'],
    ['ကား model၊ year၊ ဈေးနှုန်း၊ location စတာတွေကို မြန်မာလို သို့မဟုတ် English လို ရေးပြီး JACC member data ထဲမှာရှာပါ။','Search JACC member data by car model, year, price, location in Burmese or English.','用缅甸语或英语按车型、年份、价格、地点搜索 JACC 会员数据。'],
    ['AI နဲ့ရှာမည် →','Search with AI →','用 AI 搜索 →'],
    ['Planning tool · User-entered rates','Planning tool · User-entered rates','规划工具 · 用户输入汇率'],
    ['THB / MMK Cost Estimate','THB / MMK Cost Estimate','THB / MMK 费用估算'],
    ['Car price · THB','Car price · THB','车价 · THB'],
    ['Shipping option · THB','Shipping option · THB','运输选项 · THB'],
    ['ရွေးချယ်ပါ','Select','请选择'],
    ['Service fees · THB','Service fees · THB','服务费 · THB'],
    ['ယနေ့ငွေဈေး · 100,000 MMK = THB','Today rate · 100,000 MMK = THB','今日汇率 · 100,000 MMK = THB'],
    ['Total THB','Total THB','总计 THB'],['တွက်ချက်မည် →','Calculate →','计算 →'],
    ['All Records','All Records','全部记录'],
    ['Market intelligence','Market intelligence','市场情报'],
    ['📈 Price History','📈 Price History','📈 价格历史'],
    ['Model တစ်ခုချင်းစီ၏ auction price trend','Auction price trend by model','按车型的拍卖价格趋势'],
    ['Trend view','Trend view','趋势视图'],['Brand','Brand','品牌'],
    ['-- Brand ရွေးပါ --','-- Select Brand --','-- 选择品牌 --'],
    ['Brand ကိုရွေးပါ','Select a brand','选择品牌'],
    ['📅 Month','📅 Month','📅 月份'],['📆 Year','📆 Year','📆 年份'],
    ['Average auction price over time','Average auction price over time','平均拍卖价格趋势'],
    ['Brand နဲ့ Model ရွေးပြီး ရှာပါ','Select Brand and Model to search','选择品牌和车型搜索'],
    ['📍 Location Activity','📍 Location Activity','📍 地点活动'],
    ['🏆 Monthly Best Seller','🏆 Monthly Best Seller','🏆 月度畅销'],
    ['လ ရွေးပြီး ranking ကြည့်','Select a month to view ranking','选择月份查看排名'],
    ['Year · နှစ်','Year','年份'],['Select Month · လ ရွေးပါ','Select Month','选择月份'],
    ['📅 Weekly Breakdown','📅 Weekly Breakdown','📅 每周明细'],
    ['ဘယ်အပတ်မှာ ဘယ်ကား ထည့်လဲ','Which cars were added in which week','每周添加了哪些车'],
    ['Month','Month','月份'],['Week','Week','周'],['All','All','全部']
  ];
  var TEXT_MAP = {};
  TEXTS.forEach(function (row) { TEXT_MAP[row[0]] = row; });
  /* Dynamic login errors containing numbers. */
  var PATTERNS = [
    [/^❌ (\d+) ကြိမ် မှားပြီ — (\d+) မိနစ် Lock$/, '❌ $1 wrong attempts — locked for $2 minutes', '❌ 已错误 $1 次 — 锁定 $2 分钟'],
    [/^❌ Password မှားတယ် \((\d+) ကြိမ် ကျန်\)$/, '❌ Wrong password ($1 attempts left)', '❌ 密码错误（还剩 $1 次）'],
    [/^⏳ (\d+) မိနစ်ကြာမှ ပြန်ကြိုးစားပါ$/, '⏳ Try again in $1 minutes', '⏳ 请在 $1 分钟后重试']
  ];
  function translateString(orig) {
    if (lang === 'my') return orig;
    var row = TEXT_MAP[orig];
    if (row) return lang === 'zh' ? row[2] : row[1];
    for (var i = 0; i < PATTERNS.length; i++) {
      if (PATTERNS[i][0].test(orig)) return orig.replace(PATTERNS[i][0], lang === 'zh' ? PATTERNS[i][2] : PATTERNS[i][1]);
    }
    return null;
  }
  function isKnownString(s) {
    if (TEXT_MAP[s]) return true;
    return PATTERNS.some(function (p) { return p[0].test(s); });
  }
  var applying = false;
  function translatePage() {
    if (!document.body || applying) return;
    applying = true;
    try {
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode: function (node) {
          var p = node.parentNode;
          if (!p) return NodeFilter.FILTER_REJECT;
          var tag = p.nodeName;
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') return NodeFilter.FILTER_REJECT;
          if (p.closest && p.closest('.jacc-lang')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function (node) {
        var raw = node.nodeValue || '';
        var trimmed = raw.trim();
        if (!trimmed) return;
        if (node.__jaccOrig === undefined) {
          if (!isKnownString(trimmed)) return;
          node.__jaccOrig = trimmed;
        } else if (trimmed !== node.__jaccOrig && isKnownString(trimmed)) {
          /* Existing page JS set a new known string (e.g. login status). */
          node.__jaccOrig = trimmed;
        }
        var out = translateString(node.__jaccOrig);
        if (out !== null && out !== trimmed) {
          node.nodeValue = raw.replace(trimmed, out);
        } else if (lang === 'my' && trimmed !== node.__jaccOrig) {
          node.nodeValue = raw.replace(trimmed, node.__jaccOrig);
        }
      });
      document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(function (el) {
        ['placeholder','title','aria-label'].forEach(function (attr) {
          var val = el.getAttribute(attr);
          if (!val) return;
          var key = '__jacc_' + attr;
          if (el[key] === undefined) {
            if (!isKnownString(val.trim())) return;
            el[key] = val.trim();
          }
          var out = translateString(el[key]);
          if (out !== null) el.setAttribute(attr, out);
          else if (lang === 'my') el.setAttribute(attr, el[key]);
        });
      });
    } finally { applying = false; }
  }
  var lang = 'my';
  try { lang = localStorage.getItem('jacc_lang') || 'my'; } catch (e) {}
  if (!I18N[lang]) lang = 'my';
  function t(k) { return (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k; }

  function applyLang() {
    document.documentElement.lang = lang === 'zh' ? 'zh' : (lang === 'en' ? 'en' : 'my');
    document.querySelectorAll('[data-jacc-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-jacc-i18n'));
    });
    document.querySelectorAll('.jacc-lang button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-lang') === lang);
    });
    translatePage();
    updateTray();
  }
  function setLang(l) {
    if (!I18N[l]) return;
    lang = l;
    try { localStorage.setItem('jacc_lang', l); } catch (e) {}
    applyLang();
  }
  function langSwitcher(extraClass) {
    var wrap = document.createElement('div');
    wrap.className = 'jacc-lang' + (extraClass ? ' ' + extraClass : '');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Language');
    [['my','မြန်မာ'],['en','EN'],['zh','中文']].forEach(function (pair) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = pair[1];
      b.setAttribute('data-lang', pair[0]);
      b.addEventListener('click', function () { setLang(pair[0]); });
      wrap.appendChild(b);
    });
    return wrap;
  }
  function tagLabels() {
    document.querySelectorAll('.nav-item,.tab,.mobile-nav-item span:last-child').forEach(function (el) {
      if (el.getAttribute('data-jacc-i18n')) return;
      var text = (el.textContent || '').replace(/[^\p{L}\p{N} ]/gu, '').trim();
      /* Nav items contain icon + label; match on the label portion. */
      Object.keys(LABELS).forEach(function (label) {
        if (text === label || text.endsWith(' ' + label) || text.endsWith(label)) {
          /* Only tag leaf label spans to avoid wiping icons/badges. */
          if (el.children.length === 0) el.setAttribute('data-jacc-i18n', LABELS[label]);
        }
      });
    });
  }

  /* ---- Compare (Phase 2, existing loaded data only) ---- */
  var selected = new Map(); /* chassis -> car snapshot */
  function carsData() {
    try { return Array.isArray(allCars) ? allCars : []; } catch (e) { return []; }
  }
  function findCar(chassis) {
    return carsData().find(function (c) {
      return String(c.chassis || '').toUpperCase() === String(chassis || '').toUpperCase();
    }) || null;
  }
  function gradeClass(g) {
    var s = String(g || '').trim().toUpperCase();
    if (!s) return 'none';
    if (/^(R|RA|RB|RC)/.test(s)) return 'bad';
    var n = parseFloat(s);
    if (!isNaN(n)) return n >= 4 ? 'good' : (n >= 3.5 ? 'warn' : 'bad');
    if (/^(S|A|B)$/.test(s)) return 'good';
    return 'none';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  var tray, modal;
  function buildTrayModal() {
    tray = document.createElement('div');
    tray.className = 'jacc-tray';
    tray.innerHTML = '<span class="jacc-tray-text"></span>' +
      '<button type="button" data-jacc-i18n="compare">Compare</button>';
    tray.querySelector('button').addEventListener('click', showCompare);
    document.body.appendChild(tray);

    modal = document.createElement('div');
    modal.className = 'jacc-modal';
    modal.innerHTML = '<div class="jacc-sheet" role="dialog" aria-modal="true">' +
      '<h2 data-jacc-i18n="compareTitle">Compare cars</h2><div class="jacc-compare-body"></div>' +
      '<button type="button" class="jacc-close" data-jacc-i18n="close">Close</button></div>';
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.classList.remove('on'); });
    modal.querySelector('.jacc-close').addEventListener('click', function () { modal.classList.remove('on'); });
    document.body.appendChild(modal);
  }
  function updateTray() {
    if (!tray) return;
    tray.classList.toggle('on', selected.size > 0);
    var el = tray.querySelector('.jacc-tray-text');
    if (el) el.textContent = selected.size + ' ' + t('selected');
  }
  function showCompare() {
    if (selected.size < 2) {
      if (typeof showToast === 'function') showToast(t('need'), 'warn');
      return;
    }
    var list = Array.from(selected.values());
    var rows = [
      ['Model', function (c) { return c.model; }],
      ['Chassis', function (c) { return c.chassis; }],
      ['Year', function (c) { return c.year > 0 ? c.year : '-'; }],
      [t('grade'), function (c) { return c.auctionGrade || '-'; }],
      ['Price', function (c) { return c.price > 0 ? '฿' + Number(c.price).toLocaleString() : '-'; }],
      ['Color', function (c) { return c.color || '-'; }],
      ['Location', function (c) { return c.location || '-'; }],
      ['Date', function (c) { return c.date || '-'; }]
    ];
    var html = '<table><tr><th></th>' + list.map(function (c) {
      return '<th>' + esc(c.model) + '</th>';
    }).join('') + '</tr>' + rows.map(function (r) {
      return '<tr><td><strong>' + esc(r[0]) + '</strong></td>' +
        list.map(function (c) { return '<td>' + esc(r[1](c)) + '</td>'; }).join('') + '</tr>';
    }).join('') + '</table>';
    modal.querySelector('.jacc-compare-body').innerHTML = html;
    modal.classList.add('on');
  }

  /* Enhance rendered car cards: grade badge + compare checkbox.
     Chassis is read from the existing View button's goLookup('...') handler,
     so no existing markup/function needs to change. */
  function enhanceCards(root) {
    (root || document).querySelectorAll('.car-card:not([data-jacc-enhanced])').forEach(function (card) {
      var btn = card.querySelector('[onclick*="goLookup"]');
      if (!btn) return;
      var m = String(btn.getAttribute('onclick') || '').match(/goLookup\('([^']*)'\)/);
      if (!m) return;
      var chassis = m[1];
      card.setAttribute('data-jacc-enhanced', '1');
      var car = findCar(chassis);
      var body = card.querySelector('.car-body') || card;
      if (car && car.auctionGrade) {
        var badge = document.createElement('span');
        badge.className = 'jacc-grade ' + gradeClass(car.auctionGrade);
        badge.textContent = t('grade') + ' ' + car.auctionGrade;
        var model = body.querySelector('.car-model');
        if (model && model.parentNode) model.parentNode.insertBefore(badge, model.nextSibling);
        else body.appendChild(badge);
      }
      var label = document.createElement('label');
      label.className = 'jacc-compare-check';
      var input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = selected.has(chassis);
      input.setAttribute('aria-label', 'Compare ' + chassis);
      input.addEventListener('change', function () {
        if (input.checked) {
          if (selected.size >= 3) {
            input.checked = false;
            if (typeof showToast === 'function') showToast(t('max'), 'warn');
            return;
          }
          selected.set(chassis, car || { chassis: chassis, model: chassis });
        } else {
          selected.delete(chassis);
        }
        updateTray();
      });
      label.appendChild(input);
      label.appendChild(document.createTextNode(t('compare')));
      body.appendChild(label);
    });
  }

  function init() {
    var actions = document.querySelector('.header-actions');
    if (actions && !actions.querySelector('.jacc-lang')) {
      actions.insertBefore(langSwitcher(''), actions.firstChild);
    }
    var loginCard = document.querySelector('.login-card');
    if (loginCard && !loginCard.querySelector('.jacc-lang')) {
      loginCard.appendChild(langSwitcher('jacc-lang-login'));
    }
    buildTrayModal();
    tagLabels();
    applyLang();
    enhanceCards(document);
    if (window.MutationObserver && document.body) {
      var pending = false;
      new MutationObserver(function () {
        if (applying || pending) return;
        pending = true;
        setTimeout(function () { pending = false; translatePage(); }, 60);
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    var grid = document.getElementById('carGrid');
    if (grid && window.MutationObserver) {
      new MutationObserver(function () { enhanceCards(grid); })
        .observe(grid, { childList: true });
    }
    /* Deferred heavy sections: charts render only when their tab is opened
       by existing switchTab flow; nothing extra is fetched here. */
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
