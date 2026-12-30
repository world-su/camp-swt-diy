/* 旧 hash 链接兼容：index.html#sponsors 等跳到对应真页面 */
(function(){var m={find:'find.html',sponsors:'sponsors.html',match:'match.html',apps:'match.html',favs:'match.html',tools:'tools.html',guide:'guide.html',cost:'guide.html',pitfalls:'guide.html',faq:'guide.html',admin:'account.html'};
var h=location.hash.slice(1),cur=location.pathname.split('/').pop()||'index.html';
if(m[h]&&m[h]!==cur)location.replace(m[h]+'#'+h);})();

/* 后端双地址：主域名国内可达，workers.dev 备用；网络失败才切换，HTTP 响应不重试 */
const API_BASES = ['https://api-camp.world-vpn.ccwu.cc', 'https://camp-swt-api.sulink-su.workers.dev'];
let preferredApiBase = API_BASES[0];
const $=id=>document.getElementById(id);
let FAVS=new Map();
let token=localStorage.getItem('camp_token')||'', me=null;
try{me=JSON.parse(localStorage.getItem('camp_user')||'null')}catch(e){}

let SPONSORS=[{"diy": "diy", "fee": "官网询价", "kind": "both", "name": "A Cultural Exchange Service, Inc. (ACES)", "note": "官网SWT页明示Self-Placed Employment，可自找雇主和住房、经审核后只付sponsorship fee，未公布金额。", "url": "https://dealwithaces.com/participants/summer-work-travel/"}, {"diy": "unknown", "fee": "Camp项目$595（含$50申请费抵扣）；SWT官网询价", "kind": "both", "name": "Alliance Abroad Group Inc.", "note": "官网American Camp Crew页只写Camp Placement与$595 fee，未明示接受自带营地/雇主。", "url": "https://allianceabroad.com/programs/american-camp-crew/"}, {"diy": "diy", "fee": "官网询价（按国家定价；澳洲2027首次申请者AUD 99+300+450）", "kind": "both", "name": "American Institute For Foreign Study (AIFS / Camp America / Campower)", "note": "2027条款明示Direct Placements：注册前已secured placement并提交营地合同者可走direct placement。", "url": "https://www.campamerica.com/"}, {"diy": "unknown", "fee": "官网询价", "kind": "both", "name": "American Work Experience (AWE)", "note": "官网SWT页只介绍项目与资格，未明示self-placement；第三方评论称有Self-Arranged Job但非官网证据，不采信。", "url": "https://aweusa.com/swt/"}, {"diy": "diy", "fee": "官网询价（2022官方费用表营地侧Pre-Placed费用$575、returnee $175，非当前申请者总价）", "kind": "both", "name": "Camp Counselors USA / CCUSA (含 Work Experience USA)", "note": "CCUSA官方费用文件列Pre-Placed Counselor，要求提交已签署的营地雇佣合同或Pre-placement Job Offer。", "url": "http://www.ccusa.com"}, {"diy": "full", "fee": "$360（application and issuance fee，含sponsor fee与保险，由工资扣除或host site承担）", "kind": "both", "name": "CampGroup, LLC", "note": "官网只服务已被其自有overnight/day camp聘用的人并处理DS-2019，非面向任意外部营地的sponsor-only。", "url": "https://greatcampjobs.com/hired"}, {"diy": "diy", "fee": "官网询价（地区价示例：EU early bird €449、澳洲AUD 599）", "kind": "both", "name": "CHI Camp Leaders / Cultural Homestay International", "note": "Camp Leaders官方帮助页明示direct placement适用于已经有美国夏令营job offer的人，纠正原full判断。", "url": "https://help.campleaders.com/getting-started/direct-placement?ref=browse"}, {"diy": "diy", "fee": "官网询价（2022营地侧direct placement fee $500+$35 SEVIS，申请者费用随国家/代表机构变化）", "kind": "both", "name": "CIEE, Inc.", "note": "CIEE host官方文件明示Direct Placement：首次参加者申请前自己找到camp position，纠正原unknown判断。", "url": "http://www.ciee.org/"}, {"diy": "unknown", "fee": "官网询价", "kind": "both", "name": "Cultural Exchange Network, Inc. (CENET)", "note": "官网有Camp与SWT项目、岗位列表和匹配服务，未查到self-placement明示或统一费用。", "url": "http://www.cenet.org"}, {"diy": "unknown", "fee": "官网询价", "kind": "both", "name": "ELEVATE CULTURAL EXCHANGE LLC", "note": "官网只写J-1 sponsorship、Program Placement与ongoing support，未明示self-placement或费用；国务院目录未列其网站，此为其自有官网。", "url": "https://www.elevateculturalexchange.com/"}, {"diy": "diy", "fee": "Self-Placement/Returning总program fee $685；Full Placement申请者$185+营地$1,400", "kind": "both", "name": "Global Educational Concepts, Inc. (GEC)", "note": "官网Camp USA页与费用页明示Self-Placement：已独立secured camp job、只需要J-1 sponsorship。", "url": "https://gecexchanges.com/camp-usa/for-counselors/program-fees/"}, {"diy": "diy", "fee": "官网询价（官网称总价含program fee+$35 SEVIS+$165 insurance，直接申请与经合作机构价格不同）", "kind": "both", "name": "InterExchange (Camp USA / Work Travel USA)", "note": "官网明示Camp三类Placement含Self Placement（申请前已收到营地offer），SWT host页亦明示Self Placement Program。", "url": "https://www.interexchange.org/programs/camp-usa/participant/resources/camp-usa-programs/"}, {"diy": "diy", "fee": "2026营地侧Pre-Placement费用$650+$35 SEVIS（First-Timer营地费用$1,750）", "kind": "both", "name": "International Exchange of North America, Inc. (IENA)", "note": "2026 Program Fees表列Pre-Placement Counselors；注意2025表曾取消Direct Placement，以2026表为准。", "url": "https://www.iena.org/wp-content/uploads/2025/09/2026-Program-Fees.pdf"}, {"diy": "diy", "fee": "官网询价（地区价示例：欧洲Independent Placement 2026 €650、returnee €550；澳洲Direct Placement AUD 599）", "kind": "both", "name": "International Training and Exchange, Inc. dba AmeriCamp / Intrax", "note": "Intrax Europe FAQ明示self-placement (independent)：自己找到营地，AmeriCamp审核并提供J-1 visa service。", "url": "https://www.intraxeurope.com/faq/camp-counselor-usa"}, {"diy": "diy", "fee": "2027营地侧returnee/direct Camp Counselor fee $475（first-time营地$1,450）；申请者registration fee官网询价", "kind": "both", "name": "LifeTRAVELED, Inc.", "note": "官网写可有pre-arranged job（自己安排），host页定义direct participant为independently sources own camp job offer。", "url": "https://lifetraveled.org/participantace"}, {"diy": "diy", "fee": "官网询价（United Studies不向participants收program fee，费用付给本国机构）", "kind": "both", "name": "United Studies, Inc.", "note": "官网Camp页明示direct placement or returning counselors可直接与United Studies办理visa paperwork。", "url": "https://unitedstudies.org/programs/camps/"}, {"diy": "full", "fee": "官网询价", "kind": "camp", "name": "Concordia Language Villages", "note": "只见自有语言村岗位招聘并为国际申请者提供J-1 sponsorship，未见面向外部营地的sponsor-only。", "url": "http://www.concordialanguagevillages.org/work-at-the-villages"}, {"diy": "unknown", "fee": "官网询价", "kind": "camp", "name": "ESF, INC.", "note": "官网以自有营地岗位为主，未查到J-1 self-placement或费用明示。", "url": "http://esfjobs.com"}, {"diy": "full", "fee": "申请者participation fee $0（机票/签证等其他成本官网文件未完整明示）", "kind": "camp", "name": "Evangelical Lutheran Church in America (ELCA)", "note": "官方概览写必须由伙伴church body提名、ELCA做placement与sponsorship，申请表不公开。", "url": "https://www.elca.org/our-work/global-mission/international-leaders/international-camp-counselor-program"}, {"diy": "unknown", "fee": "官网询价", "kind": "camp", "name": "JCC Association", "note": "官网只说明JCC网络营地依赖国际员工，未查到面向外部营地的self-placement或费用。", "url": "http://www.jcca.org/"}, {"diy": "unknown", "fee": "官网询价", "kind": "camp", "name": "Jewish Agency-American Section Inc.", "note": "存疑项：镜像名单列为Camp Counselor sponsor，但2026-12-30国务院目录抓取中只见Specialist、未见Camp行且目录未给官网，designation需复核。", "url": "https://www.state.gov/eca/exchange-vistor-program/j1-sponsor-directory/"}, {"diy": "full", "fee": "官网询价", "kind": "camp", "name": "LPC-US Inc. / Luethi-Peterson Camps", "note": "官网是申请成为LPC自有营地counselor，未见外部营地sponsor-only路径。", "url": "https://www.luethipetersoncamps.org/apply-to-lpc/staff"}, {"diy": "unknown", "fee": "官网询价", "kind": "camp", "name": "National Ramah Commission, Inc.", "note": "Ramah营地体系使用国际员工，但未查到官网明示self-placement、sponsor-only或费用。", "url": "http://www.campramah.org/"}, {"diy": "diy", "fee": "官网询价（官网列registration/SEVIS/使馆费等构成，未公布self-placed总价）", "kind": "camp", "name": "Odyssey International Camp", "note": "官网明示Self-Placed Or Returnee Program：已有host camp offer、需要Odyssey sponsorship取得DS-2019。", "url": "https://www.odc-camp.com/our-services"}, {"diy": "unknown", "fee": "官网询价", "kind": "camp", "name": "UNION FOR REFORM JUDAISM, YOUTH DIVISION (URJ)", "note": "URJ自有营地雇国际员工，但未查到官网明示self-placement或费用。", "url": "https://urj.org/"}, {"diy": "unknown", "fee": "官网询价", "kind": "camp", "name": "UNIWORLD LLC", "note": "官网只写Camp Counselor为Inquire first, apply by invitation；其社交账号宣传DIY track但官网未明示，按严格口径记unknown。", "url": "https://www.uniworldedu.org/"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "American Exchange Organization, Inc. (AmerEx)", "note": "官网强调pre-qualified employer network与arranges placements，未明示self-placement也未明说禁止自带雇主。", "url": "http://www.amerex.org/"}, {"diy": "diy", "fee": "官网询价", "kind": "swt", "name": "American Journey Cultural Exchange (AJ1)", "note": "官网明示已secured own eligible SWT position的学生可联系AJ1讨论sponsorship，申请指南区分Full与Self-Placement。", "url": "https://aj1.us/j1-work-travel"}, {"diy": "diy", "fee": "官网询价", "kind": "swt", "name": "American Work Adventures, Inc. (AWA)", "note": "官网明示Full Placement与Self-Placement，后者为已identified own U.S. employer、AWA审核雇主与住房。", "url": "https://americanworkadventures.org/workandtravel/"}, {"diy": "diy", "fee": "官网询价", "kind": "swt", "name": "ASSE Aspire, Inc.", "note": "官网文件（2020 rules/handbook）明示Self-Placed student需提交Self-Placed Job Offer form，文件较旧需确认现行政策。", "url": "http://www.aspireww.com/"}, {"diy": "diy", "fee": "官网询价", "kind": "swt", "name": "CSB International, Inc.", "note": "官网明示三种placement options含Self-placement：independently找并secured job后提交signed job form审核。", "url": "https://www.csb-usa.com/partners"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "Dynamic Global Exchange, Inc.", "note": "官网FAQ写费用由international cooperator说明，未明示self-placement。", "url": "http://www.dynamicglobalexchange.com"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "Educational Resource Development Trust (ERDT)", "note": "官网写申请者先找本国agents、岗位须pre-placed，未明示可自带雇主走self-placement。", "url": "https://erdtworkandtravel.org/i-would-like-to-join-the-work-travel-program"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "Foundation for Worldwide International Student Exchange (WISE Foundation)", "note": "官网SWT流程经overseas partners与雇主hiring，未明示self-placement。", "url": "https://wise.wisefoundation.com/work-travel-j1-program/"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "GeoVisions, Inc", "note": "未查到SWT self-placement或费用明示，官网搜索结果以Teacher项目为主。", "url": "http://www.geovisions.com"}, {"diy": "diy", "fee": "官网询价", "kind": "swt", "name": "Greenheart Exchange", "note": "其Work and Travel费用透明表列Full Placement与Self-Placed Option（placement由participant或sending partner安排），官网亦提Self-Arranged Job Offer。", "url": "https://greenheartexchange.org/"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "Greenwood Lake Gaelic Cultural Society, Inc.", "note": "Project Children面向爱尔兰学生的特定项目，未查到官网明示self-placement或统一费用。", "url": "http://www.projectchildreninterns.com/"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "ICCE, Inc.", "note": "官网self-arranged placement只明示于Intern/Trainee，SWT未明示，不外推。", "url": "http://www.icceusa.com"}, {"diy": "unknown", "fee": "官网询价（官网写具体金额联系本国代表）", "kind": "swt", "name": "International Cultural Exchange Organization Inc. (ICEO)", "note": "官网SWT页只写program fees联系home country representative，未明示self-placement。", "url": "https://iceoinc.org/program/usa-summer-work-travel-program/"}, {"diy": "unknown", "fee": "Work and Travel不可退application fee $250；program fee官网询价", "kind": "swt", "name": "International Educational Exchange, Inc. (IEE)", "note": "官网Payments页明示$250申请费及SEVIS $35另付，未明示self-placement。", "url": "http://ieexchanges.com/payments.html"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "Ireland Institute of Pittsburgh", "note": "官网SWT页写participants will secure a position并让联系Irish agent，未明确区分自带雇主路径。", "url": "https://www.iiofpitt.org/j-1-visa/j-1-summer-work-travel/"}, {"diy": "diy", "fee": "官网询价（官网写program fees vary from country to country，问本国partner agency）", "kind": "swt", "name": "Janus International Hospitality Student Exchange", "note": "官网FAQ明示Janus does offer a self-placed option，但不接受direct participant applications、须经partner agency。", "url": "https://www.janus-international.com/faq"}, {"diy": "diy", "fee": "官网询价", "kind": "swt", "name": "Life Adventures, Inc.", "note": "官网明示You are welcome to secure your own employment，或由Life Adventures facilitate placement。", "url": "https://lifeadventures.us/j-1-summer-work-travel/"}, {"diy": "full", "fee": "官网询价（官网写联系本国cooperating office问价）", "kind": "swt", "name": "Spirit Cultural Exchange, Inc.", "note": "官网FAQ明示Spirit Cultural Exchange does not accept independent jobs or self-placements。", "url": "https://www.spiritexchange.com/j-1-work-and-travel-program-faq/"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "United Work and Travel, a Division of APEI", "note": "官网self placement只明示于Trainee项目，SWT未明示，不外推。", "url": "https://unitedworkandtravel.com/bridgeusa-trainee/"}, {"diy": "full", "fee": "官网询价", "kind": "swt", "name": "Walt Disney Parks and Resorts, U.S., Inc.", "note": "只做Disney自有Cultural Exchange Program、岗位在Walt Disney World Resort，非任意雇主sponsor-only。", "url": "https://www.disneyinternationalprograms.com/"}];
let CAMPS=[{"dates": "2027-06-18至2027-08-15（国际员工）", "kind": "camp", "name": "Camp Takajo", "note": "招住宿辅导员及专项教练，官网staff页列明2027国际员工到离日期", "pay": "官网询价", "skills": ["体育教练", "水上活动", "艺术", "网球"], "state": "Maine", "url": "https://www.camptakajo.com/staff/"}, {"dates": "", "kind": "camp", "name": "Camp Laurel", "note": "招体育、水岸、网球、探险等辅导员，来源官网jobs页", "pay": "官网询价", "skills": ["游泳", "网球", "户外探险", "马术", "艺术"], "state": "Maine", "url": "https://www.camplaurel.com/summer-camp-counselors-staff/jobs-at-camp/"}, {"dates": "", "kind": "camp", "name": "Camp Vega", "note": "女子营招200余名辅导员、专项教练及后勤，含食宿，来源官网staff页", "pay": "官网询价", "skills": ["帆船", "游泳", "网球", "滑水", "住宿辅导员"], "state": "Maine", "url": "https://campvega.com/staff/"}, {"dates": "2027-06-16至2027-08-14", "kind": "camp", "name": "Camp Walden", "note": "女子住宿营招活动辅导员，官网列明2027员工到离日期及食宿交通补贴", "pay": "官网询价", "skills": ["游泳", "足球", "舞蹈", "住宿辅导员"], "state": "Maine", "url": "https://campwalden.com/staff/work-at-walden/"}, {"dates": "", "kind": "camp", "name": "Camp Echo Lake", "note": "招250余名夏季员工，官网staff页说明申请及培训要求", "pay": "官网询价", "skills": ["住宿辅导员", "体育教练"], "state": "New York", "url": "https://campecholake.com/staff/"}, {"dates": "", "kind": "camp", "name": "Camp Greylock", "note": "男子住宿营招辅导员、专业教练及支持员工，来源官网staff页", "pay": "官网询价", "skills": ["住宿辅导员", "体育教练", "后勤支持"], "state": "Massachusetts", "url": "https://campgreylock.com/about-greylock/summer-camp-staff"}, {"dates": "", "kind": "camp", "name": "Camp Jewell YMCA", "note": "YMCA住宿营招夏季及季节性员工，来源官网Work At Camp页", "pay": "官网询价", "skills": ["水岸活动", "绳索课程", "餐饮服务", "住宿辅导员"], "state": "Connecticut", "url": "https://campjewell.org/about/work-at-camp/"}, {"dates": "", "kind": "camp", "name": "Camp Wayne for Girls", "note": "招专项辅导员，官网写明薪资范围、交通补贴及食宿", "pay": "$2,000-$2,200/季+食宿", "skills": ["篮球", "足球", "网球", "舞蹈", "烹饪"], "state": "Pennsylvania", "url": "https://www.campwaynegirls.com/work-at-camp/"}, {"dates": "2027-06-17至2027-08-14", "kind": "camp", "name": "Camp Wayne for Boys", "note": "官网列明2027辅导员到营及闭营日期，薪资因J-1需求而异", "pay": "官网询价", "skills": ["滑水", "救生员", "艺术", "摄影摄像"], "state": "Pennsylvania", "url": "https://www.campwayne.com/staff/dates-faqs/"}, {"dates": "", "kind": "camp", "name": "Camp Starlight", "note": "招Bunk Specialist与Activity Specialist，来源官网staff FAQ", "pay": "官网询价", "skills": ["篮球", "游泳", "网球", "烹饪", "绳索攀岩"], "state": "Pennsylvania", "url": "https://www.campstarlight.com/starlight-staff/faqs.php"}, {"dates": "", "kind": "camp", "name": "Camp Laurel South", "note": "招体育、水岸、网球、探险及运营员工，来源官网Jobs页", "pay": "官网询价", "skills": ["游泳", "滑水", "网球", "户外探险", "餐饮服务"], "state": "Maine", "url": "https://www.camplaurelsouth.com/summer-camp-counselors-staff/jobs-at-camp/"}, {"dates": "", "kind": "camp", "name": "Camp Fernwood", "note": "女子营招活动辅导员，官网称提供国际员工签证担保及食宿", "pay": "官网询价", "skills": ["艺术手工", "水上活动", "陆地运动", "救生员"], "state": "Maine", "url": "https://www.campfernwood.com/staff/general-information/"}, {"dates": "2027-05-23至2027-08-06（多期）", "kind": "camp", "name": "Camp Olympia", "note": "体育住宿营招辅导员，官网列明2027各期日期", "pay": "官网询价", "skills": ["体育运动", "高尔夫", "住宿辅导员"], "state": "Texas", "url": "https://www.campolympia.com/be-a-counselor/"}, {"dates": "", "kind": "camp", "name": "Camp Waziyatah", "note": "招辅导员、高级辅导员及支持员工，来源官网Open Jobs页", "pay": "官网询价", "skills": ["攀岩", "戏剧", "水上活动", "户外探险", "马术"], "state": "Maine", "url": "https://wazi.com/work/positions/"}, {"dates": "", "kind": "camp", "name": "Camp Canadensis", "note": "招活动专项辅导员，来源官网Staff FAQs及申请入口", "pay": "官网询价", "skills": ["高空绳索", "户外探险", "STEM", "啦啦操", "篮球"], "state": "Pennsylvania", "url": "https://www.canadensis.com/staff/staff-faqs/"}, {"dates": "", "kind": "camp", "name": "YMCA Camp Gorham", "note": "YMCA营招季节性辅导员、救生员、探险及餐饮员工，来源官网", "pay": "官网询价", "skills": ["救生员", "高空探险", "马术", "餐饮服务", "住宿辅导员"], "state": "New York", "url": "https://rochesterymca.org/camp-gorham-staff-opportunities-and-alumni-resources"}, {"dates": "2027-06-05至2027-08-05", "kind": "camp", "name": "Camp Horseshoe", "note": "男子营招辅导员、教练及水岸员工，官网列明2027日期，FAQ列明薪资", "pay": "$1,900-$2,800/季+食宿", "skills": ["篮球", "救生员", "游泳", "滑水", "帆船"], "state": "Wisconsin", "url": "https://www.camphorseshoe.com/work-at-camp/jobs/"}, {"dates": "", "kind": "camp", "name": "Camp Echo", "note": "官网2027招聘页招救生员、教练及艺术烹饪等岗位，国际员工可经Camp America等机构申请", "pay": "官网询价", "skills": ["救生员", "游泳教练", "棒球", "陶艺", "烹饪"], "state": "New York", "url": "https://www.campecho.com/vacancies"}, {"dates": "3-4个月", "kind": "swt", "name": "Westgate Resorts", "note": "官网J-1页明确SWT项目，参与地含Gatlinburg及Pigeon Forge", "pay": "官网询价", "skills": ["救生员", "客房服务", "餐饮服务", "宾客服务"], "state": "Tennessee", "url": "https://careers.westgateresorts.com/hospitality-internships"}, {"dates": "2027年5月上旬至8月下旬", "kind": "swt", "name": "Xanterra Collection - Yellowstone National Park Lodges", "note": "黄石特许经营商招Hotel/Resort Worker，薪资日期来自J-1 job offer，链接为官网招聘列表", "pay": "$15.70/小时", "skills": ["厨房工作", "客房服务", "餐饮服务", "零售"], "state": "Wyoming", "url": "https://www.xanterrajobs.com/xanterra-all/jobs?descending=true&limit=100&page=1&sortBy=posted_date"}, {"dates": "2027-04-26至2027-09-01", "kind": "swt", "name": "Mt Rainier Guest Services", "note": "雷尼尔山国家公园招Hotel/Resort Worker，来源sponsor发布的J-1 job offer", "pay": "$17.73/小时", "skills": ["餐饮服务", "咖啡师", "零售", "前台", "服务员"], "state": "Washington", "url": "https://bbbsc.com/api/offers/hotel-restort-worker-5/pdf"}, {"dates": "", "kind": "swt", "name": "Aramark - Yosemite National Park", "note": "优胜美地特许经营商招季节性Food Service Worker，来源Aramark官网", "pay": "$20.30/小时", "skills": ["餐饮服务", "食品准备"], "state": "California", "url": "https://careers.aramark.com/job/food-service-worker-yosemite-yosemite-village/yosemite-national-park-ca/693011/"}, {"dates": "Summer Seasonal 2027", "kind": "swt", "name": "Grand Teton Lodge Company", "note": "大提顿国家公园招2027夏季季节工，来源Vail Resorts官网招聘页", "pay": "$17.75/小时起（零售岗）", "skills": ["零售", "烹饪", "洗碗", "餐饮服务"], "state": "Wyoming", "url": "https://jobs.vailresortscareers.com/teton/go/Grand-Teton-Lodge-Company-Jobs/3526700/"}, {"dates": "", "kind": "swt", "name": "Cedar Point", "note": "招Castaway Bay演艺及活动主持等季节岗，来源Six Flags官网招聘页", "pay": "官网询价", "skills": ["演艺活动", "游乐设施", "餐饮服务"], "state": "Ohio", "url": "https://jobs.sixflags.com/job/sandusky/castaway-bay-live-entertainment-jobs/42509/104654447792"}, {"dates": "", "kind": "swt", "name": "Kings Island", "note": "官网称招5000名季节员工，含救生员、设施操作及餐饮岗", "pay": "官网询价", "skills": ["救生员", "游乐设施操作", "餐饮服务", "园区服务"], "state": "Ohio", "url": "https://jobs.sixflags.com/Kings-Island-Hiring-Week"}, {"dates": "", "kind": "swt", "name": "Morey's Piers", "note": "海滨游乐园招夏季季节工及国际员工，来源官网jobs页", "pay": "最高$15.75/小时（18岁以上）", "skills": ["游乐设施操作", "水上乐园", "救生员", "餐饮服务", "零售"], "state": "New Jersey", "url": "https://jobs.moreyspiers.com/jobs/"}, {"dates": "", "kind": "swt", "name": "Hersheypark", "note": "招水上乐园及酒店救生员等季节岗，来源官网careers页", "pay": "最高$15/小时（救生员）", "skills": ["救生员", "餐饮服务", "零售", "游乐设施操作"], "state": "Pennsylvania", "url": "https://www.hersheyentertainmentandresorts.com/careers/lifeguards/"}, {"dates": "", "kind": "swt", "name": "Mohonk Mountain House", "note": "度假村招季节性入门及餐饮客房休闲岗，来源官网careers页", "pay": "官网询价", "skills": ["烹饪", "餐饮服务", "客房服务", "休闲活动", "水疗服务"], "state": "New York", "url": "https://www.mohonk.com/careers/"}, {"dates": "", "kind": "swt", "name": "The Greenbrier", "note": "度假村招Rotational Server，来源官网招聘门户具体岗位", "pay": "$6.93/小时+服务费/小费", "skills": ["餐饮服务", "服务员"], "state": "West Virginia", "url": "https://greenbrier.zohorecruit.com/recruit/PortalDetail.na?iframe=true&digest=dHL3FHLi3KusjQl5eGH2Kjgjwjkyaz8ZkMQbQdbLaAs-&jobid=333204000019815191&widgetid=333204000000072311&embedsource=CareerSite"}, {"dates": "", "kind": "swt", "name": "Shore Lodge", "note": "湖畔度假村J-1 SWT招客房及餐饮服务岗，来源sponsor雇主目录页", "pay": "$15-$16/小时（客房岗）", "skills": ["客房服务", "餐饮服务", "户外服务"], "state": "Idaho", "url": "https://aj1resources.us/swtshorelodge"}];
let heroI=0,heroTimer=null;
const heroSlides=[...document.querySelectorAll('#hero .slide')];
if($('heroDots'))heroSlides.forEach((_,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','第'+(i+1)+'张');b.onclick=()=>heroGo(i,true);$('heroDots').appendChild(b);});
function heroGo(i,manual){
 heroI=(i+heroSlides.length)%heroSlides.length;
 heroSlides.forEach((el,j)=>el.classList.toggle('on',j===heroI));
 [...($('heroDots')?$('heroDots').children:[])].forEach((el,j)=>el.classList.toggle('on',j===heroI));
 if(manual)heroAuto();
}
function heroAuto(){clearInterval(heroTimer);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 heroTimer=setInterval(()=>{if(!document.hidden)heroGo(heroI+1);},4000);}
if(heroSlides.length){heroGo(0);heroAuto();}
addEventListener('scroll',()=>{$('toTop').style.display=scrollY>500?'block':'none';},{passive:true});
function esc(s){return String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
const PAGE_FILE={home:'index.html',find:'find.html',sponsors:'sponsors.html',match:'match.html',apps:'match.html',favs:'match.html',tools:'tools.html',guide:'guide.html',cost:'guide.html',pitfalls:'guide.html',faq:'guide.html',admin:'account.html',account:'account.html'};
function curFile(){const f=location.pathname.split('/').pop();return f||'index.html';}
function go(p){const f=PAGE_FILE[p];if(f&&f!==curFile()){location.href=f+'#'+p;return;}
const el=$('page-'+p);if(el){el.classList.add('on');el.scrollIntoView({behavior:'smooth'});}
document.querySelectorAll('#nav a').forEach(b=>b.classList.toggle('on',b.dataset.p===p));
if(p==='admin')loadAdmin(); if(p==='apps')loadApps();}
function renderCamps(){if(!$('campList'))return;
 const q=$('q').value.toLowerCase(),k=$('fKind').value,st=$('fState').value,sk=$('fSkill').value;
 const list=CAMPS.filter(c=>(!k||c.kind===k)&&(!st||c.state===st)&&(!sk||c.skills.includes(sk))&&(!q||(c.name+c.state+c.skills.join()).toLowerCase().includes(q)));
 $('campCount').textContent='当前显示 '+list.length+' 条（共 '+CAMPS.length+' 条，真实官网来源）';
 $('campList').innerHTML=list.length?list.map(c=>`<div class="card"><span class="badge ${c.sample?'sample':'diy'}">${c.sample?'示例':'✅ 已核实'}</span>
 <span class="badge">${c.kind==='camp'?'Camp Counselor':'SWT'}</span><h3>${esc(c.name)}</h3>
 <p>${esc(c.state)} · ${c.skills.map(esc).join(' / ')}<br>${esc(c.pay)}${c.dates?'<br>📅 '+esc(c.dates):''}<br>${esc(c.note||'')}</p>${c.url?`<p><a href="${esc(c.url)}" target="_blank" rel="noopener">官网招聘页 ↗</a></p>`:''}
 <button class="btn" onclick="contactCamp('${esc(c.name)}')">一键联系模板</button>
 <button class="btn" onclick="quickAdd('${esc(c.name)}','${c.kind}')">加入申请</button>${favBtn(c.kind,c.name)}<div id="tpl-${esc(c.name)}"></div></div>`).join(''):'<div class="empty"><h3>没找到符合的营地/岗位</h3><p class="muted">换个州或技能试试，或者清除筛选看全部。</p><button class="btn primary" onclick="clearCampFilters()">清除筛选</button></div>';
}
function clearCampFilters(){$('q').value='';$('fKind').value='';$('fState').value='';$('fSkill').value='';renderCamps();}
function clearSponsorFilters(){$('sKind').value='';$('sDiy').value='';renderSponsors();}
function mailTpl(name,kind){
 return `Subject: J-1 ${kind==='sponsor'?'Self-Placement Sponsorship':'Summer Staff'} Application — [Your Name]\n\nHello,\n\nI am [Your Name] from China, applying for the J-1 ${kind==='camp'?'Camp Counselor':kind==='swt'?'Summer Work Travel':'program'} for summer 2027.\n${kind==='sponsor'?'I have secured / am securing my own placement and would like to ask about your self-placement sponsorship, fees, and next steps.':'I would love to join your team. My skills include [skills], and I have experience working with [children/guests].'}\n\nI am available from [start date] to [end date]. My resume and introduction video are attached.\n\nThank you for your time. I look forward to hearing from you.\n\nBest regards,\n[Your Name]`;
}
function showTpl(elId,name,kind){
 const el=document.getElementById(elId); if(!el)return;
 const t=mailTpl(name,kind);
 el.innerHTML=`<pre>${esc(t)}</pre><button class="btn" onclick="navigator.clipboard.writeText(this.previousElementSibling.textContent);this.textContent='已复制'">复制模板</button>
 <a class="btn" href="mailto:?subject=${encodeURIComponent('J-1 Application')}&body=${encodeURIComponent(t)}">邮件打开</a>`;
}
function contactCamp(name){showTpl('tpl-'+name,name,'camp')}
function renderSponsors(){if(!$('sponsorList'))return;
 const k=$('sKind').value,d=$('sDiy').value;
 const list=SPONSORS.filter(s=>(!k||s.kind===k||s.kind==='both')&&(!d||s.diy===d));
 $('sponsorCount').textContent=`共 ${SPONSORS.length} 家，其中 ${SPONSORS.filter(s=>s.diy==='diy').length} 家官网明示支持 DIY。当前显示 ${list.length} 家。`;
 $('sponsorList').innerHTML=list.length?list.map((s,i)=>`<div class="card">
 <span class="badge ${s.diy}">${s.diy==='diy'?'✅ 支持 DIY':s.diy==='full'?'只做全包':'待核实'}</span>
 <span class="badge">${s.kind==='both'?'Camp+SWT':s.kind==='camp'?'Camp':'SWT'}</span><h3>${esc(s.name)}</h3>
 <div class="fee">${esc(s.fee)}</div><p class="muted">${esc(s.note)}</p>
 <div class="actions"><a class="btn primary" href="${esc(s.url)}" target="_blank" rel="noopener">官网申请 ↗</a>
 <button class="btn" onclick="showTpl('stpl-${i}','${esc(s.name)}','sponsor')">一键联系</button>
 <button class="btn" onclick="quickAdd('${esc(s.name)}','sponsor')">加入申请</button>${favBtn('sponsor',s.name)}</div><div id="stpl-${i}"></div></div>`).join('')
 :'<div class="empty"><h3>这个组合下没有赞助商</h3><p class="muted">清除筛选看全部 '+SPONSORS.length+' 家。</p><button class="btn primary" onclick="clearSponsorFilters()">清除筛选</button></div>';
}
['q','fKind','fState','fSkill'].forEach(id=>{if($(id))$(id).addEventListener('input',renderCamps)});
['sKind','sDiy'].forEach(id=>{if($(id))$(id).addEventListener('input',renderSponsors)});
function fillFilters(){if(!$('fState'))return;
 [...new Set(CAMPS.map(c=>c.state))].forEach(s=>$('fState').innerHTML+=`<option>${esc(s)}</option>`);
 [...new Set(CAMPS.flatMap(c=>c.skills))].forEach(s=>$('fSkill').innerHTML+=`<option>${esc(s)}</option>`);
}
function doMatch(){
 const kind=$('mKind').value, skills=$('mSkills').value.split(/[,，]/).map(x=>x.trim()).filter(Boolean);
 const scored=CAMPS.filter(c=>c.kind===kind).map(c=>({c,score:c.skills.filter(s=>skills.includes(s)).length})).sort((a,b)=>b.score-a.score);
 const sponsors=SPONSORS.filter(s=>(s.kind===kind||s.kind==='both')&&s.diy==='diy');
 $('matchOut').innerHTML='<h3>推荐营地/岗位</h3>'+scored.map(({c,score})=>`<p>${score?'⭐'.repeat(score):'·'} ${esc(c.name)}（${esc(c.state)}，${c.skills.map(esc).join('/')}）</p>`).join('')
 +'<h3>支持 DIY 的赞助商</h3>'+sponsors.map(s=>`<p>✅ ${esc(s.name)} · ${esc(s.fee)}</p>`).join('');
 localStorage.setItem('camp_match',JSON.stringify({kind,skills,eng:$('mEng').value}));
}

function busy(btn,text){if(!btn)return()=>{};const old=btn.textContent;btn.disabled=true;btn.textContent=text||'处理中…';
 return()=>{btn.disabled=false;btn.textContent=old;};}
function markErr(id,bad){$(id).classList.toggle('field-err',!!bad);if(bad)$(id).focus();return !bad;}
const EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
async function api(path,opts={}){
 const bases=[preferredApiBase,...API_BASES.filter(b=>b!==preferredApiBase)];
 let r=null;
 for(const base of bases){
  try{
   const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),10000);
   try{r=await fetch(base+path,{method:opts.method||'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:opts.body?JSON.stringify(opts.body):undefined,signal:ctl.signal});}
   finally{clearTimeout(timer);}
   preferredApiBase=base;break; /* 拿到 HTTP 响应（含报错）算连通，不重试备用地址，避免 POST 重复提交 */
  }catch(e){r=null;/* 网络失败/超时才切下一个地址 */}
 }
 if(!r)throw new Error('连不上服务器，检查网络后重试。');
 const d=await r.json().catch(()=>({ok:false,error:'服务器返回异常。'}));
 if(!r.ok||d.ok===false)throw new Error(d.error||'请求失败。');
 return d;
}
function renderAuth(){
 $('who').textContent=me?('👋 '+me.username+(me.isAdmin?'（管理员）':'')):'';
 $('authBtn').textContent=me?'退出登录':'登录 / 注册';
 $('adminNav').style.display=me&&me.isAdmin?'':'none';var _as=document.getElementById('adminSection');if(_as)_as.style.display=me&&me.isAdmin?'':'none';
 if($('appHint'))$('appHint').textContent=me?'已登录，申请存后端，换设备也在。':'未登录本地模式，登录后存后端。';
}
$('authBtn').onclick=()=>{if(me){token='';me=null;localStorage.removeItem('camp_token');localStorage.removeItem('camp_user');renderAuth();loadFavs();go('home');}else location.href='account.html';};
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('primary',x===b));
 ['login','register','forgot'].forEach(t=>$('tab-'+t).style.display=t===b.dataset.tab?'':'none');});
function authOk(d){token=d.token;me=d.user;localStorage.setItem('camp_token',token);localStorage.setItem('camp_user',JSON.stringify(me));renderAuth();if($('authDlg'))$('authDlg').close();loadFavs();alert('欢迎，'+me.username);}
async function doLogin(ev){
 if(!markErr('lAccount',!$('lAccount').value.trim())){$('authMsg').textContent='先填用户名或邮箱。';return;}
 if(!markErr('lPw',!$('lPw').value)){$('authMsg').textContent='先填密码。';return;}
 const done=busy(ev&&ev.target,'登录中…');
 try{authOk(await api('/api/login',{method:'POST',body:{account:$('lAccount').value.trim(),password:$('lPw').value}}));}
 catch(e){$('authMsg').textContent=e.message;}finally{done();}}
async function sendCode(purpose,ev){
 const email=(purpose==='register'?$('rEmail').value:$('fEmail').value).trim();
 if(!markErr(purpose==='register'?'rEmail':'fEmail',!EMAIL_RE.test(email))){$('authMsg').textContent='邮箱格式不对，检查一下。';return;}
 const done=busy(ev&&ev.target,'发送中…');
 try{await api(purpose==='register'?'/api/register/code':'/api/forgot',{method:'POST',body:{email}});
  $('authMsg').textContent='验证码已发送，查邮箱（没收到看垃圾箱）。';
  let n=60;const btn=ev&&ev.target;if(btn){btn.disabled=true;const t=setInterval(()=>{btn.textContent=(--n)+'s 后重发';if(n<=0){clearInterval(t);btn.disabled=false;btn.textContent='发码';}},1000);}}
 catch(e){$('authMsg').textContent=e.message;}finally{if(!ev||!ev.target||ev.target.textContent==='发送中…')done();}
}
async function doRegister(ev){
 if(!markErr('rUser',$('rUser').value.trim().length<3)){$('authMsg').textContent='用户名至少 3 个字符。';return;}
 if(!markErr('rEmail',!EMAIL_RE.test($('rEmail').value.trim()))){$('authMsg').textContent='邮箱格式不对，检查一下。';return;}
 if(!markErr('rPw',$('rPw').value.length<6)){$('authMsg').textContent='密码至少 6 位。';return;}
 const done=busy(ev&&ev.target,'注册中…');
 try{authOk(await api('/api/register',{method:'POST',body:{username:$('rUser').value.trim(),email:$('rEmail').value.trim(),code:$('rCode').value.trim(),password:$('rPw').value}}));}
 catch(e){$('authMsg').textContent=e.message;}finally{done();}}
async function doForgot(ev){
 if(!markErr('fEmail',!EMAIL_RE.test($('fEmail').value.trim()))){$('authMsg').textContent='邮箱格式不对，检查一下。';return;}
 if(!markErr('fCode',!$('fCode').value.trim())){$('authMsg').textContent='先填邮箱验证码。';return;}
 if(!markErr('fPw',$('fPw').value.length<6)){$('authMsg').textContent='新密码至少 6 位。';return;}
 const done=busy(ev&&ev.target,'重置中…');
 try{await api('/api/forgot/reset',{method:'POST',body:{email:$('fEmail').value.trim(),code:$('fCode').value.trim(),password:$('fPw').value}});$('authMsg').textContent='密码已重置，去登录。';}
 catch(e){$('authMsg').textContent=e.message;}finally{done();}}

function localApps(){try{return JSON.parse(localStorage.getItem('camp_apps')||'[]')}catch(e){return[]}}
async function loadApps(){if(!$('appList'))return;
 let list;
 if(me){try{list=(await api('/api/applications')).applications;}catch(e){list=localApps();}}
 else list=localApps();
 window._apps=list;
 $('appList').innerHTML=list.length?list.map((a,i)=>`<div class="card"><div class="app-row"><b>${esc(a.title)}</b>
 <span class="badge">${esc(a.kind)}</span>${a.deadline?'<span class="muted">截止 '+esc(a.deadline)+'</span>':''}<span style="flex:1"></span>
 <label class="muted">状态</label><select onchange="setAppStatus(${i},this.value)">${['想投','已投递','面试中','拿到Offer','已拒/放弃'].map(st=>`<option ${st===a.status?'selected':''}>${st}</option>`).join('')}</select>
 <button class="btn" onclick="delApp(${a.id||0},'${esc(a.title)}')">删除</button></div>
 ${a.note?'<p class="muted">'+esc(a.note)+'</p>':''}</div>`).join('')
 :'<div class="empty"><h3>还没有申请</h3><p class="muted">去找营地/岗位或赞助商，点「加入申请」加第一条。</p><button class="btn primary" onclick="go(\'find\')">去找营地/岗位</button></div>';
}
async function setAppStatus(i,status){
 const a=(window._apps||[])[i];if(!a)return;a.status=status;
 if(me&&a.id){try{await api('/api/applications',{method:'POST',body:a});}catch(e){alert(e.message);loadApps();}}
 else{const l=localApps();const t=l.find(x=>x.id===a.id||x.title===a.title);if(t)t.status=status;localStorage.setItem('camp_apps',JSON.stringify(l));}
}
async function addApp(ev){
 const a={title:$('aTitle').value.trim(),kind:$('aKind').value,status:$('aStatus').value,note:$('aNote').value,deadline:$('aDeadline').value};
 if(!markErr('aTitle',!a.title))return alert('先填营地/岗位/赞助商名字');
 const done=busy(ev&&ev.target,'保存中…');
 try{
  if(me)await api('/api/applications',{method:'POST',body:a});
  else{const l=localApps();l.unshift({id:Date.now(),...a});localStorage.setItem('camp_apps',JSON.stringify(l));}
  $('aTitle').value='';$('aNote').value='';loadApps();
 }catch(e){alert(e.message);}finally{done();}
}
function quickAdd(title,kind){if(!$('aTitle')){localStorage.setItem('camp_quickadd',JSON.stringify({title,kind}));location.href='match.html#apps';return;}$('aTitle').value=title;$('aKind').value=kind==='sponsor'?'sponsor':kind;go('apps');}
async function delApp(id,title){
 if(me&&id){try{await api('/api/applications',{method:'DELETE',body:{id}});}catch(e){alert(e.message);}}
 else localStorage.setItem('camp_apps',JSON.stringify(localApps().filter(a=>a.title!==title)));
 loadApps();
}
function calc(){const t=35+185+['cSponsor','cFlight','cOther'].reduce((s,id)=>s+(+$(''+id).value||0),0);$('cTotal').textContent='总计约 $'+t;}
['cSponsor','cFlight','cOther'].forEach(id=>{if($(id))$(id).addEventListener('input',calc)});if($('cTotal'))calc();
/*HR-SCORE-START*/
const HR=[
{q:'Tell me about yourself.',h:'简短：学校/专业、技能、带孩子或服务经验、为什么来美国营地。',he:'Brief: school/major, skills, kids or service experience, and why a US camp/job.',s:'Hello, my name is Li Wei. I am a junior studying physical education at university in China. Last summer I volunteered at a local sports camp, where I taught swimming and basketball to children aged 8 to 12. I am patient, energetic, and good at working in a team. I want to join a US summer camp to share my skills, learn from American counselors, and give campers a safe and fun summer. Thank you for considering me.',
k:[['身份/学校','identity/school','my name|i am a|student|studying|university|college|major'],['技能','skills','skill|teach|swimming|basketball|music|art|good at'],['经验','experience','experience|volunteer|worked|taught|last summer'],['动机','motivation','want to|join|learn|because|camp|exchange']],
p:[['姓名/背景','name/background','my name|i am'],['具体经历','concrete experience','last summer|volunteer|worked|taught'],['性格优势','strengths','patient|energetic|responsible|friendly|team'],['目标/结尾','goal/closing','i want|i hope|thank you|look forward']]},
{q:'Why do you want to work at a summer camp?',h:'讲具体经历和热爱，别只说想旅游。',he:'Give a specific experience and real passion, not just travel.',s:'I want to work at a summer camp because I love working with children and being outdoors. Last year I helped coach a youth basketball team, and seeing shy kids gain confidence was very rewarding. Camp is a place where I can teach sports, be a positive role model, and learn American camp culture. I am excited to work hard all summer and help campers make happy memories.',
k:[['喜欢孩子/户外','kids/outdoors','children|kids|campers|outdoors|nature'],['具体经历','experience','last year|coach|taught|volunteer|helped'],['能贡献','contribution','teach|role model|help|lead|share'],['文化/成长','culture/growth','culture|learn|grow|exchange|experience']],
p:[['真实动机','real motivation','because|love|enjoy|passion'],['例子','example','last year|when i|for example'],['价值','value to camp','help campers|teach|role model'],['承诺','commitment','all summer|work hard|excited']]},
{q:'How would you handle a homesick camper?',h:'先倾听安抚、陪伴活动、必要时找主管。',he:'Listen and comfort first, involve them in activities, escalate to a supervisor if needed.',s:'First, I would listen to the camper calmly and let them talk about home. I would comfort them, remind them that feeling homesick is normal, and invite them to join a fun activity with new friends. I would check on them again later and keep them included. If they still felt very sad or could not sleep or eat, I would tell my supervisor and follow camp policy right away.',
k:[['倾听安抚','listen/comfort','listen|comfort|calm|talk|understand'],['陪伴活动','activities/friends','activity|join|friends|play|include'],['持续关注','follow up','check|later|again|watch|support'],['找主管','supervisor','supervisor|director|policy|tell|report']],
p:[['共情','empathy','normal|understand|feel'],['行动步骤','steps','first|then|invite|join'],['安全升级','escalation','supervisor|policy'],['不私自承诺','no false promises','follow|right away|help']]},
{q:'What skills can you teach?',h:'列 2-3 个能带活动的技能，举例。',he:'List 2-3 activities you can lead, with examples.',s:'I can teach swimming, basketball, and basic arts and crafts. I have a lifeguard certificate and taught beginner swimming lessons for two summers, so I know how to keep children safe in the water. I also played basketball on my university team and can lead drills for different ages. In arts and crafts, I can help campers make simple projects and encourage their creativity. I am happy to assist with other activities too.',
k:[['技能清单','skill list','swimming|basketball|soccer|music|art|dance|crafts|tennis'],['证书/水平','certificate/level','certificate|certified|team|years|level'],['教学经验','teaching experience','taught|teach|lessons|coach|lead'],['安全/适配年龄','safety/ages','safe|safety|ages|beginner|children']],
p:[['2-3个技能','2-3 skills','and'],['证据','proof','certificate|taught|team'],['带活动方式','how you lead','lead|drills|lessons|help'],['灵活性','flexibility','assist|other activities|happy to']]},
{q:'Why do you want this SWT job?',h:'SWT：说清岗位匹配、服务经验、能做满季节、文化交流，别只说赚钱旅游。',he:'SWT: job fit, service experience, full-season availability, cultural exchange — not just money/travel.',s:'I want this job because it matches my experience and my major in hospitality. Last summer I worked at a hotel front desk in China, where I helped guests, answered questions, and solved problems politely in English. I am available for the full season and I enjoy meeting people from different cultures. Through Summer Work Travel, I hope to improve my English, learn American workplace culture, and be a reliable team member.',
k:[['岗位匹配','job fit','job|hotel|restaurant|retail|hospitality|position'],['服务经验','service experience','worked|guests|customers|front desk|service'],['做满季节','full season','full season|available|all summer|dates'],['文化交流','exchange','culture|english|learn|exchange|people']],
p:[['专业/背景','background','major|studying|experience'],['具体工作','concrete work','helped|answered|solved'],['可靠性','reliability','reliable|available|team'],['目标','goal','improve|learn|hope']]},
{q:'How would you handle a difficult customer or a conflict with a camper?',h:'冷静倾听、道歉共情、给方案、必要时找主管，不争吵。',he:'Stay calm, listen, empathize, offer a solution, escalate if needed; never argue.',s:'I would stay calm and listen carefully without interrupting. First, I would apologize for the problem and show that I understand how they feel. Then I would offer a clear solution, such as checking the information again or finding another activity. If the person was still angry or the problem was beyond my authority, I would politely ask my supervisor for help. I believe respect and patience solve most conflicts.',
k:[['冷静倾听','calm/listening','calm|listen|patient|without interrupting'],['共情道歉','empathy/apology','sorry|apologize|understand|feel'],['解决方案','solution','solution|offer|check|help|fix'],['找主管','supervisor','supervisor|manager|authority|ask for help']],
p:[['不争吵','no arguing','calm|respect|patience'],['步骤','steps','first|then|if'],['方案','solution','offer|solution'],['升级','escalation','supervisor|manager']]},
{q:'Tell me about a time you worked in a team.',h:'用 STAR：情境、任务、你做了什么、结果。',he:'Use STAR: situation, task, your action, result.',s:'Last summer, I volunteered at a community sports day with five other students. Our task was to organize games for more than eighty children, but it started to rain. I suggested moving the activities indoors, divided the children into small groups, and communicated the new plan to parents. We finished on time and the children still had fun. This taught me that clear communication and flexibility are important in a team.',
k:[['情境','situation','last summer|when|volunteered|worked|project'],['任务/问题','task/problem','task|problem|rain|needed|challenge'],['你的行动','your action','i suggested|i organized|i helped|i communicated|divided'],['结果/收获','result/lesson','finished|result|learned|taught me|success']],
p:[['团队成员','team','team|students|together|group'],['个人贡献','own contribution','i suggested|i organized|i helped'],['结果','result','finished|on time|fun|success'],['反思','reflection','learned|communication|flexibility']]},
{q:'What are your strengths and weaknesses?',h:'优势举例；弱点真实但不致命，说改进方法。',he:'Strengths with examples; a real but non-fatal weakness plus how you improve.',s:'My strengths are patience, responsibility, and energy. When I taught swimming, I stayed calm with nervous beginners and helped each child practice step by step. My weakness is that I sometimes speak English slowly when I am nervous. To improve, I practice speaking every day, prepare useful phrases, and ask people to repeat questions if I do not understand. I am honest about this and I keep improving.',
k:[['优势','strengths','patient|patience|responsible|energetic|friendly|organized'],['优势例子','example','when i|taught|helped|example'],['弱点','weakness','weakness|nervous|slowly|shy'],['改进方法','improvement','improve|practice|prepare|learn|every day']],
p:[['具体优势','specific strengths','patience|responsibility|energy'],['证据','proof','when|taught|helped'],['诚实弱点','honest weakness','weakness|nervous'],['行动','action plan','practice|prepare|improve']]},
{q:'Are you available for the full season? When can you start?',h:'明确起止日期、能做满、培训也参加，日期与假期/DS-2019 对齐。',he:'Clear dates, full-season commitment, training included, aligned with your break/DS-2019.',s:'Yes, I am available for the full season. My university summer break starts in late June, and I can arrive before staff training begins. I can stay until the end of August and complete the whole contract. I have checked that these dates match my school holiday, and I will confirm my DS-2019 dates with my sponsor. I understand that finishing the season is important for the camp and the campers.',
k:[['明确可用','available','available|yes|can start|arrive'],['起止日期','dates','june|july|august|start|end|dates'],['做满合同','full contract','full season|whole contract|finish|until'],['培训/对齐','training/alignment','training|holiday|ds-2019|sponsor']],
p:[['肯定回答','clear yes','yes|available'],['日期','dates','june|august|late|end'],['承诺','commitment','full|whole|complete|finish'],['核对','checked','checked|confirm|match']]},
{q:'How will you keep campers or customers safe?',h:'守规则、盯紧、预判风险、报告隐患、紧急流程。',he:'Follow rules, supervise closely, spot risks, report hazards, know emergency steps.',s:'Safety is my first priority. I will follow camp rules, supervise children closely, and count campers before and after every activity. Before swimming or sports, I will check the area and equipment and explain the rules clearly. If I see a hazard or a child gets hurt, I will stay with the child, give basic help if I am trained, and contact my supervisor or medical staff immediately.',
k:[['安全优先','safety first','safety|priority|rules'],['监督清点','supervision','supervise|count|watch|closely'],['检查风险','check risks','check|equipment|hazard|area'],['紧急处理','emergency','hurt|medical|supervisor|immediately|emergency']],
p:[['规则','rules','follow|rules|explain'],['预防','prevention','before|check|count'],['报告','report','contact|tell|report'],['陪伴伤者','stay with child','stay with|help']]},
{q:'Why do you want to come to the United States, and what are your plans after the program?',h:'文化交流+回国计划讲清：回校/工作，别只说想留下赚钱。',he:'Cultural exchange plus clear return plans: back to school/work; not just staying/earning.',s:'I want to come to the United States to experience American culture, improve my English, and share Chinese culture with campers and coworkers. Working at camp will help me become more independent and confident. After the program, I will return to China to finish my university degree and continue my studies. I may travel for a short time during the grace period if allowed, but my plan is to go home and graduate on time.',
k:[['文化交流','exchange','culture|exchange|share|experience'],['英语/成长','english/growth','english|independent|confident|learn'],['回国计划','return plan','return|go home|back to china|graduate'],['学业/工作','school/work','university|degree|studies|school|job']],
p:[['动机','motivation','want|experience|improve'],['分享文化','share culture','share chinese|my culture'],['明确回国','clear return','return|go home'],['未来计划','future plan','finish|graduate|continue']]},
{q:'Why should we hire you? Do you have any questions for us?',h:'总结匹配点+反问培训/住宿/团队，显示认真。',he:'Summarize your fit, then ask about training/housing/team to show seriousness.',s:'You should hire me because I have experience with children, I can teach swimming and basketball, and I am responsible and energetic. I will work hard, follow camp rules, and help campers feel safe and included. I do have two questions: what training will counselors receive before camp starts, and what is a typical day like for this position? Thank you very much for your time.',
k:[['经验匹配','experience fit','experience|children|teach|skills'],['性格可靠','reliable','responsible|energetic|hard|reliable'],['安全包容','safe/included','safe|included|rules|help campers'],['反问','questions','question|training|typical day|housing']],
p:[['总结','summary','because|hire me'],['贡献','contribution','help|teach|work hard'],['反问','ask back','questions|what training'],['礼貌结尾','polite closing','thank you|your time']]}];
let hrI=0,hrLast=null;
function hrLang(){try{return (window.__campLang&&window.__campLang())||localStorage.getItem('camp-lang')||'zh'}catch(e){return 'zh'}}
function hrT(zh,en){return hrLang()==='en'?en:zh}
function hrHas(text,syn){const t=' '+text.toLowerCase().replace(/[^a-z0-9' -]/g,' ')+' ';return syn.split('|').some(w=>t.includes(w.trim().toLowerCase()))}
function hrScore(text,idx){
 const raw=String(text||'').trim(),q=HR[idx==null?hrI:idx];
 if(!raw)return{empty:true,total:0};
 const words=raw.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g)||[],wc=words.length;
 const sents=raw.split(/[.!?]+/).map(x=>x.trim()).filter(x=>/[A-Za-z]/.test(x)),sc=sents.length;
 const uniq=new Set(words.map(w=>w.toLowerCase())).size,uniqRatio=wc?uniq/wc:0;
 const cjk=(raw.match(/[\u4e00-\u9fff]/g)||[]).length;
 let len=wc<10?2:wc<25?6:wc<40?11:wc<60?16:wc<=120?20:wc<=180?17:13;
 if(sc>=4&&wc>=40)len=Math.min(20,len+1); if(sc<=1&&wc>=40)len-=4;
 if(uniqRatio<0.4&&wc>30)len=Math.max(0,len-5);
 const keyHit=q.k.map(g=>hrHas(raw,g[2])),keyScore=Math.round(25*keyHit.filter(Boolean).length/q.k.length);
 const lower=raw.toLowerCase(),head=lower.slice(0,Math.max(80,raw.length*0.3)),tail=lower.slice(-Math.max(80,raw.length*0.35));
 const structParts=[
  /^(hello|hi|good morning|good afternoon|my name|i am|i'm|first|yes|thank you)/i.test(raw)||hrHas(head,'my name|i am|hello'),
  hrHas(lower,'experience|worked|taught|volunteer|last summer|last year|when i|helped|coach'),
  hrHas(lower,'skill|teach|can lead|good at|responsible|patient|energetic|reliable|team'),
  hrHas(tail,'thank|excited|look forward|hope|happy to|ready|question')];
 const structScore=structParts.filter(Boolean).length*5;
 let gram=15;const gramNotes=[];
 if(!/^[A-Z]/.test(raw)){gram-=3;gramNotes.push(['句首要大写','Capitalize the first letter'])}
 if(!/[.!?]["')\]]?$/.test(raw)){gram-=3;gramNotes.push(['结尾加句号','End with a period'])}
 const capOk=sents.filter(x=>/^[A-Z]/.test(x)).length;
 if(sc>1&&capOk<sc){gram-=Math.min(4,sc-capOk);gramNotes.push(['每句首字母大写','Capitalize every sentence'])}
 const errs=[[/\bi\s+(am|can|want|like|have|will)\b/,['“I”要大写','Capitalize “I”']],[/\b(i is|he don't|she don't|they is|we is)\b/i,['主谓一致错误','Subject-verb agreement error']],[/\b(childs|peoples|informations|advices)\b/i,['名词复数错误','Plural noun error']],[/\b(dont|cant|wont|isnt|didnt)\b/i,['缩写要加撇号 don\'t/can\'t','Use apostrophes: don\'t / can\'t']],[/\b(alot|more better|very like|i am agree)\b/i,['常见表达错误','Common expression error']],[/\b(go|come|work) to (camp|america|the united states) yesterday\b/i,['过去时间要用过去式','Use past tense with “yesterday”']]];
 errs.forEach(([re,note])=>{if(re.test(raw)){gram-=2;gramNotes.push(note)}});
 if(cjk>5){gram-=5;gramNotes.push(['请用英文回答，不要夹中文','Answer in English, avoid Chinese'])}
 if(uniqRatio<0.4&&wc>30)gramNotes.push(['重复词太多，像堆关键词','Too much repetition — sounds like keyword stuffing']);
 gram=Math.max(0,gram);
 const pointHit=q.p.map(g=>hrHas(raw,g[2])),pointScore=Math.round(20*pointHit.filter(Boolean).length/q.p.length);
 let total=Math.max(0,Math.min(100,len+keyScore+structScore+gram+pointScore));
 if(wc<15)total=Math.min(total,45);else if(wc<25)total=Math.min(total,65);else if(wc<40)total=Math.min(total,82);
 const grade=total>=90?'A':total>=80?'B':total>=70?'C':total>=60?'D':'E';
 return{empty:false,total,grade,wc,sc,uniqRatio,cjk,
  parts:[{label:['篇幅/句数','Length & sentences'],score:len,max:20,note:[wc+' 词 / '+sc+' 句（建议 60-120 词、4-7 句）',wc+' words / '+sc+' sentences (aim 60-120 words, 4-7 sentences)']},
   {label:['答到问题关键词','On-topic keywords'],score:keyScore,max:25,note:[keyHit.map((v,i)=>(v?'✓ ':'✗ ')+q.k[i][0]).join('；'),keyHit.map((v,i)=>(v?'✓ ':'✗ ')+q.k[i][1]).join('; ')]},
   {label:['结构','Structure'],score:structScore,max:20,note:[['开头','经历','技能/优势','结尾'].map((x,i)=>(structParts[i]?'✓ ':'✗ ')+x).join('；'),['Opening','Experience','Skills/strengths','Closing'].map((x,i)=>(structParts[i]?'✓ ':'✗ ')+x).join('; ')]},
   {label:['英文语法粗检','Grammar check'],score:gram,max:15,note:gramNotes.length?[gramNotes.map(x=>x[0]).join('；'),gramNotes.map(x=>x[1]).join('; ')]:['大小写/句号/常见错误未发现明显问题','No obvious capitalization/punctuation/common errors']},
   {label:['参考要点覆盖','Sample-point coverage'],score:pointScore,max:20,note:[pointHit.map((v,i)=>(v?'✓ ':'✗ ')+q.p[i][0]).join('；'),pointHit.map((v,i)=>(v?'✓ ':'✗ ')+q.p[i][1]).join('; ')]}],
  missingKeys:q.k.filter((g,i)=>!keyHit[i]),missingPoints:q.p.filter((g,i)=>!pointHit[i]),structParts,q};
}
function hrShow(){if(!$('hrQ'))return;$('hrQ').textContent='Q'+(hrI+1)+'/'+HR.length+': '+HR[hrI].q;
 if($('hrHintOut'))$('hrHintOut').textContent='';if($('hrScoreOut'))$('hrScoreOut').innerHTML='';hrLast=null;}
function hrNext(){hrI=(hrI+1)%HR.length;if($('hrA'))$('hrA').value='';hrShow();if($('hrA'))$('hrA').focus();}
function hrHint(){if($('hrHintOut'))$('hrHintOut').innerHTML='<b>'+hrT('参考答法','Sample answer')+':</b> '+esc(HR[hrI].s)+'<br><span class="muted">'+esc(hrT(HR[hrI].h,HR[hrI].he))+'</span>';}
function hrRender(r){
 const out=$('hrScoreOut');if(!out)return;
 if(r.empty){out.innerHTML='<p style="color:#dc2626;font-weight:700">'+hrT('先用英文写几句再提交，空答不打分。','Write a few sentences in English first — empty answers are not scored.')+'</p>';return;}
 const en=hrLang()==='en',gradeTxt={A:en?'Excellent':'优秀',B:en?'Good':'良好',C:en?'Pass':'合格',D:en?'Needs work':'待提高',E:en?'Practice more':'重练'}[r.grade];
 const tips=[];
 if(r.wc<60)tips.push(en?'Add more detail: aim for 60-120 words with a concrete example.':'再写具体点：60-120 词，加一个真实例子。');
 if(r.wc>140)tips.push(en?'Trim it: interview answers work best under ~120 words.':'太长了，面试回答压到 120 词左右。');
 r.missingKeys.forEach(g=>tips.push((en?'Cover: ':'补上：')+(en?g[1]:g[0])));
 if(!r.structParts[1])tips.push(en?'Add a past experience (last summer / I taught / I volunteered...).':'加一段过去经历（last summer / I taught / I volunteered…）。');
 if(!r.structParts[3])tips.push(en?'End politely: “Thank you” / “I look forward to...”.':'结尾礼貌收束：Thank you / I look forward to…。');
 if(!tips.length)tips.push(en?'Strong answer — practice saying it out loud in 45-60 seconds.':'答得很好，练到能 45-60 秒流畅说出来。');
 out.innerHTML='<div style="border:2px solid currentColor;border-radius:14px;padding:12px;margin:10px 0">'
 +'<div style="font-size:28px;font-weight:800">'+r.total+' / 100 <span style="font-size:16px">'+r.grade+' · '+gradeTxt+'</span></div>'
 +'<div style="height:10px;background:rgba(127,127,127,.25);border-radius:99px;overflow:hidden;margin:8px 0"><div style="height:100%;width:'+r.total+'%;background:'+(r.total>=80?'#22c55e':r.total>=60?'#f7b500':'#dc2626')+'"></div></div>'
 +r.parts.map(x=>'<p style="margin:6px 0"><b>'+esc(en?x.label[1]:x.label[0])+' '+x.score+'/'+x.max+'</b><br><span class="muted">'+esc(en?x.note[1]:x.note[0])+'</span></p>').join('')
 +'<p style="margin:8px 0"><b>'+(en?'Improve next':'改进建议')+':</b></p><ul style="margin:4px 0 4px 18px">'+tips.slice(0,5).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'
 +'<p style="margin:8px 0"><b>'+(en?'Sample answer':'参考答法')+':</b> '+esc(r.q.s)+'</p></div>';
}
function hrSubmit(){const r=hrScore($('hrA')?$('hrA').value:'',hrI);hrLast=r;hrRender(r);
 if(r.empty&&$('hrA'))$('hrA').focus();}
if($('hrQ'))hrShow();
if($('langBtn'))$('langBtn').addEventListener('click',()=>setTimeout(()=>{if(hrLast)hrRender(hrLast);if($('hrHintOut')&&$('hrHintOut').textContent)hrHint();},80));
/*HR-SCORE-END*/

async function loadAdmin(){if(!$('adminOut'))return;
 if(!me||!me.isAdmin){$('adminOut').textContent='只有管理员能看。';return;}
 try{
  const [stats,users]=await Promise.all([api('/api/admin/stats'),api('/api/admin/users')]);
  $('adminOut').innerHTML=`<div class="grid"><div class="card"><h3>用户 ${stats.users}</h3></div><div class="card"><h3>申请 ${stats.applications}</h3><p>${stats.byStatus.map(s=>esc(s.status)+' '+s.c).join(' · ')}</p></div></div>
  <div class="card"><h3>用户列表</h3><table><tr><th>用户名</th><th>邮箱</th><th>注册时间</th></tr>
  ${users.users.map(u=>`<tr><td>${esc(u.username)}</td><td>${esc(u.email)}</td><td>${new Date(u.created_at*1000).toLocaleDateString()}</td></tr>`).join('')}</table></div>`;
  $('adminJson').value=JSON.stringify($('adminKey').value==='sponsors'?SPONSORS:CAMPS,null,2);
 }catch(e){$('adminOut').textContent=e.message;}
}
async function adminSave(ev){
 const done=busy(ev&&ev.target,'保存中…');
 try{const data=JSON.parse($('adminJson').value);
  await api('/api/admin/'+$('adminKey').value,{method:'POST',body:{data}});
  if($('adminKey').value==='sponsors'){SPONSORS=data;renderSponsors();}
  if($('adminKey').value==='camps'){CAMPS=data;fillFilters();renderCamps();}
  $('adminMsg').textContent='已保存。';
 }catch(e){$('adminMsg').textContent=e.message;}finally{done();}
}
(async()=>{
 fillFilters();renderCamps();renderSponsors();renderAuth();loadApps();loadFavs();
 const hp=location.hash.slice(1);if(hp&&PAGE_FILE[hp]&&PAGE_FILE[hp]!==curFile()){location.replace(PAGE_FILE[hp]+'#'+hp);return;}
if(hp&&$('page-'+hp)){const el=$('page-'+hp);setTimeout(()=>el.scrollIntoView(),50);if(hp==='admin')loadAdmin();}
const qs=new URLSearchParams(location.search);
if($('q')&&qs.get('q'))$('q').value=qs.get('q');
if($('fKind')&&qs.get('kind'))$('fKind').value=qs.get('kind');
if($('fState')&&qs.get('state'))$('fState').value=qs.get('state');
if($('campList'))renderCamps();
if($('mKind')&&qs.get('kind')){$('mKind').value=qs.get('kind');if(qs.get('skills'))$('mSkills').value=qs.get('skills');doMatch();}
 try{const d=await api('/api/data');
  if(Array.isArray(d.data.sponsors)&&d.data.sponsors.length){SPONSORS=d.data.sponsors;renderSponsors();}
  if(Array.isArray(d.data.camps)&&d.data.camps.length){CAMPS=d.data.camps;if($('fState')){$('fState').innerHTML='<option value="">全部州</option>';$('fSkill').innerHTML='<option value="">全部技能</option>';}fillFilters();renderCamps();}
 }catch(e){}
 if(token){try{me=(await api('/api/me')).user;localStorage.setItem('camp_user',JSON.stringify(me));renderAuth();loadFavs();}catch(e){}}
})();


document.body.style.setProperty('--wm','1');
(function(){const st='美国 ALABAMA 阿拉巴马 · ALASKA 阿拉斯加 · ARIZONA 亚利桑那 · ARKANSAS 阿肯色 · CALIFORNIA 加利福尼亚 · COLORADO 科罗拉多 · CONNECTICUT 康涅狄格 · DELAWARE 特拉华 · FLORIDA 佛罗里达 · GEORGIA 佐治亚 · HAWAII 夏威夷 · IDAHO 爱达荷 · ILLINOIS 伊利诺伊 · INDIANA 印第安纳 · IOWA 艾奥瓦 · KANSAS 堪萨斯 · KENTUCKY 肯塔基 · LOUISIANA 路易斯安那 · MAINE 缅因 · MARYLAND 马里兰 · MASSACHUSETTS 马萨诸塞 · MICHIGAN 密歇根 · MINNESOTA 明尼苏达 · MISSISSIPPI 密西西比 · MISSOURI 密苏里 · MONTANA 蒙大拿 · NEBRASKA 内布拉斯加 · NEVADA 内华达 · NEW HAMPSHIRE 新罕布什尔 · NEW JERSEY 新泽西 · NEW MEXICO 新墨西哥 · NEW YORK 纽约 · NORTH CAROLINA 北卡罗来纳 · NORTH DAKOTA 北达科他 · OHIO 俄亥俄 · OKLAHOMA 俄克拉荷马 · OREGON 俄勒冈 · PENNSYLVANIA 宾夕法尼亚 · RHODE ISLAND 罗德岛 · SOUTH CAROLINA 南卡罗来纳 · SOUTH DAKOTA 南达科他 · TENNESSEE 田纳西 · TEXAS 得克萨斯 · UTAH 犹他 · VERMONT 佛蒙特 · VIRGINIA 弗吉尼亚 · WASHINGTON 华盛顿 · WEST VIRGINIA 西弗吉尼亚 · WISCONSIN 威斯康星 · WYOMING 怀俄明 · ';const el=document.createElement('div');el.textContent=(st.repeat(6));el.style.cssText='position:fixed;inset:-25%;z-index:0;pointer-events:none;transform:rotate(-12deg);opacity:.05;font-size:24px;font-weight:800;line-height:2.1;color:#333;overflow:hidden';document.body.prepend(el);})();
function homeSearch(){location.href='find.html?q='+encodeURIComponent($('homeQ').value.trim());}
let diagSel=new Set();
(function(){if(!$('diagSkills'))return;const skills=[...new Set(CAMPS.flatMap(c=>c.skills))];
$('diagSkills').innerHTML=skills.map(s=>`<button class="chip" onclick="diagChip(this,'${s}')">${s}</button>`).join('');
[...new Set(CAMPS.map(c=>c.state))].forEach(s=>$('diagState').innerHTML+=`<option>${s}</option>`);})();
function diagChip(btn,s){if(diagSel.has(s)){diagSel.delete(s);btn.classList.remove('on');}
else{if(diagSel.size>=3){alert('最多选3个技能');return;}diagSel.add(s);btn.classList.add('on');}}
function diagGo(){const kind=$('diagKind').value,st=$('diagState').value,skills=[...diagSel];
const scored=CAMPS.filter(c=>c.kind===kind&&(!st||c.state===st)).map(c=>({c,score:c.skills.filter(x=>skills.includes(x)).length})).sort((a,b)=>b.score-a.score);
$('diagOut').innerHTML='<h3>为你推荐</h3>'+(scored.length?scored.map(({c,score})=>`<p>${score?'⭐'.repeat(score):'·'} ${esc(c.name)}（${esc(c.state)}）</p>`).join(''):'<p>这个组合暂无条目，换个州试试。</p>')
+'<button class="btn yellow" onclick="diagToFind()">去找营地看全部 →</button> <button class="btn" onclick="diagToMatch()">打开智能匹配</button>';}
function diagToFind(){location.href='find.html?kind='+$('diagKind').value+'&state='+encodeURIComponent($('diagState').value)+'&q='+encodeURIComponent([...diagSel][0]||'');}
function diagToMatch(){location.href='match.html?kind='+$('diagKind').value+'&skills='+encodeURIComponent([...diagSel].join(','));}
if($('stats'))new IntersectionObserver((es,obs)=>{es.forEach(e=>{if(!e.isIntersecting)return;obs.disconnect();
document.querySelectorAll('#stats [data-count]').forEach(b=>{const end=+b.dataset.count;let cur=0;const t=setInterval(()=>{cur++;b.textContent=cur;if(cur>=end)clearInterval(t);},90);});});},{threshold:.3}).observe($('stats'));
(function(){const cv=$('flagCanvas');if(!cv)return;const ctx=cv.getContext('2d');const cols=38,rows=26,cw=cv.width/cols,ch=cv.height/rows;let phase=0;
function draw(){ctx.clearRect(0,0,cv.width,cv.height);
for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){let col;
if(x<15&&y<14)col='#1e3a8a';else col=(Math.floor(y/2)%2===0)?'#dc2626':'#cbd5e1';
const wave=Math.sin((x/cols)*Math.PI*2+phase)*3;
ctx.fillStyle=col;ctx.beginPath();ctx.arc(x*cw+cw/2,y*ch+ch/2+wave,Math.min(cw,ch)*.38,0,7);ctx.fill();
if(x<15&&y<14&&(x+y)%3===0){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x*cw+cw/2,y*ch+ch/2+wave,2.4,0,7);ctx.fill();}}
phase+=.04;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(draw);}
draw();})();


(function(){
var D={"自己找营地，自己拿 Offer": "Find your own camp, get your own offer", "自己找营地，": "Find your own camp,", "自己拿 Offer": "get your own offer", "纯公益 · 免费": "Non-profit · Free", "纯公益免费": "free & non-profit", "纯公益": "Non-profit", "首页": "Home", "找营地/岗位": "Find Camps / Jobs", "找营地 / 岗位": "Find Camps / Jobs", "赞助商目录 · DIY 分类": "Sponsor Directory · DIY", "赞助商": "Sponsors", "智能匹配": "Smart Match", "我的申请": "My Applications", "我的收藏": "My Favorites", "收藏": "Save", "已收藏": "Saved", "取消收藏": "Remove", "还没收藏": "No favorites yet", "登录后收藏按账号保存，换设备也在。": "Favorites are saved to your account after login.", "工具箱": "Toolbox", "DIY指南": "DIY Guide", "DIY 全流程指南": "DIY Step-by-Step Guide", "费用明细": "Costs", "选岗避坑": "Avoid Pitfalls", "常见问题": "FAQ", "管理员面板": "Admin Panel", "管理员": "Admin", "登录 / 注册": "Log in / Sign up", "省掉中介匹配费": "Skip agency placement fees", "1分钟选营匹配诊断": "1-minute camp match check", "看哪些赞助商支持 DIY": "See DIY-friendly sponsors", "搜索": "Search", "数据源": "Data sources", "赞助商收录（家）": "Sponsors listed", "官网明示支持 DIY（家）": "Officially DIY-friendly", "营地/岗位条目（示例已标注）": "Camp/job listings (samples marked)", "功能页面与工具": "Pages & tools", "第1步：选你的技能（最多3个）": "Step 1: Pick your skills (max 3)", "第2步：选偏好": "Step 2: Preferences", "第3步：出推荐结果": "Step 3: Get recommendations", "SWT 岗位": "SWT Jobs", "全部州": "All states", "全部类别": "All types", "全部技能": "All skills", "全部": "All", "18+ 带孩子教活动，包食宿常见，整夏收入常见 $2000+。": "Ages 18+, lead kids' activities; room & board often included, $2000+ per summer is common.", "在读大学生，季节工 + 旅行，中国学生须入境前落实工作。": "For enrolled university students: seasonal work + travel; Chinese students must be pre-placed.", "DIY 三步，别搞反顺序": "DIY in 3 steps — in this order", "1. 自己投": "1. Apply yourself", "筛营地/岗位，发英文邮件+简历+视频，面试拿书面 offer。": "Filter camps/jobs, send email + resume + video, interview, get a written offer.", "2. 找 Sponsor": "2. Find a sponsor", "选接受 self-placement 的 sponsor，只买 sponsorship / DS-2019 / 保险。": "Pick a sponsor that accepts self-placement; buy only sponsorship / DS-2019 / insurance.", "3. 面签出发": "3. Visa interview & go", "SEVIS $35 + 签证费 $185，面签过后再订机票。项目后 30 天只能旅行。": "SEVIS $35 + visa fee $185; book flights after approval. 30 days of travel after the program, no work.", "本站不冒充 sponsor，不承诺下签或 placed。营地数据每天查、有变化才更新。": "We are not a sponsor and never promise a visa or placement. Data is checked daily and updated when it changes.", "选岗避坑：SWT 禁家政、需驾照、病人护理、纯佣金、夜班为主；先确认住宿和交通再签 offer。": "SWT bans: domestic work, driving jobs, patient care, commission-only, mainly night shifts. Confirm housing & transport before signing.", "✅ 支持 DIY": "✅ DIY-friendly", "只做全包": "Full-service only", "待核实": "To verify", "你想走哪条？": "Which path?", "SWT（在读大学生）": "SWT (enrolled students)", "技能/偏好（逗号分隔，如 游泳,篮球,酒店）": "Skills/preferences (comma separated)", "英语水平": "English level", "能日常交流": "Conversational", "流利": "Fluent", "一般": "Basic", "给我推荐": "Recommend for me", "想投": "Want to apply", "已投递": "Applied", "面试中": "Interviewing", "拿到Offer": "Offer received", "已拒/放弃": "Rejected / dropped", "新增申请": "Add application", "费用计算器（USD）": "Cost calculator (USD)", "Sponsor 费": "Sponsor fee", "机票": "Flights", "其他（体检/背景/零花）": "Other (medical/background/pocket money)", "SEVIS $35 + 签证 $185 固定计入。": "SEVIS $35 + visa $185 included.", "DIY 时间线清单": "DIY timeline", "9-12月：定类别，筛营地/岗位，备简历+自我介绍视频": "Sep–Dec: choose path, shortlist camps/jobs, prepare resume + intro video", "12-3月：投递面试，拿书面 offer": "Dec–Mar: apply, interview, get written offer", "拿 offer 后：找支持 DIY 的 sponsor，交材料等 DS-2019": "After offer: find a DIY-friendly sponsor, submit docs, wait for DS-2019", "交 SEVIS、填 DS-160、面签": "Pay SEVIS, fill DS-160, visa interview", "面签过：买机票、保险、背景调查/体检": "After approval: flights, insurance, background check/medical", "入境后向 sponsor 报到，SEVIS check-in": "Check in with sponsor after arrival (SEVIS)", "HR 模拟面试（英文）": "HR mock interview (English)", "提交打分": "Submit & score", "下一题": "Next question", "看参考答法": "See sample answer", "DIY 不是绕过 sponsor，而是": "DIY doesn't bypass the sponsor — you", "自己找营地/岗位拿 offer，再找接受 self-placement 的 sponsor 只买 sponsorship / DS-2019 / 保险": "find your own camp/job and offer, then buy only sponsorship / DS-2019 / insurance from a self-placement sponsor", "，省掉中介匹配费。J-1 必须通过美国国务院指定的 sponsor 才能申请，自己办不了 DS-2019。": ", skipping agency fees. J-1 requires a State Department-designated sponsor; you can't issue your own DS-2019.", "🏕️ Camp Counselor 适合谁": "🏕️ Who Camp Counselor fits", "18 岁以上，学生、青年工作者、教师或有专长者": "18+, students, youth workers, teachers or specialists", "在夏令营带孩子、教活动（游泳、球类、手工、音乐等）": "Lead kids and teach activities (swimming, sports, crafts, music…)", "最长 4 个月，须提前落实营地，过面试、推荐和背景调查": "Up to 4 months; camp secured in advance, interview, references, background check", "不能做厨房、保洁、行政——那是 support staff，走 SWT 类别": "No kitchen/cleaning/admin — that's support staff under SWT", "包食宿常见，工资与美国同岗相同，整夏收入常见 $2000+（机构口径）": "Room & board often included; same pay as US staff; $2000+/summer common", "🧳 SWT 适合谁": "🧳 Who SWT fits", "境外全日制在读大学生，至少读完一学期": "Full-time university students abroad, at least one semester done", "暑假季节性工作，最长 4 个月；中国学生须入境前落实工作（pre-placed）": "Summer seasonal work up to 4 months; Chinese students must be pre-placed", "工作须与美国人有接触，工资不低于当地/联邦最低工资较高者": "Job must involve contact with Americans; pay at least the higher of state/federal minimum wage", "营地厨房/维护/保洁等 support staff 也走 SWT，须在读大学生": "Camp support staff (kitchen/maintenance/cleaning) also goes via SWT, students only", "一步步来，别搞反顺序": "Step by step, in order", "定类别": "Choose your category", "先分清走 Camp Counselor 还是 SWT。身份不符合别硬凑：不是在读大学生走不了 SWT；只想做厨房保洁走不了 Counselor。": "Camp Counselor or SWT first. Not a student? No SWT. Only want kitchen/cleaning? Not Counselor.", "自己找营地 / 岗位": "Find your own camp / job", "Camp：按州、营地类型（住宿营、日营、体育/艺术/水上专项营等）、你的技能和日期筛。SWT：按岗位类型、时薪、工时、住宿、城市筛。用本站「找营地/岗位」和「智能匹配」先缩小范围，申请季前一年 9 月到次年 3 月为主，越早选择越多。": "Camp: filter by state, camp type, skills, dates. SWT: by job type, wage, hours, housing, city. Use Find + Smart Match here; season runs Sep–Mar, earlier = more choice.", "投递 + 面试拿 Offer": "Apply + interview for an offer", "发英文邮件 + 简历 + 自我介绍视频。营地/雇主面试通过后，拿到": "Send English email + resume + intro video. After passing the interview, get a", "书面 offer / 合同": "written offer / contract", "再往下走，口头答应不算。合同里确认工资、工时、食宿、起止日期。": "before moving on — verbal promises don't count. Confirm pay, hours, room & board, dates in the contract.", "选支持 DIY 的 Sponsor": "Pick a DIY-friendly sponsor", "拿着 offer 找接受 self-placement 的 sponsor，sponsor 会审核营地/雇主是否合规（job vetting），通过后发 DS-2019。用本站「赞助商」页筛选 ✅ 支持 DIY 的，一键联系确认当年费用和材料要求。": "Take your offer to a self-placement sponsor; they vet the camp/employer, then issue the DS-2019. Filter ✅ DIY-friendly sponsors here and contact them for current fees/docs.", "交 SEVIS 费 + 填 DS-160": "Pay SEVIS + DS-160", "拿到 DS-2019 后交 SEVIS 费（SWT / Camp Counselor 为 $35），填 DS-160，预约面签，签证费 $185。": "With DS-2019 in hand: SEVIS fee $35 (SWT/Camp), DS-160, book interview, visa fee $185.", "面签": "Visa interview", "带齐材料去使领馆面签，讲清项目内容、回国计划。面签结果由签证官决定，任何人承诺包过都是假的。": "Bring all documents; explain the program and your return plan. The officer decides — anyone promising approval is lying.", "出发前准备": "Before departure", "面签过后再订机票。买好保险（sponsor 一般要求或包含），做背景调查/体检（按营地和 sponsor 要求），入境不早于 DS-2019 开始前 30 天。": "Book flights only after approval. Insurance, background check/medical as required; enter no earlier than 30 days before DS-2019 start.", "入境报到 + 工作 + 旅行": "Arrive, work, travel", "入境后按 sponsor 要求报到、做 SEVIS check-in。项目结束后有 30 天 grace period 可以旅行，但不能工作。": "Check in with your sponsor on arrival. After the program: 30-day grace period for travel, no work.", "材料清单（参考，以 sponsor 要求为准）": "Document checklist (sponsor's list wins)", "护照（有效期覆盖项目期）": "Passport (valid through program)", "英文简历 + 自我介绍视频": "English resume + intro video", "营地/雇主书面 offer 或合同": "Written camp/employer offer or contract", "在读证明（SWT 必备）/ 学历或专长证明（Camp）": "Enrollment proof (SWT) / education or specialty proof (Camp)", "推荐信（Camp 常见要求）": "Reference letters (common for Camp)", "背景调查、体检报告（按要求）": "Background check, medical report (as required)", "DS-2019、SEVIS 缴费收据、DS-160 确认页、面签预约单": "DS-2019, SEVIS receipt, DS-160 confirmation, interview appointment", "保险单、机票行程（面签后订）": "Insurance policy, flight itinerary (book after approval)", "本站纯公益免费，不冒充 sponsor，不承诺下签或 placed。": "Non-profit and free. Not a sponsor; no visa/placement promises.", "以下为参考数字，": "Reference figures only,", "以 sponsor / 营地官网当年公布为准": "check the sponsor/camp's current official prices", "，投递前自行核实。用工具箱里的费用计算器可以按你的情况算总价。": ". Verify before applying; use the Toolbox calculator for your total.", "DIY vs 中介全包，怎么省": "DIY vs agency full-service", "项目": "Item", "DIY（自己找）": "DIY (self-found)", "中介全包": "Agency package", "找营地/岗位、面试": "Finding camp/job, interviews", "自己投递，免费": "Apply yourself, free", "中介匹配，费用含在总价里": "Agency matches, fee bundled", "Sponsor / DS-2019 / 保险": "Sponsor / DS-2019 / insurance", "只买 sponsorship，参考 $685 起（见赞助商页各家标价）": "Sponsorship only, from ~$685 (see sponsor page)", "含在总价里，明细常不拆开": "Bundled, rarely itemized", "SEVIS 费": "SEVIS fee", "$35，同左": "$35, same", "签证费": "Visa fee", "$185，同左": "$185, same", "自己订，参考 $900 上下浮动大": "Book yourself, ~$900, varies a lot", "自己订或代订": "Self or agency booked", "体检/背景调查/零花": "Medical/background/pocket money", "按实际，参考预留 $300": "Actual cost, budget ~$300", "按实际": "Actual cost", "总价感": "Total feel", "主要花在 sponsor+机票+官方费用": "Mostly sponsor + flights + official fees", "通常比 DIY 高出一截匹配/服务费": "Usually well above DIY by the matching/service fee", "💡 省钱点": "💡 Where you save", "省的是中介匹配费：营地/岗位自己找，sponsor 只买 sponsorship": "You save the agency matching fee: find the camp/job yourself, buy sponsorship only", "多比几家支持 DIY 的 sponsor，费用和包含项（保险、培训）差别不小": "Compare DIY-friendly sponsors — fees and inclusions (insurance, training) vary a lot", "机票面签过后再订，提前关注、避开旺季高价日期": "Book flights after visa approval; watch prices, avoid peak dates", "Camp 包食宿常见，项目期日常开销低": "Camp often includes room & board, so daily costs stay low", "⚠️ 别省错地方": "⚠️ Don't cut the wrong corners", "SEVIS $35、签证费 $185 是官方费用，省不了": "SEVIS $35 and visa $185 are official — no way around them", "保险必须符合 sponsor 要求，别买不符合的便宜保险": "Insurance must meet sponsor rules; cheap non-compliant plans don't count", "没拿到书面 offer、没过面签前，别交大额不可退的钱": "No big non-refundable payments before written offer + visa approval", "凡是承诺包 placed、包下签收费的，基本是坑": "Anyone charging for guaranteed placement/visa is a scam", "去费用计算器算我的总价 →": "Calculate my total →", "看各家 sponsor 标价 →": "See sponsor prices →", "🧳 SWT 岗位避坑": "🧳 SWT pitfalls", "禁区岗位别碰": "Banned jobs", ":家政、需驾照的工作、病人护理、纯佣金销售、以夜班为主的岗位，都不符合 SWT 规则": ": domestic work, driving, patient care, commission-only sales, mainly night shifts — all break SWT rules", "时薪看清": "Check the wage", ":不低于当地/联邦最低工资较高者；问清小费岗的保底和实际工时": ": at least the higher minimum wage; for tipped jobs ask the guaranteed base and real hours", "工时问清": "Check the hours", ":每周多少小时、旺季淡季差多少、加班怎么算；工时太少赚不回机票": ": hours/week, peak vs slow season, overtime; too few hours won't cover flights", "住宿先落实": "Lock housing first", ":雇主提供还是自己找、多少钱、离工作地多远、有没有押金；没住宿别签": ": employer-provided or DIY, cost, distance, deposit; no housing, no signing", "交通算进去": "Count transport", ":偏远地区没车寸步难行，确认班车/步行/骑行可行": ": remote areas need a car — confirm shuttle/walk/bike works", "押金合同": "Deposits & contract", ":任何押金、扣款、提前离职罚则都写进合同再签，口头承诺不算数": ": every deposit, deduction, early-leaving penalty in writing before signing", "第二份工作": "Second jobs", ":须经 sponsor 批准并符合规则，别私自打黑工": ": need sponsor approval and must follow rules — no unauthorized work", "🏕️ Camp 避坑": "🏕️ Camp pitfalls", "岗位对不对类": "Right category?", ":Counselor 是带孩子教活动；厨房/保洁/维护是 support staff 走 SWT，别被混着报": ": Counselor = kids + activities; kitchen/cleaning/maintenance = support staff via SWT", "工资食宿写清": "Pay & board in writing", ":整夏总工资、包不包食宿、休息日怎么安排、培训期算不算钱": ": total summer pay, room & board, days off, paid training?", "营地正规性": "Camp legitimacy", ":查营地官网、ACA 等公开信息；sponsor 审核不过的营地别硬上": ": check the camp's site and ACA info; if the sponsor won't vet it, walk away", "技能别夸大": "Don't oversell skills", ":救生员、马术等专项岗要真会，面试和上岗都会验": ": lifeguard/equestrian roles get tested at interview and on site", "日期对齐": "Dates must align", ":营地起止日期和你的假期、DS-2019 日期要对得上": ": camp dates vs your break and DS-2019 dates", "背景调查": "Background check", ":Camp 必做，材料提前备好，别拖到临出发": ": required for Camp; prepare documents early", "🚩 通用红旗": "🚩 Red flags", "没书面 offer 就催交钱": "Pressured to pay before a written offer", "承诺包下签、包 placed、包赚钱": "Guaranteed visa / placement / earnings", "工资明显高于同类岗位又说不清雇主是谁": "Pay far above similar jobs, employer unclear", "让你用旅游签先入境再说": "'Just enter on a tourist visa first'", "合同不给看、不给副本": "Contract hidden or no copy given", "拿不准就先问 sponsor 是否接受这个营地/岗位，确认后再交钱。": "Unsure? Ask the sponsor if they accept this camp/job before paying anything.", "能不能绕过 sponsor，自己申请 J-1？": "Can I skip the sponsor and apply for J-1 myself?", "不能。J-1 必须通过美国国务院指定的 sponsor，sponsor 审核后发 DS-2019，凭它交 SEVIS 费、面签。DIY 省的是中介匹配费，不是绕过 sponsor。本站不冒充 sponsor。": "No. J-1 requires a designated sponsor who vets you and issues the DS-2019 for SEVIS + interview. DIY saves agency fees, not the sponsor. We are not a sponsor.", "英语要多好？": "How good must my English be?", "能日常交流、面试能讲清自己就行，Camp 带孩子和 SWT 面对顾客都更看重敢开口。用工具箱的 HR 模拟面试练常见问题，提前准备自我介绍视频。": "Conversational is enough if you can present yourself; willingness to speak matters most. Practice with the HR mock interview and prep an intro video.", "年龄和身份有什么要求？": "Age / status requirements?", "Camp Counselor：18 岁以上，学生、青年工作者、教师或有专长者。SWT：境外全日制在读大学生，至少读完一学期，中国学生须入境前落实工作。两个类别最长都是 4 个月。": "Camp Counselor: 18+, student/youth worker/teacher/specialist. SWT: full-time student abroad, 1+ semester, Chinese students pre-placed. Both max 4 months.", "能赚多少钱？": "How much can I earn?", "Camp 包食宿常见，整夏收入常见 $2000+（机构口径，以合同为准）。SWT 工资不低于当地/联邦最低工资较高者，实际收入看时薪和工时。别信包赚钱的宣传，先算清费用明细页的总成本。": "Camp often includes room & board, $2000+/summer common (per contract). SWT pay ≥ higher minimum wage; actual income depends on wage × hours. Ignore earning guarantees — total your costs first.", "被拒签怎么办？": "What if my visa is refused?", "先看拒签原因，材料和回国约束力补强后再考虑重签。面签结果由签证官决定，本站不承诺下签。没过面签前别订不可退机票、别交大额不可退费用。": "Review the refusal reason, strengthen documents and home ties before reapplying. Officers decide; we promise nothing. No non-refundable bookings before approval.", "提前回国 / 中途退出行吗？": "Can I leave early?", "可以，但要提前通知 sponsor 和营地/雇主，按合同处理工资结算。擅自离岗、失联会影响 SEVIS 状态和以后签证。项目正常结束后有 30 天 grace period 旅行，不能工作。": "Yes, but notify sponsor and camp/employer in advance and settle pay per contract. Vanishing hurts SEVIS status and future visas. Normal end = 30-day travel grace, no work.", "212(e) 两年回国要求还适用吗？": "Does the 212(e) two-year rule still apply?", "2024-12-09 Skills List 更新把中国移除，因技能清单受约束的中国 J-1 大多不再受约束；政府资助、医学培训等仍可能受约束，以 DS-2019 和签证标注为准。": "The 2024-12-09 Skills List update removed China, so most Chinese J-1s are no longer subject via the list; government funding/medical training may still apply — check your DS-2019/visa.", "这个网站收费吗？": "Does this site charge?", "纯公益免费，不收费、不卖课、不收中介费。找营地、赞助商分类、匹配、申请管理、工具箱全部免费。费用只发生在你和 sponsor、官方、航空公司之间。": "Free and non-profit: no fees, courses, or agency charges. Everything here is free; costs are only between you, the sponsor, officials and airlines.", "什么时候开始准备？": "When should I start?", "申请季前一年 9 月到次年 3 月为主，6 月初前都可能 placed，越早选择越多。先定类别，再投递拿 offer，最后找 sponsor。": "Main season Sep–Mar before the summer; placement possible into early June. Earlier = more choice. Category first, offer second, sponsor last.", "看 DIY 全流程 →": "See the full DIY guide →", "找营地/岗位 →": "Find camps / jobs →", "加载中…": "Loading…", "改赞助商分类 / 营地数据": "Edit sponsor categories / camp data", "粘贴 JSON 数组保存到后端，保存后全站生效。": "Paste a JSON array; saving applies site-wide.", "保存": "Save", "· 纯公益免费，不收费、不卖课、不收中介费": "· Free & non-profit, no fees or courses", "联系：WhatsApp world.su · 邮箱": "Contact: WhatsApp world.su · Email", "本站不冒充 sponsor，不承诺下签或 placed；费用与政策以 sponsor / 营地官网为准，投递前请自行核实。": "Not a sponsor; no visa/placement promises. Fees & policies per sponsor/camp official sites — verify before applying.", "本站独立账号，用户名或邮箱登录，注册用邮箱验证码。": "Standalone account: log in with username or email; sign up with an email code.", "登录": "Log in", "注册": "Sign up", "找回密码": "Forgot password", "发码": "Send code", "重置密码": "Reset password", "快速搜营地/岗位名称，如 Virginia、酒店、游泳…": "Search camp/job, e.g. Virginia, hotel, swimming…", "搜名字/州/技能": "Search name/state/skill", "游泳, 篮球": "swimming, basketball", "营地/岗位/赞助商名字": "Camp/job/sponsor name", "备注": "Notes", "用英文写你的回答": "Write your answer in English", "用户名": "Username", "邮箱": "Email", "邮箱验证码": "Email code", "设密码（至少6位）": "Set password (6+ chars)", "密码": "Password", "新密码": "New password", "官网询价": "Ask on official site", "官网明示 Self-Placed Or Returnee Program": "Official Self-Placed / Returnee Program", "官网明示 Self Placement": "Official Self Placement", "约 €650": "~€650", "self-placement independent，营地需审核": "Self-placement; camp must be vetted", "Self-Placement 明示价": "Published self-placement price", "Self-placement，岗位需 vetting": "Self-placement; job vetting required", "self placement 须 sponsor 审核岗位住宿": "Self-placement; sponsor vets job & housing", "以全包匹配为主，未见 self-placement 说明": "Full-service matching; no self-placement mentioned", "待核实是否接受 self-placement": "Self-placement to verify", "Camp 示例 · 湖畔传统营": "Camp sample · Lakeside traditional", "Camp 示例 · 山地户外营": "Camp sample · Mountain outdoor", "Camp 示例 · 艺术营": "Camp sample · Arts", "SWT 示例 · 度假酒店前台": "SWT sample · Resort front desk", "SWT 示例 · 游乐园运营": "SWT sample · Theme park ops", "SWT 示例 · 营地 Support Staff": "SWT sample · Camp support staff", "游泳": "Swimming", "篮球": "Basketball", "徒步": "Hiking", "攀岩": "Climbing", "音乐": "Music", "美术": "Arts & crafts", "酒店": "Hotel", "英语": "English", "厨房": "Kitchen", "维护": "Maintenance", "零售": "Retail", "整夏 $2000+": "$2000+ / summer", "时薪面议": "Wage negotiable", "包食宿常见": "Room & board often included", "示例数据，投递前去营地官网核实": "Sample data — verify on the camp's site", "示例数据": "Sample data", "示例岗位类型，确认住宿交通": "Sample job type — confirm housing & transport", "示例岗位类型": "Sample job type", "示例：support 走 SWT，须在读大学生": "Sample: support staff via SWT, students only", "没找到符合的营地/岗位": "No matching camps/jobs", "换个州或技能试试，或者清除筛选看全部。": "Try another state/skill, or clear filters.", "清除筛选": "Clear filters", "这个组合下没有赞助商": "No sponsors for this combo", "清除筛选看全部": "Clear filters to see all", "家。": ".", "支持 DIY 的赞助商": "DIY-friendly sponsors", "截止": "Deadline", "状态": "Status", "删除": "Delete", "还没有申请": "No applications yet", "去找营地/岗位或赞助商，点「加入申请」加第一条。": "Find a camp/job or sponsor and add your first application.", "去找营地/岗位": "Find camps / jobs", "先填营地/岗位/赞助商名字": "Enter a camp/job/sponsor name first", "保存中…": "Saving…", "总计约": "Total ~", "简短：学校/专业、技能、带孩子或服务经验、为什么来美国营地。": "Brief: school/major, skills, kids/service experience, why a US camp.", "讲具体经历和热爱，别只说想旅游。": "Specific experience and passion, not just travel.", "先倾听安抚、陪伴活动、必要时找主管。": "Listen, comfort, join activities, escalate to a supervisor if needed.", "列 2-3 个能带活动的技能，举例。": "List 2–3 activities you can lead, with examples.", "参考：": "Sample: ", "只有管理员能看。": "Admins only.", "已保存。": "Saved.", "当前显示": "Showing", "条（共": "of", "条，示例数据已标注）": "total, samples marked)", "共": "Total", "家，其中": "sponsors,", "家官网明示支持 DIY。当前显示": "officially DIY-friendly. Showing", "家": "sponsors", "加入申请": "Add to applications", "一键联系": "Contact", "官网申请": "Official site", "复制邮件模板": "Copy email template", "想去美国营地吗？先做 1 分钟选营诊断吧 🏕️": "Want a US camp? Try the 1-minute match check 🏕️", "自己找营地、自己拿 Offer，省掉中介匹配费！": "Find your own camp & offer — skip agency fees!", "赞助商分好了：支持 DIY 的在绿色标签里哦": "Sponsors sorted: DIY-friendly ones wear the green badge", "SWT 选岗先看避坑页，别踩押金和工时的坑": "Check SWT pitfalls first — deposits and hours bite", "拿到 Offer 后找支持 DIY 的 sponsor 办 DS-2019": "After your offer, a DIY-friendly sponsor issues the DS-2019", "纯公益免费，放心用，有问题点页脚联系方式": "Free & non-profit — contact in the footer", "技能选得准，匹配才准，游泳篮球都算数！": "Pick skills well and matches get sharp — swimming & basketball count!", "上一张": "Previous", "下一张": "Next", "像素点阵美国国旗": "Pixel US flag", "美国夏令营湖边小木屋与独木舟": "US summer camp lake cabin and canoe", "营员夜晚围篝火": "Campers around a campfire", "Camp Counselor 带营员户外活动": "Camp counselor leading outdoor activity", "SWT 度假酒店泳池岗位": "SWT resort pool job", "SWT 游乐园过山车": "SWT theme park coaster"},keys=Object.keys(D).sort(function(a,b){return b.length-a.length});
var lang=new URLSearchParams(location.search).get('lang')||localStorage.getItem('camp-lang')||((navigator.languages&&navigator.languages[0]||navigator.language||'zh').toLowerCase().indexOf('zh')===0?'zh':'en');
var orig=new WeakMap(),origAttr=new WeakMap();
function tr(t){if(lang==='zh')return t;var out=t;for(var i=0;i<keys.length;i++){if(out.indexOf(keys[i])>-1)out=out.split(keys[i]).join(D[keys[i]])}return out}
function walk(root){var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);var n;while(n=w.nextNode()){if(n.parentElement&&/SCRIPT|STYLE/.test(n.parentElement.tagName))continue;if(!orig.has(n))orig.set(n,n.nodeValue);var v=lang==='zh'?orig.get(n):tr(orig.get(n));if(n.nodeValue!==v)n.nodeValue=v}
 document.querySelectorAll('[placeholder],[aria-label],[alt]').forEach(function(e){if(!origAttr.has(e))origAttr.set(e,{p:e.getAttribute('placeholder'),a:e.getAttribute('aria-label'),alt:e.getAttribute('alt')});var o=origAttr.get(e);[['placeholder',o.p],['aria-label',o.a],['alt',o.alt]].forEach(function(x){if(x[1]!=null)e.setAttribute(x[0],lang==='zh'?x[1]:tr(x[1]))})});
 document.title=lang==='zh'?'Camp SWT DIY · 自己找营地，自己拿 Offer':'Camp SWT DIY · Find your own camp, get your own offer';
 document.documentElement.lang=lang==='zh'?'zh-CN':'en';
 var b=document.getElementById('langBtn');if(b)b.textContent=lang==='zh'?'EN':'中文';}
window.__campLang=function(){return lang};
document.addEventListener('DOMContentLoaded',function(){walk(document.body);
 document.getElementById('langBtn').onclick=function(){lang=lang==='zh'?'en':'zh';localStorage.setItem('camp-lang',lang);walk(document.body)};
 var busy=false;new MutationObserver(function(){if(busy||lang==='zh')return;busy=true;setTimeout(function(){walk(document.body);busy=false},60)}).observe(document.body,{childList:true,subtree:true,characterData:true});
 // theme
 var mq=matchMedia('(prefers-color-scheme: dark)');
 function applyTheme(){var t=new URLSearchParams(location.search).get('theme')||localStorage.getItem('camp-theme')||(mq.matches?'dark':'light');document.documentElement.dataset.theme=t;var b=document.getElementById('themeBtn');if(b)b.textContent=t==='dark'?'☀️':'🌙'}
 applyTheme();mq.addEventListener&&mq.addEventListener('change',function(){if(!localStorage.getItem('camp-theme'))applyTheme()});
 document.getElementById('themeBtn').onclick=function(){var t=document.documentElement.dataset.theme==='dark'?'light':'dark';localStorage.setItem('camp-theme',t);applyTheme()};
});
})();


window.live2dConfig={model:10,scale:1.0,x:0,y:0,position:'left',mobileHide:false,mobileBreakpoint:768,tools:['menu','comment','paper-plane','camera-retro','times'],drag:true,menu:{model:true,texture:true,parts:true,expression:true}};
setTimeout(function(){
  var ld=document.getElementById('live2d-loading');if(document.getElementById('waifu')&&(!ld||ld.classList.contains('hidden')))return;['waifu','live2d-loading','waifu-toggle'].forEach(function(id){var e=document.getElementById(id);if(e)e.remove()});
  var p='https://fastly.jsdelivr.net/npm/live2d-widgets@1.0.1/dist/';
  function load(u,t){return new Promise(function(r,j){var e=document.createElement(t==='css'?'link':'script');if(t==='css'){e.rel='stylesheet';e.href=u}else{e.type='module';e.src=u}e.onload=r;e.onerror=j;document.head.appendChild(e)})}
  var O=window.Image;window.Image=function(){var i=new O(...arguments);i.crossOrigin='anonymous';return i};window.Image.prototype=O.prototype;
  Promise.all([load(p+'waifu.css','css'),load(p+'waifu-tips.js','js')]).then(function(){
    initWidget({waifuPath:p+'waifu-tips.json',cdnPath:'https://fastly.jsdelivr.net/gh/fghrsh/live2d_api/',cubism2Path:p+'live2d.min.js',cubism5Path:'https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js',modelId:0,tools:['hitokoto','switch-model','switch-texture','photo','info','quit'],drag:true,showToggleAfterQuit:true,logLevel:'warn'});
  }).catch(function(){});
},12000);
// 气泡文案换 Camp/SWT 主题
(function(){var lines=['想去美国营地吗？先做 1 分钟选营诊断吧 🏕️','自己找营地、自己拿 Offer，省掉中介匹配费！','赞助商分好了：支持 DIY 的在绿色标签里哦','SWT 选岗先看避坑页，别踩押金和工时的坑','拿到 Offer 后找支持 DIY 的 sponsor 办 DS-2019','纯公益免费，放心用，有问题点页脚联系方式','技能选得准，匹配才准，游泳篮球都算数！'];var busy=false;
function fix(){var t=document.getElementById('waifu-tips');if(!t||busy)return;var txt=t.textContent.trim();if(!txt||lines.indexOf(txt)>-1)return;busy=true;t.textContent=lines[Math.floor(Math.random()*lines.length)];setTimeout(function(){busy=false},300)}
new MutationObserver(fix).observe(document.body,{childList:true,subtree:true,characterData:true});})();
// 滚动淡入
(function(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var els=document.querySelectorAll('.card,.stat,.diag,.hero,.quick');els.forEach(function(e){e.classList.add('reveal')});var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}})},{threshold:.08});els.forEach(function(e){io.observe(e)});setTimeout(function(){els.forEach(function(e){e.classList.add('in')})},2500)})();

/* 体验：页面切换淡出、滚动显现、列表骨架 */
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href');
if(/^[a-z]+\.html(#.*)?$/.test(h)&&!h.startsWith(curFile())){e.preventDefault();document.body.classList.add('leaving');setTimeout(()=>location.href=h,170);}});
(function(){const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}}),{threshold:.08});
document.querySelectorAll('.card,.stat,.diag').forEach(el=>{el.classList.add('reveal');io.observe(el);});
setTimeout(()=>document.querySelectorAll('.reveal').forEach(el=>el.classList.add('in')),2500);})();
['campList','sponsorList'].forEach(id=>{const el=document.getElementById(id);
if(el&&!el.children.length)el.innerHTML='<div class="skel"></div><div class="skel"></div><div class="skel"></div>';});

(function(){try{const q=JSON.parse(localStorage.getItem('camp_quickadd')||'null');if(q&&document.getElementById('aTitle')){document.getElementById('aTitle').value=q.title;document.getElementById('aKind').value=q.kind==='sponsor'?'sponsor':q.kind;localStorage.removeItem('camp_quickadd');}}catch(e){}})();

if(document.getElementById('adminOut')&&!(typeof me!=='undefined'&&me&&me.isAdmin))document.getElementById('adminOut').textContent='只有管理员能看。';

/* 收藏：登录后按账号存后端 D1，独立持久化 */
function favId(kind,key){return kind+'|'+key;}
function favBtn(kind,name){const on=FAVS.has(favId(kind,name));
 return `<button class="btn fav-btn${on?' on':''}" data-fav-kind="${kind}" data-fav-key="${esc(name)}" aria-pressed="${on}">${on?'★ 已收藏':'☆ 收藏'}</button>`;}
async function loadFavs(){
 if(me&&token){try{const d=await api('/api/favorites');FAVS=new Map((d.favorites||[]).map(f=>[favId(f.kind,f.item_key),f]));}catch(e){}}
 else FAVS=new Map();
 renderCamps();renderSponsors();renderFavList();
}
function renderFavList(){if(!$('favList'))return;
 if($('favHint'))$('favHint').textContent=me?'登录后收藏按账号保存，换设备也在。':'登录后收藏按账号保存，换设备也在。';
 const list=[...FAVS.values()];
 $('favList').innerHTML=!me?'<div class="empty"><h3>还没收藏</h3><p class="muted">登录后收藏按账号保存，换设备也在。</p><button class="btn primary" onclick="location.href=\'account.html\'">登录 / 注册</button></div>'
 :list.length?list.map(f=>`<div class="card"><div class="app-row"><b>${esc(f.title)}</b>
 <span class="badge">${f.kind==='sponsor'?'赞助商':f.kind==='camp'?'Camp Counselor':'SWT'}</span>
 ${f.meta?'<span class="muted">'+esc(f.meta)+'</span>':''}<span style="flex:1"></span>
 ${f.url?`<a class="btn primary" href="${esc(f.url)}" target="_blank" rel="noopener">官网申请 ↗</a>`:''}
 <button class="btn fav-btn on" data-fav-kind="${f.kind}" data-fav-key="${esc(f.item_key)}">★ 取消收藏</button></div></div>`).join('')
 :'<div class="empty"><h3>还没收藏</h3><p class="muted">去找营地/岗位或赞助商，点 ☆ 收藏。</p><button class="btn primary" onclick="go(\'find\')">去找营地/岗位</button></div>';
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-fav-kind]');if(!b)return;
 if(!me||!token){alert('登录后才能收藏，收藏按账号保存不会掉。');location.href='account.html';return;}
 const kind=b.dataset.favKind,key=b.dataset.favKey,id=favId(kind,key),was=FAVS.has(id);
 const item=kind==='sponsor'?SPONSORS.find(x=>x.name===key):CAMPS.find(x=>x.name===key);
 const fav={kind,item_key:key,title:key,url:item?item.url||'':'',meta:item?(kind==='sponsor'?item.fee:(item.state+' · '+item.pay)):''};
 if(was)FAVS.delete(id);else FAVS.set(id,fav);
 renderCamps();renderSponsors();renderFavList();
 try{await api('/api/favorites',{method:was?'DELETE':'POST',body:fav});}
 catch(err){if(was)FAVS.set(id,fav);else FAVS.delete(id);renderCamps();renderSponsors();renderFavList();alert(err.message);}
});

/* 导航：滚轮横滚+拖拽+左右箭头+溢出渐隐 */
(function(){const nav=$('nav');if(!nav)return;
 const mk=t=>{const b=document.createElement('button');b.className='nav-arrow';b.textContent=t;b.setAttribute('aria-label',t==='‹'?'向左':'向右');return b;};
 const L=mk('‹'),R=mk('›');nav.before(L);nav.after(R);
 const upd=()=>{const over=nav.scrollWidth>nav.clientWidth+4;
  nav.classList.toggle('no-overflow',!over);
  L.classList.toggle('show',over&&nav.scrollLeft>4);
  R.classList.toggle('show',over&&nav.scrollLeft<nav.scrollWidth-nav.clientWidth-4);};
 L.onclick=()=>nav.scrollBy({left:-220,behavior:'smooth'});
 R.onclick=()=>nav.scrollBy({left:220,behavior:'smooth'});
 nav.addEventListener('wheel',e=>{if(nav.scrollWidth>nav.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();nav.scrollLeft+=e.deltaY;}},{passive:false});
 let drag=null;
 nav.addEventListener('pointerdown',e=>{drag={x:e.clientX,l:nav.scrollLeft,moved:false};});
 addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>6)drag.moved=true;nav.scrollLeft=drag.l-dx;});
 addEventListener('pointerup',()=>{if(drag&&drag.moved){const kill=ev=>{ev.preventDefault();ev.stopPropagation();};nav.addEventListener('click',kill,{capture:true,once:true});}drag=null;});
 nav.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);
 const on=nav.querySelector('a.on');if(on&&on.offsetLeft+on.offsetWidth>nav.clientWidth)nav.scrollLeft=on.offsetLeft-40;
 upd();setTimeout(upd,300);
})();

;(function(){try{var m={sponsors:(typeof SPONSORS!=='undefined'?SPONSORS.length:null),diy:(typeof SPONSORS!=='undefined'?SPONSORS.filter(function(x){return x.diy==='diy'||/支持DIY|明示/.test(x.tag||'')}).length:null),camps:(typeof CAMPS!=='undefined'?CAMPS.length:null)};document.querySelectorAll('[data-stat]').forEach(function(el){var v=m[el.getAttribute('data-stat')];if(v!=null&&v>0)el.setAttribute('data-count',v)});}catch(e){}})();
