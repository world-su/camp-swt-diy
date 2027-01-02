/* 旧 hash 链接兼容：index.html#sponsors 等跳到对应真页面 */
(function(){var m={find:'find.html',sponsors:'sponsors.html',match:'match.html',apps:'applications.html',favs:'favorites.html',tools:'tools.html',guide:'guide.html',cost:'guide.html',pitfalls:'guide.html',faq:'guide.html',admin:'account.html'};
var h=location.hash.slice(1),cur=location.pathname.split('/').pop()||'index.html';
if(h==='admin'){if(cur!=='account.html'&&cur!=='account')location.replace('account.html');else history.replaceState(null,'',location.pathname+location.search);}
else if(m[h]&&m[h]!==cur)location.replace(m[h]+'#'+h);})();

/* 后端双地址：主域名国内可达，workers.dev 备用；网络失败才切换，HTTP 响应不重试 */
const API_BASES = ['https://api-camp.world-su.com', 'https://api-camp.world-vpn.ccwu.cc', 'https://camp-swt-api.sulink-su.workers.dev'];
let preferredApiBase = API_BASES[0];
const $=id=>document.getElementById(id);
function langNow(){try{return (window.__campLang&&window.__campLang())||new URLSearchParams(location.search).get('lang')||localStorage.getItem('camp-lang')||(((navigator.languages&&navigator.languages[0])||navigator.language||'zh').toLowerCase().indexOf('zh')===0?'zh':'en')}catch(e){return 'zh'}}
function tt(zh,en){return langNow()==='en'?en:zh}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}ta.remove();return ok}}
let FAVS=new Map();
let token=localStorage.getItem('camp_token')||'', me=null;
try{me=JSON.parse(localStorage.getItem('camp_user')||'null')}catch(e){}
const ADMIN_USERNAME='world.su';/* 与后端 worker ADMIN_USERS 一致；后端用户列表带 isAdmin 时以 isAdmin 为准 */
function isAdminUser(u){return !!u&&(u.isAdmin===true||u.username===ADMIN_USERNAME||(!!me&&u.id!=null&&me.id!=null&&String(u.id)===String(me.id)&&me.isAdmin===true));}

let SPONSORS=[{"diy": "diy", "fee": "官网询价", "kind": "both", "name": "A Cultural Exchange Service, Inc. (ACES)", "note": "官网SWT页明示Self-Placed Employment，可自找雇主和住房、经审核后只付sponsorship fee，未公布金额。", "url": "https://dealwithaces.com/participants/summer-work-travel/", "email": "info@dealwithaces.com", "contactUrl": "https://dealwithaces.com/contact-us/"}, {"diy": "unknown", "fee": "Camp项目$595（含$50申请费抵扣）；SWT官网询价", "kind": "both", "name": "Alliance Abroad Group Inc.", "note": "官网American Camp Crew页只写Camp Placement与$595 fee，未明示接受自带营地/雇主。", "url": "https://allianceabroad.com/programs/american-camp-crew/", "email": "support@allianceabroad.com", "contactUrl": "https://allianceabroad.com/contact/"}, {"diy": "diy", "fee": "官网询价（按国家定价；澳洲2027首次申请者AUD 99+300+450）", "kind": "both", "name": "American Institute For Foreign Study (AIFS / Camp America / Campower)", "note": "2027条款明示Direct Placements：注册前已secured placement并提交营地合同者可走direct placement。", "url": "https://www.campamerica.com/", "email": "swt@campamerica.com", "contactUrl": "https://www.campamerica.com/contact.asp"}, {"diy": "unknown", "fee": "官网询价", "kind": "both", "name": "American Work Experience (AWE)", "note": "官网SWT页只介绍项目与资格，未明示self-placement；第三方评论称有Self-Arranged Job但非官网证据，不采信。", "url": "https://aweusa.com/swt/", "email": "info@aweusa.com", "contactUrl": "https://aweusa.com/contact/"}, {"diy": "diy", "fee": "官网询价（2022官方费用表营地侧Pre-Placed费用$575、returnee $175，非当前申请者总价）", "kind": "both", "name": "Camp Counselors USA / CCUSA (含 Work Experience USA)", "note": "CCUSA官方费用文件列Pre-Placed Counselor，要求提交已签署的营地雇佣合同或Pre-placement Job Offer。", "url": "http://www.ccusa.com", "email": "camps@ccusa.com", "contactUrl": "https://ccusa.com/contact-us/"}, {"diy": "full", "fee": "$360（application and issuance fee，含sponsor fee与保险，由工资扣除或host site承担）", "kind": "both", "name": "CampGroup, LLC", "note": "官网只服务已被其自有overnight/day camp聘用的人并处理DS-2019，非面向任意外部营地的sponsor-only。", "url": "https://greatcampjobs.com/hired", "email": "info@greatcampjobs.com", "contactUrl": "https://greatcampjobs.com/"}, {"diy": "diy", "fee": "官网询价（地区价示例：EU early bird €449、澳洲AUD 599）", "kind": "both", "name": "CHI Camp Leaders / Cultural Homestay International", "note": "Camp Leaders官方帮助页明示direct placement适用于已经有美国夏令营job offer的人，纠正原full判断。", "url": "https://help.campleaders.com/getting-started/direct-placement?ref=browse", "email": "world@campleaders.com", "contactUrl": "https://www.campleaders.com/ww/about/contact-us"}, {"diy": "diy", "fee": "官网询价（2022营地侧direct placement fee $500+$35 SEVIS，申请者费用随国家/代表机构变化）", "kind": "both", "name": "CIEE, Inc.", "note": "CIEE host官方文件明示Direct Placement：首次参加者申请前自己找到camp position，纠正原unknown判断。", "url": "http://www.ciee.org/", "email": "contact@ciee.org", "contactUrl": "https://www.ciee.org/contact"}, {"diy": "unknown", "fee": "官网询价", "kind": "both", "name": "Cultural Exchange Network, Inc. (CENET)", "note": "官网有Camp与SWT项目、岗位列表和匹配服务，未查到self-placement明示或统一费用。", "url": "http://www.cenet.org", "email": "info@cenet.org", "contactUrl": "https://www.cenet.org/about"}, {"diy": "unknown", "fee": "官网询价", "kind": "both", "name": "ELEVATE CULTURAL EXCHANGE LLC", "note": "官网只写J-1 sponsorship、Program Placement与ongoing support，未明示self-placement或费用；国务院目录未列其网站，此为其自有官网。", "url": "https://www.elevateculturalexchange.com/", "email": "hello@elevateculturalexchange.com", "contactUrl": "https://www.elevateculturalexchange.com/"}, {"diy": "diy", "fee": "Self-Placement/Returning总program fee $685；Full Placement申请者$185+营地$1,400", "kind": "both", "name": "Global Educational Concepts, Inc. (GEC)", "note": "官网Camp USA页与费用页明示Self-Placement：已独立secured camp job、只需要J-1 sponsorship。", "url": "https://gecexchanges.com/camp-usa/for-counselors/program-fees/", "email": null, "contactUrl": "https://gecexchanges.com/ap/"}, {"diy": "diy", "fee": "官网询价（官网称总价含program fee+$35 SEVIS+$165 insurance，直接申请与经合作机构价格不同）", "kind": "both", "name": "InterExchange (Camp USA / Work Travel USA)", "note": "官网明示Camp三类Placement含Self Placement（申请前已收到营地offer），SWT host页亦明示Self Placement Program。", "url": "https://www.interexchange.org/programs/camp-usa/participant/resources/camp-usa-programs/", "email": "campusa@interexchange.org", "contactUrl": "https://www.interexchange.org/contact-us/"}, {"diy": "diy", "fee": "2026营地侧Pre-Placement费用$650+$35 SEVIS（First-Timer营地费用$1,750）", "kind": "both", "name": "International Exchange of North America, Inc. (IENA)", "note": "2026 Program Fees表列Pre-Placement Counselors；注意2025表曾取消Direct Placement，以2026表为准。", "url": "https://www.iena.org/wp-content/uploads/2025/09/2026-Program-Fees.pdf", "email": "info@iena.org", "contactUrl": "https://www.iena.org/contact/"}, {"diy": "diy", "fee": "官网询价（地区价示例：欧洲Independent Placement 2026 €650、returnee €550；澳洲Direct Placement AUD 599）", "kind": "both", "name": "International Training and Exchange, Inc. dba AmeriCamp / Intrax", "note": "Intrax Europe FAQ明示self-placement (independent)：自己找到营地，AmeriCamp审核并提供J-1 visa service。", "url": "https://www.intraxeurope.com/faq/camp-counselor-usa", "email": "info@intraxeurope.com", "contactUrl": "https://www.intraxeurope.com/faq/camp-counselor-usa"}, {"diy": "diy", "fee": "2027营地侧returnee/direct Camp Counselor fee $475（first-time营地$1,450）；申请者registration fee官网询价", "kind": "both", "name": "LifeTRAVELED, Inc.", "note": "官网写可有pre-arranged job（自己安排），host页定义direct participant为independently sources own camp job offer。", "url": "https://lifetraveled.org/participantace", "email": "camp@lifetraveled.org", "contactUrl": "https://lifetraveled.org/our-team-and-brand"}, {"diy": "diy", "fee": "官网询价（United Studies不向participants收program fee，费用付给本国机构）", "kind": "both", "name": "United Studies, Inc.", "note": "官网Camp页明示direct placement or returning counselors可直接与United Studies办理visa paperwork。", "url": "https://unitedstudies.org/programs/camps/", "email": "info@unitedstudies.org", "contactUrl": "https://unitedstudies.org/contact/"}, {"diy": "full", "fee": "官网询价", "kind": "camp", "name": "Concordia Language Villages", "note": "只见自有语言村岗位招聘并为国际申请者提供J-1 sponsorship，未见面向外部营地的sponsor-only。", "url": "http://www.concordialanguagevillages.org/work-at-the-villages", "email": "clv@cord.edu", "contactUrl": "https://www.concordialanguagevillages.org/contact-us/"}, {"diy": "unknown", "fee": "官网询价", "kind": "camp", "name": "ESF, INC.", "note": "官网以自有营地岗位为主，未查到J-1 self-placement或费用明示。", "url": "http://esfjobs.com", "email": "info@esfcamps.com", "contactUrl": "https://www.esfcamps.com/"}, {"diy": "full", "fee": "申请者participation fee $0（机票/签证等其他成本官网文件未完整明示）", "kind": "camp", "name": "Evangelical Lutheran Church in America (ELCA)", "note": "官方概览写必须由伙伴church body提名、ELCA做placement与sponsorship，申请表不公开。", "url": "https://www.elca.org/our-work/global-mission/international-leaders/international-camp-counselor-program", "email": "info@elca.org", "contactUrl": "https://www.elca.org/about/login-faq"}, {"diy": "unknown", "fee": "官网询价", "kind": "camp", "name": "JCC Association", "note": "官网只说明JCC网络营地依赖国际员工，未查到面向外部营地的self-placement或费用。", "url": "http://www.jcca.org/", "email": "jccassociation@jcca.org", "contactUrl": "https://jcca.org/contact/"}, {"diy": "unknown", "fee": "官网询价", "kind": "camp", "name": "Jewish Agency-American Section Inc.", "note": "存疑项：镜像名单列为Camp Counselor sponsor，但2026-12-30国务院目录抓取中只见Specialist、未见Camp行且目录未给官网，designation需复核。", "url": "https://www.state.gov/eca/exchange-vistor-program/j1-sponsor-directory/", "email": "PniyotTzibor@jafi.org", "contactUrl": "https://www.jewishagency.org/contact-us/"}, {"diy": "full", "fee": "官网询价", "kind": "camp", "name": "LPC-US Inc. / Luethi-Peterson Camps", "note": "官网是申请成为LPC自有营地counselor，未见外部营地sponsor-only路径。", "url": "https://www.luethipetersoncamps.org/apply-to-lpc/staff", "email": "Office@luethipetersoncamps.org", "contactUrl": "https://www.luethipetersoncamps.org/contact"}, {"diy": "unknown", "fee": "官网询价", "kind": "camp", "name": "National Ramah Commission, Inc.", "note": "Ramah营地体系使用国际员工，但未查到官网明示self-placement、sponsor-only或费用。", "url": "http://www.campramah.org/", "email": "info@campramah.org", "contactUrl": "https://www.campramah.org/contact-old"}, {"diy": "diy", "fee": "官网询价（官网列registration/SEVIS/使馆费等构成，未公布self-placed总价）", "kind": "camp", "name": "Odyssey International Camp", "note": "官网明示Self-Placed Or Returnee Program：已有host camp offer、需要Odyssey sponsorship取得DS-2019。", "url": "https://www.odc-camp.com/our-services", "email": "campinfo@odcinternational.com", "contactUrl": "https://www.odc-camp.com/contact-our-team"}, {"diy": "unknown", "fee": "官网询价", "kind": "camp", "name": "UNION FOR REFORM JUDAISM, YOUTH DIVISION (URJ)", "note": "URJ自有营地雇国际员工，但未查到官网明示self-placement或费用。", "url": "https://urj.org/", "email": "urj@urj.org", "contactUrl": "https://urj.org/contact-us"}, {"diy": "unknown", "fee": "官网询价", "kind": "camp", "name": "UNIWORLD LLC", "note": "官网只写Camp Counselor为Inquire first, apply by invitation；其社交账号宣传DIY track但官网未明示，按严格口径记unknown。", "url": "https://www.uniworldedu.org/", "email": null, "contactUrl": "https://www.uniworldedu.org/inquiry.html"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "American Exchange Organization, Inc. (AmerEx)", "note": "官网强调pre-qualified employer network与arranges placements，未明示self-placement也未明说禁止自带雇主。", "url": "http://www.amerex.org/", "email": null, "contactUrl": "https://amerex.org/"}, {"diy": "diy", "fee": "官网询价", "kind": "swt", "name": "American Journey Cultural Exchange (AJ1)", "note": "官网明示已secured own eligible SWT position的学生可联系AJ1讨论sponsorship，申请指南区分Full与Self-Placement。", "url": "https://aj1.us/j1-work-travel", "email": "Manager@AJ1.us", "contactUrl": "https://aj1.us/contact"}, {"diy": "diy", "fee": "官网询价", "kind": "swt", "name": "American Work Adventures, Inc. (AWA)", "note": "官网明示Full Placement与Self-Placement，后者为已identified own U.S. employer、AWA审核雇主与住房。", "url": "https://americanworkadventures.org/workandtravel/", "email": "info@workadventures.org", "contactUrl": "https://americanworkadventures.org/contact-us/"}, {"diy": "diy", "fee": "官网询价", "kind": "swt", "name": "ASSE Aspire, Inc.", "note": "官网文件（2020 rules/handbook）明示Self-Placed student需提交Self-Placed Job Offer form，文件较旧需确认现行政策。", "url": "http://www.aspireww.com/", "email": "info@aspireww.com", "contactUrl": "https://aspireww.com/"}, {"diy": "diy", "fee": "官网询价", "kind": "swt", "name": "CSB International, Inc.", "note": "官网明示三种placement options含Self-placement：independently找并secured job后提交signed job form审核。", "url": "https://www.csb-usa.com/partners", "email": "info@csb-usa.com", "contactUrl": "https://www.csb-usa.com/"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "Dynamic Global Exchange, Inc.", "note": "官网FAQ写费用由international cooperator说明，未明示self-placement。", "url": "http://www.dynamicglobalexchange.com", "email": "deb@dynamicglobalexchange.com", "contactUrl": "http://www.dynamicglobalexchange.com/intern-training/current-participants/faq"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "Educational Resource Development Trust (ERDT)", "note": "官网写申请者先找本国agents、岗位须pre-placed，未明示可自带雇主走self-placement。", "url": "https://erdtworkandtravel.org/i-would-like-to-join-the-work-travel-program", "email": "emily@erdtworkandtravel.org", "contactUrl": "https://erdtworkandtravel.org/contact"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "Foundation for Worldwide International Student Exchange (WISE Foundation)", "note": "官网SWT流程经overseas partners与雇主hiring，未明示self-placement。", "url": "https://wise.wisefoundation.com/work-travel-j1-program/", "email": "wise@wisefoundation.com", "contactUrl": "https://wise.wisefoundation.com/contact-wise/"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "GeoVisions, Inc", "note": "未查到SWT self-placement或费用明示，官网搜索结果以Teacher项目为主。", "url": "http://www.geovisions.com", "email": "info@geovisions.com", "contactUrl": "https://www.geovisions.com/journey/"}, {"diy": "diy", "fee": "官网询价", "kind": "swt", "name": "Greenheart Exchange", "note": "其Work and Travel费用透明表列Full Placement与Self-Placed Option（placement由participant或sending partner安排），官网亦提Self-Arranged Job Offer。", "url": "https://greenheartexchange.org/", "email": "workandtravel@greenheart.org", "contactUrl": "https://www.greenheartexchange.org/host/host-hire-seasonal-staff/"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "Greenwood Lake Gaelic Cultural Society, Inc.", "note": "Project Children面向爱尔兰学生的特定项目，未查到官网明示self-placement或统一费用。", "url": "http://www.projectchildreninterns.com/", "email": "info@projectchildreninterns.org", "contactUrl": "https://projectchildren.org/internships"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "ICCE, Inc.", "note": "官网self-arranged placement只明示于Intern/Trainee，SWT未明示，不外推。", "url": "http://www.icceusa.com", "email": "info@icceusa.com", "contactUrl": "https://www.icceusa.com/who-we-are/contact/"}, {"diy": "unknown", "fee": "官网询价（官网写具体金额联系本国代表）", "kind": "swt", "name": "International Cultural Exchange Organization Inc. (ICEO)", "note": "官网SWT页只写program fees联系home country representative，未明示self-placement。", "url": "https://iceoinc.org/program/usa-summer-work-travel-program/", "email": "info@iceoinc.org", "contactUrl": "https://iceoinc.org/contact/"}, {"diy": "unknown", "fee": "Work and Travel不可退application fee $250；program fee官网询价", "kind": "swt", "name": "International Educational Exchange, Inc. (IEE)", "note": "官网Payments页明示$250申请费及SEVIS $35另付，未明示self-placement。", "url": "http://ieexchanges.com/payments.html", "email": "info@ieexchanges.com", "contactUrl": "http://www.ieexchanges.com/contactus.html"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "Ireland Institute of Pittsburgh", "note": "官网SWT页写participants will secure a position并让联系Irish agent，未明确区分自带雇主路径。", "url": "https://www.iiofpitt.org/j-1-visa/j-1-summer-work-travel/", "email": "info@iiofpitt.org", "contactUrl": "https://www.iiofpitt.org/j-1-visa/"}, {"diy": "diy", "fee": "官网询价（官网写program fees vary from country to country，问本国partner agency）", "kind": "swt", "name": "Janus International Hospitality Student Exchange", "note": "官网FAQ明示Janus does offer a self-placed option，但不接受direct participant applications、须经partner agency。", "url": "https://www.janus-international.com/faq", "email": "student@janus-international.com", "contactUrl": "https://www.janus-international.com/contact"}, {"diy": "diy", "fee": "官网询价", "kind": "swt", "name": "Life Adventures, Inc.", "note": "官网明示You are welcome to secure your own employment，或由Life Adventures facilitate placement。", "url": "https://lifeadventures.us/j-1-summer-work-travel/", "email": "info@lifeadventures.us", "contactUrl": "https://lifeadventures.us/information-for-international-agents/"}, {"diy": "full", "fee": "官网询价（官网写联系本国cooperating office问价）", "kind": "swt", "name": "Spirit Cultural Exchange, Inc.", "note": "官网FAQ明示Spirit Cultural Exchange does not accept independent jobs or self-placements。", "url": "https://www.spiritexchange.com/j-1-work-and-travel-program-faq/", "email": "support@spiritexchange.com", "contactUrl": "https://www.spiritexchange.com/travel/work-travel-in-the-us/"}, {"diy": "unknown", "fee": "官网询价", "kind": "swt", "name": "United Work and Travel, a Division of APEI", "note": "官网self placement只明示于Trainee项目，SWT未明示，不外推。", "url": "https://unitedworkandtravel.com/bridgeusa-trainee/", "email": "service@unitedworkandtravel.com", "contactUrl": "https://unitedworkandtravel.com/blog/"}, {"diy": "full", "fee": "官网询价", "kind": "swt", "name": "Walt Disney Parks and Resorts, U.S., Inc.", "note": "只做Disney自有Cultural Exchange Program、岗位在Walt Disney World Resort，非任意雇主sponsor-only。", "url": "https://www.disneyinternationalprograms.com/", "email": null, "contactUrl": "https://support.disneyprograms.com/hc/en-us/requests/new?ticket_form_id=360000950471"}];
let CAMPS=[{"dates": "2027-06-18至2027-08-15（国际员工）", "kind": "camp", "name": "Camp Takajo", "note": "招住宿辅导员及专项教练，官网staff页列明2027国际员工到离日期", "pay": "官网询价", "skills": ["体育教练", "水上活动", "艺术", "网球"], "state": "Maine", "url": "https://www.camptakajo.com/staff/", "email": "info@camptakajo.com", "contactUrl": "https://www.camptakajo.com/staff/"}, {"dates": "", "kind": "camp", "name": "Camp Laurel", "note": "招体育、水岸、网球、探险等辅导员，来源官网jobs页", "pay": "官网询价", "skills": ["游泳", "网球", "户外探险", "马术", "艺术"], "state": "Maine", "url": "https://www.camplaurel.com/summer-camp-counselors-staff/jobs-at-camp/", "email": "staff@camplaurel.com", "contactUrl": "https://www.camplaurel.com/summer-camp-counselors-staff/jobs-at-camp/"}, {"dates": "", "kind": "camp", "name": "Camp Vega", "note": "女子营招200余名辅导员、专项教练及后勤，含食宿，来源官网staff页", "pay": "官网询价", "skills": ["帆船", "游泳", "网球", "滑水", "住宿辅导员"], "state": "Maine", "url": "https://campvega.com/staff/", "email": "info@campvega.com", "contactUrl": "https://campvega.com/staff/"}, {"dates": "2027-06-16至2027-08-14", "kind": "camp", "name": "Camp Walden", "note": "女子住宿营招活动辅导员，官网列明2027员工到离日期及食宿交通补贴", "pay": "官网询价", "skills": ["游泳", "足球", "舞蹈", "住宿辅导员"], "state": "Maine", "url": "https://campwalden.com/staff/work-at-walden/", "email": "walden@campwalden.com", "contactUrl": "https://campwalden.com/staff/work-at-walden/"}, {"dates": "", "kind": "camp", "name": "Camp Echo Lake", "note": "招250余名夏季员工，官网staff页说明申请及培训要求", "pay": "官网询价", "skills": ["住宿辅导员", "体育教练"], "state": "New York", "url": "https://campecholake.com/staff/", "email": "office@campecholake.com", "contactUrl": "https://campecholake.com/staff/"}, {"dates": "", "kind": "camp", "name": "Camp Greylock", "note": "男子住宿营招辅导员、专业教练及支持员工，来源官网staff页", "pay": "官网询价", "skills": ["住宿辅导员", "体育教练", "后勤支持"], "state": "Massachusetts", "url": "https://campgreylock.com/about-greylock/summer-camp-staff", "email": "info@campgreylock.com", "contactUrl": "https://campgreylock.com/about-greylock/summer-camp-staff"}, {"dates": "", "kind": "camp", "name": "Camp Jewell YMCA", "note": "YMCA住宿营招夏季及季节性员工，来源官网Work At Camp页", "pay": "官网询价", "skills": ["水岸活动", "绳索课程", "餐饮服务", "住宿辅导员"], "state": "Connecticut", "url": "https://campjewell.org/about/work-at-camp/", "email": "camp.jewell@ghymca.org", "contactUrl": "https://campjewell.org/about/work-at-camp/"}, {"dates": "", "kind": "camp", "name": "Camp Wayne for Girls", "note": "招专项辅导员，官网写明薪资范围、交通补贴及食宿", "pay": "$2,000-$2,200/季+食宿", "skills": ["篮球", "足球", "网球", "舞蹈", "烹饪"], "state": "Pennsylvania", "url": "https://www.campwaynegirls.com/work-at-camp/", "email": "info@campwaynegirls.com", "contactUrl": "https://www.campwaynegirls.com/work-at-camp/"}, {"dates": "2027-06-17至2027-08-14", "kind": "camp", "name": "Camp Wayne for Boys", "note": "官网列明2027辅导员到营及闭营日期，薪资因J-1需求而异", "pay": "官网询价", "skills": ["滑水", "救生员", "艺术", "摄影摄像"], "state": "Pennsylvania", "url": "https://www.campwayne.com/staff/dates-faqs/", "email": "info@campwayne.com", "contactUrl": "https://www.campwayne.com/staff/dates-faqs/"}, {"dates": "", "kind": "camp", "name": "Camp Starlight", "note": "招Bunk Specialist与Activity Specialist，来源官网staff FAQ", "pay": "官网询价", "skills": ["篮球", "游泳", "网球", "烹饪", "绳索攀岩"], "state": "Pennsylvania", "url": "https://www.campstarlight.com/starlight-staff/faqs.php", "email": "info@campstarlight.com", "contactUrl": "https://www.campstarlight.com/starlight-staff/faqs.php"}, {"dates": "", "kind": "camp", "name": "Camp Laurel South", "note": "招体育、水岸、网球、探险及运营员工，来源官网Jobs页", "pay": "官网询价", "skills": ["游泳", "滑水", "网球", "户外探险", "餐饮服务"], "state": "Maine", "url": "https://www.camplaurelsouth.com/summer-camp-counselors-staff/jobs-at-camp/", "email": "fun@camplaurelsouth.com", "contactUrl": "https://www.camplaurelsouth.com/summer-camp-counselors-staff/jobs-at-camp/"}, {"dates": "", "kind": "camp", "name": "Camp Fernwood", "note": "女子营招活动辅导员，官网称提供国际员工签证担保及食宿", "pay": "官网询价", "skills": ["艺术手工", "水上活动", "陆地运动", "救生员"], "state": "Maine", "url": "https://www.campfernwood.com/staff/general-information/", "email": "fernwood@campfernwood.com", "contactUrl": "https://www.campfernwood.com/staff/general-information/"}, {"dates": "2027-05-23至2027-08-06（多期）", "kind": "camp", "name": "Camp Olympia", "note": "体育住宿营招辅导员，官网列明2027各期日期", "pay": "官网询价", "skills": ["体育运动", "高尔夫", "住宿辅导员"], "state": "Texas", "url": "https://www.campolympia.com/be-a-counselor/", "email": "campinfo@campolympia.com", "contactUrl": "https://www.campolympia.com/be-a-counselor/"}, {"dates": "", "kind": "camp", "name": "Camp Waziyatah", "note": "招辅导员、高级辅导员及支持员工，来源官网Open Jobs页", "pay": "官网询价", "skills": ["攀岩", "戏剧", "水上活动", "户外探险", "马术"], "state": "Maine", "url": "https://wazi.com/work/positions/", "email": "info@wazi.com", "contactUrl": "https://wazi.com/work/positions/"}, {"dates": "", "kind": "camp", "name": "Camp Canadensis", "note": "招活动专项辅导员，来源官网Staff FAQs及申请入口", "pay": "官网询价", "skills": ["高空绳索", "户外探险", "STEM", "啦啦操", "篮球"], "state": "Pennsylvania", "url": "https://www.canadensis.com/staff/staff-faqs/", "email": "info@canadensis.com", "contactUrl": "https://www.canadensis.com/staff/staff-faqs/"}, {"dates": "", "kind": "camp", "name": "YMCA Camp Gorham", "note": "YMCA营招季节性辅导员、救生员、探险及餐饮员工，来源官网", "pay": "官网询价", "skills": ["救生员", "高空探险", "马术", "餐饮服务", "住宿辅导员"], "state": "New York", "url": "https://rochesterymca.org/camp-gorham-staff-opportunities-and-alumni-resources", "email": "campgorham@rochesterymca.org", "contactUrl": "https://rochesterymca.org/camp-gorham-staff-opportunities-and-alumni-resources"}, {"dates": "2027-06-05至2027-08-05", "kind": "camp", "name": "Camp Horseshoe", "note": "男子营招辅导员、教练及水岸员工，官网列明2027日期，FAQ列明薪资", "pay": "$1,900-$2,800/季+食宿", "skills": ["篮球", "救生员", "游泳", "滑水", "帆船"], "state": "Wisconsin", "url": "https://www.camphorseshoe.com/work-at-camp/jobs/", "email": "fun@camphorseshoe.com", "contactUrl": "https://www.camphorseshoe.com/work-at-camp/jobs/"}, {"dates": "", "kind": "camp", "name": "Camp Echo", "note": "官网2027招聘页招救生员、教练及艺术烹饪等岗位，国际员工可经Camp America等机构申请", "pay": "官网询价", "skills": ["救生员", "游泳教练", "棒球", "陶艺", "烹饪"], "state": "New York", "url": "https://www.campecho.com/vacancies", "email": "office@campecho.com", "contactUrl": "https://www.campecho.com/vacancies"}, {"dates": "3-4个月", "kind": "swt", "name": "Westgate Resorts", "note": "官网J-1页明确SWT项目，参与地含Gatlinburg及Pigeon Forge", "pay": "官网询价", "skills": ["救生员", "客房服务", "餐饮服务", "宾客服务"], "state": "Tennessee", "url": "https://careers.westgateresorts.com/hospitality-internships", "contactUrl": "https://careers.westgateresorts.com/hospitality-internships"}, {"dates": "2027年5月上旬至8月下旬", "kind": "swt", "name": "Xanterra Collection - Yellowstone National Park Lodges", "note": "黄石特许经营商招Hotel/Resort Worker，薪资日期来自J-1 job offer，链接为官网招聘列表", "pay": "$15.70/小时", "skills": ["厨房工作", "客房服务", "餐饮服务", "零售"], "state": "Wyoming", "url": "https://www.xanterrajobs.com/xanterra-all/jobs?descending=true&limit=100&page=1&sortBy=posted_date", "email": "jobs@xanterra.com", "contactUrl": "https://www.xanterrajobs.com/xanterra-all/jobs?descending=true&limit=100&page=1&sortBy=posted_date"}, {"dates": "2027-04-26至2027-09-01", "kind": "swt", "name": "Mt Rainier Guest Services", "note": "雷尼尔山国家公园招Hotel/Resort Worker，来源sponsor发布的J-1 job offer", "pay": "$17.73/小时", "skills": ["餐饮服务", "咖啡师", "零售", "前台", "服务员"], "state": "Washington", "url": "https://bbbsc.com/api/offers/hotel-restort-worker-5/pdf", "contactUrl": "https://bbbsc.com/api/offers/hotel-restort-worker-5/pdf"}, {"dates": "", "kind": "swt", "name": "Aramark - Yosemite National Park", "note": "优胜美地特许经营商招季节性Food Service Worker，来源Aramark官网", "pay": "$20.30/小时", "skills": ["餐饮服务", "食品准备"], "state": "California", "url": "https://careers.aramark.com/job/food-service-worker-yosemite-yosemite-village/yosemite-national-park-ca/693011/", "contactUrl": "https://careers.aramark.com/job/food-service-worker-yosemite-yosemite-village/yosemite-national-park-ca/693011/"}, {"dates": "Summer Seasonal 2027", "kind": "swt", "name": "Grand Teton Lodge Company", "note": "大提顿国家公园招2027夏季季节工，来源Vail Resorts官网招聘页", "pay": "$17.75/小时起（零售岗）", "skills": ["零售", "烹饪", "洗碗", "餐饮服务"], "state": "Wyoming", "url": "https://jobs.vailresortscareers.com/teton/go/Grand-Teton-Lodge-Company-Jobs/3526700/", "contactUrl": "https://jobs.vailresortscareers.com/teton/go/Grand-Teton-Lodge-Company-Jobs/3526700/"}, {"dates": "", "kind": "swt", "name": "Cedar Point", "note": "招Castaway Bay演艺及活动主持等季节岗，来源Six Flags官网招聘页", "pay": "官网询价", "skills": ["演艺活动", "游乐设施", "餐饮服务"], "state": "Ohio", "url": "https://jobs.sixflags.com/job/sandusky/castaway-bay-live-entertainment-jobs/42509/104654447792", "email": "cp.careers@cedarpoint.com", "contactUrl": "https://jobs.sixflags.com/job/sandusky/castaway-bay-live-entertainment-jobs/42509/104654447792"}, {"dates": "", "kind": "swt", "name": "Kings Island", "note": "官网称招5000名季节员工，含救生员、设施操作及餐饮岗", "pay": "官网询价", "skills": ["救生员", "游乐设施操作", "餐饮服务", "园区服务"], "state": "Ohio", "url": "https://jobs.sixflags.com/Kings-Island-Hiring-Week", "email": "recruiting@visitkingsisland.com", "contactUrl": "https://jobs.sixflags.com/Kings-Island-Hiring-Week"}, {"dates": "", "kind": "swt", "name": "Morey's Piers", "note": "海滨游乐园招夏季季节工及国际员工，来源官网jobs页", "pay": "最高$15.75/小时（18岁以上）", "skills": ["游乐设施操作", "水上乐园", "救生员", "餐饮服务", "零售"], "state": "New Jersey", "url": "https://jobs.moreyspiers.com/jobs/", "email": "HR@moreyspiers.com", "contactUrl": "https://jobs.moreyspiers.com/jobs/"}, {"dates": "", "kind": "swt", "name": "Hersheypark", "note": "招水上乐园及酒店救生员等季节岗，来源官网careers页", "pay": "最高$15/小时（救生员）", "skills": ["救生员", "餐饮服务", "零售", "游乐设施操作"], "state": "Pennsylvania", "url": "https://www.hersheyentertainmentandresorts.com/careers/lifeguards/", "email": "employment@hersheypa.com", "contactUrl": "https://www.hersheyentertainmentandresorts.com/careers/lifeguards/"}, {"dates": "", "kind": "swt", "name": "Mohonk Mountain House", "note": "度假村招季节性入门及餐饮客房休闲岗，来源官网careers页", "pay": "官网询价", "skills": ["烹饪", "餐饮服务", "客房服务", "休闲活动", "水疗服务"], "state": "New York", "url": "https://www.mohonk.com/careers/", "contactUrl": "https://www.mohonk.com/careers/"}, {"dates": "", "kind": "swt", "name": "The Greenbrier", "note": "度假村招Rotational Server，来源官网招聘门户具体岗位", "pay": "$6.93/小时+服务费/小费", "skills": ["餐饮服务", "服务员"], "state": "West Virginia", "url": "https://greenbrier.zohorecruit.com/recruit/PortalDetail.na?iframe=true&digest=dHL3FHLi3KusjQl5eGH2Kjgjwjkyaz8ZkMQbQdbLaAs-&jobid=333204000019815191&widgetid=333204000000072311&embedsource=CareerSite", "contactUrl": "https://greenbrier.zohorecruit.com/recruit/PortalDetail.na?iframe=true&digest=dHL3FHLi3KusjQl5eGH2Kjgjwjkyaz8ZkMQbQdbLaAs-&jobid=333204000019815191&widgetid=333204000000072311&embedsource=CareerSite"}, {"dates": "", "kind": "swt", "name": "Shore Lodge", "note": "湖畔度假村J-1 SWT招客房及餐饮服务岗，来源sponsor雇主目录页", "pay": "$15-$16/小时（客房岗）", "skills": ["客房服务", "餐饮服务", "户外服务"], "state": "Idaho", "url": "https://aj1resources.us/swtshorelodge", "email": "employment@shorelodge.com", "contactUrl": "https://aj1resources.us/swtshorelodge"}];
let heroI=0,heroTimer=null;
const heroSlides=[...document.querySelectorAll('#hero .slide')];
if($('heroDots'))heroSlides.forEach((_,i)=>{const b=document.createElement('button');b.setAttribute('aria-label',tt('第'+(i+1)+'张','Slide '+(i+1)));b.onclick=()=>heroGo(i,true);$('heroDots').appendChild(b);});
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
addEventListener('scroll',()=>{const t=$('toTop');if(t)t.style.display=scrollY>500?'block':'none';},{passive:true});
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const DATA_VERIFIED='2026-12-31';
function sourceLine(item,type){
 const src=item.source||(type==='sponsor'?tt('美国国务院 J-1 目录 + 赞助商官网','US State Dept J-1 directory + sponsor official site'):tt('营地/雇主官网','Camp/employer official site'));
 const ver=item.verifiedAt||item.verified||DATA_VERIFIED;
 let host='';try{host=new URL(item.url).hostname.replace(/^www\./,'')}catch(e){}
 return `<p class="src-line muted" data-no-i18n>🔎 ${tt('来源','Source')}：${esc(src)}${host?'（'+esc(host)+'）':''} · ${tt('核实','Verified')} ${esc(ver)}</p>`;
}
const PAGE_FILE={home:'index.html',find:'find.html',sponsors:'sponsors.html',match:'match.html',apps:'applications.html',favs:'favorites.html',tools:'tools.html',guide:'guide.html',cost:'guide.html',pitfalls:'guide.html',faq:'guide.html',admin:'account.html',account:'account.html',map:'map.html'};
function curFile(){let f=location.pathname.split('/').pop();if(!f)return 'index.html';if(!f.includes('.'))f+='.html';return f;}
function go(p){const f=PAGE_FILE[p];if(f&&f!==curFile()){location.href=(p==='admin'||p==='account')?f:f+'#'+p;return;}
const el=$('page-'+p);if(el){el.classList.add('on');el.scrollIntoView({behavior:'smooth'});}
document.querySelectorAll('#nav a').forEach(b=>b.classList.toggle('on',b.dataset.p===p));
if(p==='admin'){const sec=$('adminSection');if(sec)setTimeout(()=>sec.scrollIntoView({behavior:'smooth'}),50);loadAdmin();} if(p==='apps')loadApps();}
function renderCamps(){if(!$('campList'))return;
 const q=$('q').value.toLowerCase(),k=$('fKind').value,st=$('fState').value,sk=$('fSkill').value;
 const SYN={'酒店':'客房服务 餐饮服务 宾客服务 前台 度假村 hotel','hotel':'客房服务 餐饮服务 宾客服务 前台','swimming':'游泳','basketball':'篮球','lifeguard':'救生员','cooking':'烹饪','retail':'零售','sailing':'帆船','tennis':'网球','soccer':'足球','dance':'舞蹈','arts':'艺术','crafts':'艺术手工','horse':'马术','golf':'高尔夫','climbing':'攀岩 绳索'};const qq=q+(SYN[q]?' '+SYN[q]:'');const terms=qq.split(/\s+/).filter(Boolean);
 const list=CAMPS.filter(c=>(!k||c.kind===k)&&(!st||c.state===st)&&(!sk||c.skills.includes(sk))&&(!q||terms.some(t=>(c.name+' '+c.state+' '+c.skills.join(' ')+' '+c.pay+' '+(c.note||'')).toLowerCase().includes(t))));
 $('campCount').textContent='当前显示 '+list.length+' 条（共 '+CAMPS.length+' 条，真实官网来源）';
 $('campList').innerHTML=list.length?list.map((c,ci)=>`<div class="card"><span class="badge ${c.sample?'sample':'diy'}">${c.sample?'示例':'✅ 已核实'}</span>
 <span class="badge">${c.kind==='camp'?'Camp Counselor':'SWT'}</span><h3>${esc(c.name)}</h3>
 <p>${esc(c.state)} · ${c.skills.map(esc).join(' / ')}<br>${esc(c.pay)}${c.dates?'<br>📅 '+esc(c.dates):''}<br><span data-no-i18n>${esc(c.note||'')}</span></p>
 <p class="sponsor-email" data-no-i18n>📧 ${c.email?`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`:'邮箱未公开 · 官网联系/申请'}</p>${sourceLine(c,c.kind)}${c.url?`<p><a href="${esc(c.url)}" target="_blank" rel="noopener">官网招聘页 ↗</a></p>`:''}
 ${c.email?`<a class="btn yellow" href="mailto:${esc(c.email)}?subject=${encodeURIComponent('J-1 '+(c.kind==='camp'?'Camp Counselor':'Summer Work Travel')+' Application — [Your Name]')}&body=${encodeURIComponent(mailTpl(c.name,c.kind).replace(/^Subject:.*\n\n/,''))}">✉️ 一键发送意愿</a>`:`<a class="btn yellow" href="${esc(c.contactUrl||c.url)}" target="_blank" rel="noopener">✉️ 官网联系/申请 ↗</a>`}
 <button class="btn" onclick="contactCamp(${CAMPS.indexOf(c)})">一键联系模板</button>
 <button class="btn" onclick="quickAddCamp(${CAMPS.indexOf(c)})">加入申请</button>${favBtn(c.kind,c.name)}<div id="tpl-${CAMPS.indexOf(c)}"></div></div>`).join(''):'<div class="empty"><h3>没找到符合的营地/岗位</h3><p class="muted">换个州或技能试试，或者清除筛选看全部。</p><button class="btn primary" onclick="clearCampFilters()">清除筛选</button></div>';
}
function clearCampFilters(){$('q').value='';$('fKind').value='';$('fState').value='';$('fSkill').value='';renderCamps();}
function clearSponsorFilters(){$('sKind').value='';$('sDiy').value='';renderSponsors();}
function mailTpl(name,kind){
 return `Subject: J-1 ${kind==='sponsor'?'Self-Placement Sponsorship':'Summer Staff'} Application — [Your Name]\n\nHello,\n\nI am [Your Name] from China, applying for the J-1 ${kind==='camp'?'Camp Counselor':kind==='swt'?'Summer Work Travel':'program'} for summer 2027.\n${kind==='sponsor'?'I have secured / am securing my own placement and would like to ask about your self-placement sponsorship, fees, and next steps.':'I would love to join your team. My skills include [skills], and I have experience working with [children/guests].'}\n\nI am available from [start date] to [end date]. My resume and introduction video are attached.\n\nThank you for your time. I look forward to hearing from you.\n\nBest regards,\n[Your Name]`;
}
function mailTplZh(name,kind){
 return `主题：J-1 ${kind==='sponsor'?'自找岗位赞助':'夏季员工'}申请 — [你的名字]\n\n您好，\n\n我是来自中国的 [你的名字]，申请参加 2027 年夏季的 J-1 ${kind==='camp'?'Camp Counselor（营地辅导员）':kind==='swt'?'Summer Work Travel（暑期工作旅行）':'项目'}。\n${kind==='sponsor'?'我已经 / 正在自己落实岗位，想咨询你们的 self-placement（自找岗位）赞助、费用和下一步流程。':'我很希望加入你们的团队。我的技能包括 [技能]，我有与 [孩子/客人] 打交道的经验。'}\n\n我可以在 [开始日期] 到 [结束日期] 期间工作。我的简历和自我介绍视频已附上。\n\n感谢您的时间，期待您的回复。\n\n此致\n[你的名字]`;
}
async function copyTpl(btn){const en=btn.parentElement.querySelector('.tpl-en');if(!en)return;
 const ok=await copyText(en.textContent);btn.textContent=ok?tt('已复制','Copied'):tt('复制失败，请长按选中英文版复制','Copy failed — select the English text manually');setTimeout(()=>btn.textContent=tt('复制模板','Copy template'),1800);}
function showTpl(elId,name,kind){
 const el=document.getElementById(elId); if(!el)return;
 const t=mailTpl(name,kind),zh=mailTplZh(name,kind);
 el.innerHTML=`<pre class="tpl-en" data-no-i18n>${esc(t)}</pre><p class="muted tpl-zh-label">中文版本（仅供核对，复制只复制英文版）</p><pre class="tpl-zh" data-no-i18n>${esc(zh)}</pre><button class="btn" onclick="copyTpl(this)">复制模板</button>
 <a class="btn" href="mailto:?subject=${encodeURIComponent('J-1 Application')}&body=${encodeURIComponent(t)}">邮件打开</a>`;
}
function contactCamp(ci){const c=CAMPS[ci];if(c)showTpl('tpl-'+ci,c.name,c.kind)}
function contactSponsor(i){const s=SPONSORS[i];if(s)showTpl('stpl-'+i,s.name,'sponsor')}
function renderSponsors(){if(!$('sponsorList'))return;
 const k=$('sKind').value,d=$('sDiy').value;
 const list=SPONSORS.filter(s=>(!k||s.kind===k||s.kind==='both')&&(!d||s.diy===d));
 $('sponsorCount').textContent=`共 ${SPONSORS.length} 家，其中 ${SPONSORS.filter(s=>s.diy==='diy').length} 家官网明示支持 DIY。当前显示 ${list.length} 家。`;
 $('sponsorList').innerHTML=list.length?list.map(s=>{const i=SPONSORS.indexOf(s);return `<div class="card">
 <span class="badge ${s.diy}">${s.diy==='diy'?'✅ 支持 DIY':s.diy==='full'?'只做全包':'待核实'}</span>
 <span class="badge">${s.kind==='both'?'Camp+SWT':s.kind==='camp'?'Camp':'SWT'}</span><h3>${esc(s.name)}</h3>
 <div class="fee" data-no-i18n>${esc(s.fee)}</div><p class="muted" data-no-i18n>${esc(s.note)}</p>
 <p class="sponsor-email" data-no-i18n>📧 ${s.email?`<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`:'邮箱未公开 · 官网联系表单'}</p>${sourceLine(s,'sponsor')}
 <div class="actions"><a class="btn primary" href="${esc(s.url)}" target="_blank" rel="noopener">官网申请 ↗</a>
 ${s.email?`<a class="btn yellow" href="mailto:${esc(s.email)}?subject=${encodeURIComponent('J-1 Self-Placement Sponsorship Inquiry — [Your Name]')}&body=${encodeURIComponent(mailTpl(s.name,'sponsor').replace(/^Subject:.*\n\n/,''))}">✉️ 一键发送意愿</a>`:`<a class="btn yellow" href="${esc(s.contactUrl||s.url)}" target="_blank" rel="noopener">✉️ 官网联系表单 ↗</a>`}
 <button class="btn" onclick="contactSponsor(${i})">一键联系</button>
 <button class="btn" onclick="quickAddSponsor(${i})">加入申请</button>${favBtn('sponsor',s.name)}</div><div id="stpl-${i}"></div></div>`}).join('')
 :'<div class="empty"><h3>这个组合下没有赞助商</h3><p class="muted">清除筛选看全部 '+SPONSORS.length+' 家。</p><button class="btn primary" onclick="clearSponsorFilters()">清除筛选</button></div>';
}
['q','fKind','fState','fSkill'].forEach(id=>{if($(id))$(id).addEventListener('input',renderCamps)});
['sKind','sDiy'].forEach(id=>{if($(id))$(id).addEventListener('input',renderSponsors)});
function fillFilters(){if(!$('fState'))return;
 [...new Set(CAMPS.map(c=>c.state))].forEach(s=>$('fState').innerHTML+=`<option>${esc(s)}</option>`);
 [...new Set(CAMPS.flatMap(c=>c.skills))].forEach(s=>$('fSkill').innerHTML+=`<option>${esc(s)}</option>`);
}
const SKILL_ALIAS={swimming:'游泳',basketball:'篮球',lifeguard:'救生员',sailing:'帆船',tennis:'网球',soccer:'足球',football:'足球',dance:'舞蹈',arts:'艺术',crafts:'艺术手工',cooking:'烹饪',retail:'零售',hotel:['客房服务','餐饮服务','宾客服务','前台'],酒店:['客房服务','餐饮服务','宾客服务','前台'],hospitality:'宾客服务',frontdesk:'前台','front desk':'前台',housekeeping:'客房服务',kitchen:'厨房工作',climbing:'攀岩',ropes:'绳索课程',horseback:'马术',equestrian:'马术',golf:'高尔夫',theatre:'戏剧',theater:'戏剧',photography:'摄影摄像',waterski:'滑水','water ski':'滑水',cheer:'啦啦操',baseball:'棒球',pottery:'陶艺',barista:'咖啡师',waiter:'服务员',server:'服务员',dishwasher:'洗碗',spa:'水疗服务',rides:'游乐设施操作',counselor:'住宿辅导员',coach:'体育教练',sports:'体育运动',outdoor:'户外探险',waterfront:'水岸活动'};
function normSkills(raw){return raw.split(/[,，、/]/).map(x=>x.trim()).filter(Boolean).flatMap(x=>{const a=SKILL_ALIAS[x.toLowerCase()];return Array.isArray(a)?a:[a||x];});}
function doMatch(){
 const kind=$('mKind').value, skills=normSkills($('mSkills').value);
 if(!skills.length){$('matchOut').innerHTML='<p class="muted">先填 1-3 个技能（如 游泳,篮球 或 swimming, basketball），再点推荐。</p>';return;}
 const scored=CAMPS.filter(c=>c.kind===kind).map(c=>({c,score:c.skills.filter(s=>skills.some(k=>s.includes(k)||k.includes(s))).length})).sort((a,b)=>b.score-a.score).slice(0,10);
 const sponsors=SPONSORS.filter(s=>(s.kind===kind||s.kind==='both')&&s.diy==='diy');
 $('matchOut').innerHTML='<h3>推荐营地/岗位</h3>'+scored.map(({c,score})=>`<div class="match-row"><p>${score?'⭐'.repeat(score):'·'} ${c.url?`<a class="match-name" href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)} ↗</a>`:esc(c.name)}（${esc(c.state)}，${c.skills.map(esc).join('/')}）</p>
 <p class="sponsor-email" data-no-i18n>📧 ${c.email?`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`:'邮箱未公开 · 官网联系/申请'}</p>${sourceLine(c,c.kind)}
 <div class="actions">${c.url?`<a class="btn primary" href="${esc(c.url)}" target="_blank" rel="noopener">官网招聘页 ↗</a>`:''}
 ${c.email?`<a class="btn yellow" href="mailto:${esc(c.email)}?subject=${encodeURIComponent('J-1 '+(c.kind==='camp'?'Camp Counselor':'Summer Work Travel')+' Application — [Your Name]')}&body=${encodeURIComponent(mailTpl(c.name,c.kind).replace(/^Subject:.*\n\n/,''))}">✉️ 一键发送意愿</a>`:`<a class="btn yellow" href="${esc(c.contactUrl||c.url||'#')}" target="_blank" rel="noopener">✉️ 官网联系/申请 ↗</a>`}</div></div>`).join('')
 +'<h3>支持 DIY 的赞助商</h3>'+sponsors.map(s=>`<div class="match-row"><p>✅ ${s.url?`<a class="match-name" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)} ↗</a>`:esc(s.name)} · <span data-no-i18n>${esc(s.fee)}</span></p>
 <p class="sponsor-email" data-no-i18n>📧 ${s.email?`<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`:'邮箱未公开 · 官网联系表单'}</p>${sourceLine(s,'sponsor')}
 <div class="actions">${s.url?`<a class="btn primary" href="${esc(s.url)}" target="_blank" rel="noopener">官网申请 ↗</a>`:''}
 ${s.email?`<a class="btn yellow" href="mailto:${esc(s.email)}?subject=${encodeURIComponent('J-1 Self-Placement Sponsorship Inquiry — [Your Name]')}&body=${encodeURIComponent(mailTpl(s.name,'sponsor').replace(/^Subject:.*\n\n/,''))}">✉️ 一键发送意愿</a>`:`<a class="btn yellow" href="${esc(s.contactUrl||s.url||'#')}" target="_blank" rel="noopener">✉️ 官网联系表单 ↗</a>`}</div></div>`).join('');
 localStorage.setItem('camp_match',JSON.stringify({kind,skills,eng:$('mEng').value}));
}

function busy(btn,text){if(!btn)return()=>{};const old=btn.textContent;btn.disabled=true;btn.textContent=text||'处理中…';
 return()=>{btn.disabled=false;btn.textContent=old;};}
function markErr(id,bad){$(id).classList.toggle('field-err',!!bad);if(bad)$(id).focus();return !bad;}
const EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
async function api(path,opts={}){
 const bases=[preferredApiBase,...API_BASES.filter(b=>b!==preferredApiBase)];
 let lastErr=null;
 for(const base of bases){
  let r=null;
  try{
   const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),opts.timeoutMs||10000);
   try{r=await fetch(base+path,{method:opts.method||'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:opts.body?JSON.stringify(opts.body):undefined,signal:ctl.signal});}
   finally{clearTimeout(timer);}
  }catch(e){lastErr=new Error('连不上服务器，检查网络后重试。');continue;/* 网络失败/超时切下一个地址 */}
  const text=await r.text().catch(()=>'');
  let d=null;try{d=JSON.parse(text);}catch(e){}
  if(d&&r.ok&&d.ok!==false){preferredApiBase=base;return d;}
  if(d&&d.error&&!(r.status===404&&d.error==='接口不存在。')){
   /* 后端正常返回的业务错误（登录过期/验证码不对/发信失败）直接报，不重试备用地址，避免 POST 重复提交 */
   preferredApiBase=base;throw new Error(d.error);
  }
  /* 非 JSON 响应（如主域名被边缘拦截 403）或旧后端 404：请求没到当前后端，切备用地址重试 */
  lastErr=new Error(d&&d.error?d.error:('服务器返回异常（'+r.status+'），已切备用线路重试。'));
 }
 throw lastErr||new Error('连不上服务器，检查网络后重试。');
}
function renderAuth(){
 $('who').textContent=me?('👋 '+me.username+(me.isAdmin?'（管理员）':'')):'';
 $('authBtn').textContent=me?'退出登录':'登录 / 注册';
 $('adminNav').style.display=me&&me.isAdmin?'':'none';var _as=document.getElementById('adminSection');if(_as)_as.style.display=me&&me.isAdmin?'':'none';
 var _ac=$('authCard'),_lc=$('loggedCard');
 if(_ac)_ac.style.display=me?'none':'';
 if(_lc)_lc.style.display=me?'':'none';
 if($('accountTitle'))$('accountTitle').textContent=me?'我的账号':'登录 / 注册';
 if(me&&$('loggedMsg'))$('loggedMsg').textContent='✅ 欢迎，'+me.username+'，已登录'+(me.isAdmin?'（管理员）':'')+'。';
 if(me&&$('loggedEmail'))$('loggedEmail').textContent=me.email||'';
 if($('appHint'))$('appHint').textContent=me?'已登录，申请按账号保存，换设备也在。':'未登录：登录后申请按账号保存。';
}
function doLogout(){token='';me=null;adminLoaded=false;window.__adminUsers=[];localStorage.removeItem('camp_token');localStorage.removeItem('camp_user');renderAuth();loadFavs();loadApps();go('home');}
$('authBtn').onclick=()=>{if(me)doLogout();else location.href='account.html';};
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('primary',x===b));
 ['login','register','forgot'].forEach(t=>$('tab-'+t).style.display=t===b.dataset.tab?'':'none');});
function authOk(d){token=d.token;me=d.user;localStorage.setItem('camp_token',token);localStorage.setItem('camp_user',JSON.stringify(me));renderAuth();if($('authDlg'))$('authDlg').close();loadFavs();loadApps();
 const msg=$('loggedMsg')||$('authMsg');if(msg)msg.textContent='✅ 欢迎，'+me.username+'，已登录'+(me.isAdmin?'（管理员）':'')+'。';
 if(me.isAdmin&&$('adminSection')){loadAdmin();setTimeout(()=>$('adminSection').scrollIntoView({behavior:'smooth'}),80);return;}
 if(curFile()==='account.html'){setTimeout(()=>{location.href='index.html';},600);}}
async function doLogin(ev){
 if(!markErr('lAccount',!$('lAccount').value.trim())){$('authMsg').textContent='先填用户名或邮箱。';return;}
 if(!markErr('lPw',!$('lPw').value)){$('authMsg').textContent='先填密码。';return;}
 const done=busy(ev&&ev.target,'登录中…');
 try{authOk(await api('/api/login',{method:'POST',body:{account:$('lAccount').value.trim(),password:$('lPw').value}}));}
 catch(e){$('authMsg').textContent=e.message;}finally{done();}}
async function sendCode(purpose,ev){
 const email=(purpose==='register'?$('rEmail').value:$('fEmail').value).trim();
 if(!markErr(purpose==='register'?'rEmail':'fEmail',!EMAIL_RE.test(email))){$('authMsg').textContent='邮箱格式不对，检查一下。';return;}
 const done=busy(ev&&ev.target,'发送中…');$('authMsg').textContent='正在发送验证码…';
 try{await api(purpose==='register'?'/api/register/code':'/api/forgot',{method:'POST',body:{email},timeoutMs:30000});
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
async function sendChangePwdCode(ev){
 const done=busy(ev&&ev.target,'发送中…');$('changePwdMsg').textContent='正在发送验证码到绑定邮箱…';
 try{const d=await api('/api/change-password/code',{method:'POST',body:{},timeoutMs:30000});$('changePwdMsg').textContent=d.message||'验证码已发送，查绑定邮箱（没收到看垃圾箱）。';
  let n=60;const btn=ev&&ev.target;if(btn){btn.disabled=true;const t=setInterval(()=>{btn.textContent=(--n)+'s 后重发';if(n<=0){clearInterval(t);btn.disabled=false;btn.textContent='发码';}},1000);}}
 catch(e){$('changePwdMsg').textContent=e.message;}finally{if(!ev||!ev.target||ev.target.textContent==='发送中…')done();}
}
async function doChangePassword(ev){
 if(!markErr('cOldPw',!$('cOldPw').value)){$('changePwdMsg').textContent='先填旧密码。';return;}
 if(!markErr('cNewPw',$('cNewPw').value.length<6)){$('changePwdMsg').textContent='新密码至少 6 位。';return;}
 if(!markErr('cCode',!$('cCode').value.trim())){$('changePwdMsg').textContent='先填邮箱验证码。';return;}
 const done=busy(ev&&ev.target,'修改中…');
 try{const d=await api('/api/change-password',{method:'POST',body:{oldPassword:$('cOldPw').value,newPassword:$('cNewPw').value,code:$('cCode').value.trim()}});
  $('cOldPw').value='';$('cNewPw').value='';$('cCode').value='';$('changePwdMsg').textContent=d.message||'密码已修改。';}
 catch(e){$('changePwdMsg').textContent=e.message;}finally{done();}
}
async function doForgot(ev){
 if(!markErr('fEmail',!EMAIL_RE.test($('fEmail').value.trim()))){$('authMsg').textContent='邮箱格式不对，检查一下。';return;}
 if(!markErr('fCode',!$('fCode').value.trim())){$('authMsg').textContent='先填邮箱验证码。';return;}
 if(!markErr('fPw',$('fPw').value.length<6)){$('authMsg').textContent='新密码至少 6 位。';return;}
 const done=busy(ev&&ev.target,'重置中…');
 try{await api('/api/forgot/reset',{method:'POST',body:{email:$('fEmail').value.trim(),code:$('fCode').value.trim(),password:$('fPw').value}});$('authMsg').textContent='密码已重置，去登录。';}
 catch(e){$('authMsg').textContent=e.message;}finally{done();}}

/* 我的申请：登录后按账号存后端，状态五档，旧状态自动归一 */
const APP_STATUSES=['准备中','已投递','已回复','面试中','拿到offer','已拒绝'];
const APP_STATUS_MAP={'想投':'准备中','拿到Offer':'拿到offer','已拒/放弃':'已拒绝','Preparing':'准备中','Applied':'已投递','Replied':'已回复','Interviewing':'面试中','Offer received':'拿到offer','Rejected':'已拒绝'};
let APPS=[],appEditId=null;
function kindLabel(k){return k==='sponsor'?'赞助商':k==='swt'?'SWT':'Camp';}
function normStatus(s){return APP_STATUS_MAP[s]||(APP_STATUSES.includes(s)?s:'准备中');}
function pipelineHtml(status){
 const steps=['准备中','已投递','已回复','面试中','拿到offer'];
 const en={'准备中':'Preparing','已投递':'Applied','已回复':'Replied','面试中':'Interview','拿到offer':'Offer'};
 if(status==='已拒绝')return `<div class="pipeline rejected" data-no-i18n><span class="pipe-step on bad">✕ ${tt('已拒绝 / 已放弃','Rejected / dropped')}</span></div>`;
 const cur=steps.indexOf(status);
 return `<div class="pipeline" data-no-i18n aria-label="${tt('申请进度','Application progress')}">`+steps.map((s,i)=>
  `<span class="pipe-step${i<cur?' done':i===cur?' on':''}">${i<cur?'✓ ':''}${tt(s,en[s])}</span>${i<steps.length-1?'<span class="pipe-arrow">→</span>':''}`).join('')+'</div>';
}
function appTime(a){let t=+a.updated_at||+a.created_at||0;if(t&&t<1e12)t*=1000;return t;}
function followUps(apps){
 const now=Date.now(),day=864e5,out=[];
 apps.forEach(a=>{
  if(a.status==='拿到offer'||a.status==='已拒绝')return;
  if(a.deadline){const d=new Date(a.deadline+'T23:59:59').getTime();
   if(!isNaN(d)&&d<now)out.push({a,why:tt('日期已过 '+a.deadline,'Date passed: '+a.deadline),urgent:1});
   else if(!isNaN(d)&&d-now<=7*day)out.push({a,why:tt('7天内到期 '+a.deadline,'Due within 7 days: '+a.deadline),urgent:1});}
  const t=appTime(a);
  if(a.status==='已投递'&&t&&now-t>=7*day)out.push({a,why:tt('投递满7天没回复，可礼貌跟进一封','No reply 7+ days after applying — a polite follow-up is fine')});
  if(a.status==='已回复')out.push({a,why:tt('对方已回复，记得回信/约面试','They replied — write back / schedule the interview')});
  if(a.status==='面试中')out.push({a,why:tt('面试阶段，提前练自我介绍和常见题','Interview stage — rehearse intro and common questions')});
 });
 const seen=new Set();return out.filter(f=>{if(seen.has(f.a.id))return false;seen.add(f.a.id);return true;}).slice(0,6);
}
async function loadHomeProgress(){
 const el=$('homeProgress');if(!el)return;
 const title=`<h2>📋 ${tt('我的申请进度','My application progress')}</h2>`;
 if(!me||!token){
  el.innerHTML=`<div class="card progress-card">${title}
  <p class="muted">${tt('登录后这里显示你的申请流水线：准备中 → 已投递 → 已回复 → 面试中 → 拿到offer，还有待跟进提醒。没登录也能先找营地和赞助商。','Log in to see your pipeline here: Preparing → Applied → Replied → Interview → Offer, plus follow-up reminders. Browsing camps and sponsors works without an account.')}</p>
  <div class="actions"><button class="btn primary" onclick="location.href='account.html'">${tt('登录 / 注册','Log in / Sign up')}</button>
  <button class="btn" onclick="location.href='find.html'">${tt('先找营地/岗位','Find camps / jobs first')}</button></div></div>`;
  return;
 }
 el.innerHTML=`<div class="card progress-card">${title}<p class="muted">${tt('加载中…','Loading…')}</p></div>`;
 try{
  const apps=((await api('/api/applications')).applications||[]).map(a=>({...a,status:normStatus(a.status)}));
  const counts={};APP_STATUSES.forEach(s=>counts[s]=0);apps.forEach(a=>counts[a.status]++);
  const en={'准备中':'Preparing','已投递':'Applied','已回复':'Replied','面试中':'Interview','拿到offer':'Offer','已拒绝':'Rejected'};
  const chips=APP_STATUSES.map(s=>`<span class="badge st-${APP_STATUSES.indexOf(s)}">${tt(s,en[s])} ${counts[s]}</span>`).join(' ');
  const fu=followUps(apps);
  el.innerHTML=`<div class="card progress-card">${title}
  ${apps.length?`<p data-no-i18n>${chips}</p>
  ${fu.length?`<h3>⏰ ${tt('待跟进','Follow-ups')}</h3><ul class="fu-list">${fu.map(f=>`<li>${f.urgent?'🔴':'🟡'} <b>${esc(f.a.title)}</b>（${tt(f.a.status,en[f.a.status])}）— ${esc(f.why)}</li>`).join('')}</ul>`
   :`<p class="muted">✅ ${tt('暂时没有要跟进的，继续投新的吧。','Nothing to follow up right now — keep applying.')}</p>`}`
  :`<p class="muted">${tt('还没有申请。去找营地/岗位或赞助商，点「加入申请」加第一条，这里就会自动统计进度。','No applications yet. Add one from Find or Sponsors and progress will show up here automatically.')}</p>`}
  <div class="actions"><button class="btn primary" onclick="location.href='applications.html'">${tt('打开我的申请','Open My Applications')}</button>
  <button class="btn" onclick="location.href='favorites.html'">${tt('我的收藏','My Favorites')}</button></div></div>`;
 }catch(e){
  el.innerHTML=`<div class="card progress-card">${title}<p class="muted">${tt('进度加载失败','Failed to load progress')}：${esc(e.message)}</p>
  <button class="btn" onclick="loadHomeProgress()">${tt('重试','Retry')}</button></div>`;
 }
}
/* 发送前核对清单：带主题的 mailto（一键发送意愿/邮件打开）先核对再打开邮件，纯邮箱地址链接不拦 */
let pendingMailto='';
function openSendCheck(href){
 pendingMailto=href;
 let to='',subject='';
 try{const u=new URL(href);to=decodeURIComponent(u.pathname);subject=u.searchParams.get('subject')||'';}catch(e){}
 let dlg=$('sendCheckDlg');
 if(!dlg){dlg=document.createElement('dialog');dlg.id='sendCheckDlg';document.body.appendChild(dlg);}
 const items=[
  tt('收件人邮箱对不对（官网公开邮箱，别发错家）','Recipient email is correct (the official public address)'),
  tt('正文里的 [Your Name]、[skills]、日期等占位符都换成你自己的了','Placeholders like [Your Name], [skills] and dates are replaced with yours'),
  tt('简历和自我介绍视频附件加好了（赞助商咨询可先不加）','Resume and intro video are attached (optional for sponsor inquiries)'),
  tt('技能、起止日期和你的真实情况一致，没夸大','Skills and dates match your real situation — no exaggeration'),
  tt('用你自己的邮箱发送，本站不代发；发完记得到「我的申请」改成已投递','You send from your own email (we never send for you); afterwards mark it Applied in My Applications')];
 dlg.innerHTML=`<div data-no-i18n><h3>✉️ ${tt('发送前核对一下','Check before sending')}</h3>
 <p class="muted">${tt('收件人','To')}：<b>${esc(to||tt('（在邮件里填）','(fill in mail app)'))}</b>${subject?`<br>${tt('主题','Subject')}：${esc(subject)}`:''}</p>
 ${items.map((t,i)=>`<label class="check-row"><input type="checkbox" class="send-check" onchange="sendCheckState()"> <span>${esc(t)}</span></label>`).join('')}
 <div class="actions"><button class="btn yellow" id="sendCheckGo" disabled onclick="confirmSend()">${tt('都核对好了，打开邮件','All checked — open mail app')}</button>
 <button class="btn" onclick="document.getElementById('sendCheckDlg').close()">${tt('再改改','Keep editing')}</button></div></div>`;
 if(typeof dlg.showModal==='function'){if(!dlg.open)dlg.showModal();}else dlg.setAttribute('open','');
}
function sendCheckState(){
 const boxes=[...document.querySelectorAll('.send-check')];
 const go=$('sendCheckGo');if(go)go.disabled=!boxes.every(b=>b.checked);
}
function confirmSend(){
 const dlg=$('sendCheckDlg');if(dlg)dlg.close();
 if(pendingMailto)location.href=pendingMailto;
 pendingMailto='';
}
document.addEventListener('click',e=>{
 const a=e.target.closest&&e.target.closest('a[href^="mailto:"]');
 if(!a)return;
 const href=a.getAttribute('href')||'';
 if(!/[?&]subject=/.test(href))return;
 e.preventDefault();openSendCheck(href);
});
async function loadApps(){loadHomeProgress();if(!$('appList'))return;
 const gate=$('appGate'),main=$('appMain');
 if($('appHint'))$('appHint').textContent=me?'已登录，申请按账号保存，换设备也在。':'未登录：登录后申请按账号保存。';
 if(!me||!token){if(gate)gate.style.display='';if(main)main.style.display='none';return;}
 if(gate)gate.style.display='none';if(main)main.style.display='';
 try{APPS=((await api('/api/applications')).applications||[]).map(a=>({...a,status:normStatus(a.status)}));}
 catch(e){$('appList').innerHTML='<div class="empty"><h3>加载失败</h3><p class="muted">'+esc(e.message)+'</p><button class="btn primary" onclick="loadApps()">重试</button></div>';return;}
 renderApps();
}
function renderApps(){loadHomeProgress();if(!$('appList'))return;
 const counts={};APP_STATUSES.forEach(s=>counts[s]=0);APPS.forEach(a=>counts[a.status]++);
 if($('appStats'))$('appStats').innerHTML='<div class="stat"><b>'+APPS.length+'</b><span>总申请</span></div>'
  +APP_STATUSES.map(s=>'<div class="stat"><b>'+counts[s]+'</b><span>'+s+'</span></div>').join('');
 const q=($('appSearch')?$('appSearch').value:'').trim().toLowerCase();
 const fs=$('appFilterStatus')?$('appFilterStatus').value:'',fk=$('appFilterKind')?$('appFilterKind').value:'';
 const sort=$('appSort')?$('appSort').value:'updated';
 let list=APPS.filter(a=>(!fs||a.status===fs)&&(!fk||a.kind===fk)&&(!q||(a.title+' '+(a.note||'')).toLowerCase().includes(q)));
 list=[...list].sort((x,y)=>sort==='title'?String(x.title).localeCompare(String(y.title))
  :sort==='deadline'?String(x.deadline||'9999').localeCompare(String(y.deadline||'9999'))
  :(y.updated_at||0)-(x.updated_at||0));
 if(!APPS.length){$('appList').innerHTML='<div class="empty"><h3>还没有申请</h3><p class="muted">去找营地/岗位或赞助商，点「加入申请」加第一条。</p><button class="btn primary" onclick="go(\'find\')">去找营地/岗位</button> <button class="btn" onclick="go(\'sponsors\')">看赞助商</button></div>';return;}
 if(!list.length){$('appList').innerHTML='<div class="empty"><h3>没有符合条件的申请</h3><p class="muted">换个关键词或清除筛选试试。</p><button class="btn primary" onclick="clearAppFilters()">清除筛选</button></div>';return;}
 $('appList').innerHTML=list.map(a=>`<div class="card"><div class="app-row"><b>${esc(a.title)}</b>
 <span class="badge">${kindLabel(a.kind)}</span><span class="badge st-${APP_STATUSES.indexOf(a.status)}">${esc(a.status)}</span>
 ${a.deadline?'<span class="muted">日期/截止 '+esc(a.deadline)+'</span>':''}<span style="flex:1"></span>
 <label class="muted">状态</label><select onchange="setAppStatus(${a.id},this.value)">${APP_STATUSES.map(st=>`<option value="${st}" ${st===a.status?'selected':''}>${st}</option>`).join('')}</select>
 ${a.url?`<a class="btn" href="${esc(a.url)}" target="_blank" rel="noopener">官网 ↗</a>`:''}
 <button class="btn" onclick="editApp(${a.id})">编辑</button>
 <button class="btn" onclick="delApp(${a.id})">删除</button></div>
 ${a.note?'<p class="muted">'+esc(a.note)+'</p>':''}${pipelineHtml(a.status)}</div>`).join('');
}
function clearAppFilters(){['appSearch','appFilterStatus','appFilterKind'].forEach(id=>{if($(id))$(id).value='';});renderApps();}
async function setAppStatus(id,status){
 const a=APPS.find(x=>x.id===id);if(!a)return;a.status=status;renderApps();
 try{await api('/api/applications',{method:'POST',body:a});}catch(e){alert(e.message);loadApps();}
}
function resetAppForm(){appEditId=null;
 ['aTitle','aUrl','aNote','aDeadline'].forEach(id=>{if($(id))$(id).value='';});
 if($('aStatus'))$('aStatus').value='准备中';
 if($('appFormTitle'))$('appFormTitle').textContent='新增申请';
 if($('appSaveBtn'))$('appSaveBtn').textContent='新增申请';
 if($('appCancelBtn'))$('appCancelBtn').style.display='none';
}
function editApp(id){const a=APPS.find(x=>x.id===id);if(!a)return;appEditId=id;
 $('aTitle').value=a.title||'';$('aKind').value=a.kind||'camp';$('aStatus').value=a.status;
 $('aDeadline').value=a.deadline||'';$('aUrl').value=a.url||'';$('aNote').value=a.note||'';
 $('appFormTitle').textContent='编辑申请';$('appSaveBtn').textContent='保存修改';$('appCancelBtn').style.display='';
 $('aTitle').scrollIntoView({behavior:'smooth',block:'center'});$('aTitle').focus();
}
function cancelEditApp(){resetAppForm();}
async function addApp(ev){
 if(!me||!token){alert('登录后才能保存申请，申请按账号保存不会掉。');location.href='account.html';return;}
 const a={title:$('aTitle').value.trim(),kind:$('aKind').value,status:$('aStatus').value,
  note:$('aNote').value.trim(),deadline:$('aDeadline').value,url:$('aUrl')?$('aUrl').value.trim():''};
 if(appEditId)a.id=appEditId;
 if(!markErr('aTitle',!a.title))return alert('先填营地/岗位/赞助商名字');
 if(a.url&&!/^https?:\/\//.test(a.url)){markErr('aUrl',true);return alert('官网链接要以 https:// 开头');}
 const done=busy(ev&&ev.target,'保存中…');
 try{await api('/api/applications',{method:'POST',body:a});resetAppForm();await loadApps();}
 catch(e){alert(e.message);}finally{done();}
}
function quickAdd(title,kind,url){
 localStorage.setItem('camp_quickadd',JSON.stringify({title,kind,url:url||''}));
 if($('aTitle')&&me){applyQuickAdd();window.scrollTo({top:0,behavior:'smooth'});return;}
 location.href='applications.html';
}
function applyQuickAdd(){try{const q=JSON.parse(localStorage.getItem('camp_quickadd')||'null');
 if(q&&$('aTitle')&&me){$('aTitle').value=q.title;$('aKind').value=q.kind==='sponsor'?'sponsor':q.kind;
  if($('aUrl')&&q.url)$('aUrl').value=q.url;localStorage.removeItem('camp_quickadd');}}catch(e){}}
async function delApp(id){
 const a=APPS.find(x=>x.id===id);
 if(!confirm('删除申请「'+(a?a.title:'')+'」？'))return;
 try{await api('/api/applications',{method:'DELETE',body:{id}});if(appEditId===id)resetAppForm();await loadApps();}
 catch(e){alert(e.message);}
}
['appSearch','appFilterStatus','appFilterKind','appSort'].forEach(id=>{if($(id))$(id).addEventListener('input',renderApps);});
function quickAddCamp(ci){const c=CAMPS[ci];if(c)quickAdd(c.name,c.kind,c.url);}
function quickAddSponsor(i){const x=SPONSORS[i];if(x)quickAdd(x.name,'sponsor',x.url);}
function calc(){const t=35+185+['cSponsor','cFlight','cOther'].reduce((s,id)=>s+Math.max(0,+$(''+id).value||0),0);$('cTotal').textContent='总计约 $'+t.toLocaleString();}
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
function hrScore(text,idx,bank){
 const raw=String(text||'').trim(),q=(bank||HR)[idx==null?hrI:idx];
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
 if($('hrHintOut')){$('hrHintOut').textContent='';$('hrHintOut').dataset.open='';}if($('hrScoreOut'))$('hrScoreOut').innerHTML='';hrLast=null;}
function hrNext(){hrI=(hrI+1)%HR.length;if($('hrA'))$('hrA').value='';hrShow();if($('hrA'))$('hrA').focus();}
function hrHint(force){const o=$('hrHintOut');if(!o)return;if(o.dataset.open==='1'&&!force){o.innerHTML='';o.dataset.open='';return;}o.innerHTML='<b>'+hrT('参考答法','Sample answer')+':</b> '+esc(HR[hrI].s)+'<br><span class="muted">'+esc(hrT(HR[hrI].h,HR[hrI].he))+'</span>';o.dataset.open='1';o.scrollIntoView({behavior:'smooth',block:'nearest'});}
function hrRender(r,outId){
 const out=$(outId||'hrScoreOut');if(!out)return;
 if(r.empty){out.innerHTML='<p style="color:#dc2626;font-weight:700">'+hrT('先用英文写几句再提交，空答不打分。','Write a few sentences in English first — empty answers are not scored.')+'</p>';return;}
 const en=hrLang()==='en',gradeTxt={A:en?'Excellent':'优秀',B:en?'Good':'良好',C:en?'Pass':'合格',D:en?'Needs work':'待提高',E:en?'Practice more':'重练'}[r.grade];
 const tips=[];
 if(r.wc<60)tips.push(en?'Add more detail: aim for 60-120 words with a concrete example.':'再写具体点：60-120 词，加一个真实例子。');
 if(r.wc>140)tips.push(en?'Trim it: interview answers work best under ~120 words.':'太长了，面试回答压到 120 词左右。');
 r.missingKeys.forEach(g=>tips.push((en?'Cover: ':'补上：')+(en?g[1]:g[0])));
 if(!r.structParts[1])tips.push(en?'Add a past experience (last summer / I taught / I volunteered...).':'加一段过去经历（last summer / I taught / I volunteered…）。');
 if(!r.structParts[3])tips.push(en?'End politely: “Thank you” / “I look forward to...”.':'结尾礼貌收束：Thank you / I look forward to…。');
 if(!tips.length)tips.push(en?'Strong answer — practice saying it out loud in 45-60 seconds.':'答得很好，练到能 45-60 秒流畅说出来。');
 /* 综合评价 + 稳妥度 + 预估通过率 + 五维条形 + 改进优先级 */
 const dimNames=r.parts.map(x=>en?x.label[1]:x.label[0]);
 const ratios=r.parts.map(x=>x.max?x.score/x.max:0);
 const strong=dimNames.filter((_,i)=>ratios[i]>=0.8),weak=dimNames.filter((_,i)=>ratios[i]<0.6);
 const keyRatio=ratios[1]||0,gramRatio=ratios[3]||0;
 const passRate=Math.max(3,Math.min(97,Math.round((r.total-35)*1.6+(keyRatio-0.5)*10+(gramRatio-0.5)*6)));
 const stability=r.total>=85?(en?'Solid':'稳'):r.total>=70?(en?'Fairly solid':'较稳'):r.total>=55?(en?'Shaky':'悬'):(en?'At risk':'危险');
 const evalTxt=en
  ?('Overall this answer is '+(r.total>=80?'strong':r.total>=65?'workable':r.total>=50?'below the bar':'not ready yet')
    +(strong.length?'. Strengths: '+strong.join(', '):'')
    +(weak.length?'. Weak spots: '+weak.join(', ')+', which is where an interviewer would push next.':'. No obvious weak dimension.')
    +' Estimated pass chance about '+passRate+'% (estimate only, for practice reference).')
  :('综合看，这道回答'+(r.total>=80?'已经很能打':r.total>=65?'基本能过关':r.total>=50?'还在及格线下':'还没准备好')
    +(strong.length?'，强项在'+strong.join('、'):'')
    +(weak.length?'；短板在'+weak.join('、')+'，面试官追问大概率从这里下手。':'；五维没有明显短板。')
    +'按分数、切题和语法综合估算，预估通过率约 '+passRate+'%（仅供练习参考，不代表真实录取）。');
 const prio=[];
 r.missingKeys.forEach(g=>prio.push((en?'Cover the missing point: ':'先补切题点：')+(en?g[1]:g[0])));
 if(ratios[2]<0.6)prio.push(en?'Fix structure: opening → experience → skills → polite closing.':'先修结构：开头→经历→技能→礼貌结尾。');
 if(ratios[3]<0.6)prio.push(en?'Clean up grammar basics: capitals, periods, subject-verb agreement.':'先清语法基础：大小写、句号、主谓一致。');
 if(r.wc<60)prio.push(en?'Lengthen to 60-120 words with one concrete example.':'篇幅补到 60-120 词，加一个真实例子。');
 if(r.wc>140)prio.push(en?'Trim to about 120 words; cut repetition.':'压到 120 词左右，删重复。');
 r.missingPoints.forEach(g=>prio.push((en?'Add sample point: ':'补参考要点：')+(en?g[1]:g[0])));
 if(!prio.length)prio.push(en?'Polish delivery: say it aloud in 45-60 seconds, naturally.':'最后练口头表达：45-60 秒自然说完。');
 const bars=r.parts.map((x,i)=>'<div style="display:grid;grid-template-columns:86px 1fr 52px;gap:8px;align-items:center;margin:5px 0">'
  +'<span>'+esc(dimNames[i])+'</span>'
  +'<span style="height:10px;background:rgba(127,127,127,.25);border-radius:99px;overflow:hidden;display:block">'
  +'<span style="display:block;height:100%;width:'+Math.round(ratios[i]*100)+'%;background:'+(ratios[i]>=0.8?'#22c55e':ratios[i]>=0.6?'#f7b500':'#dc2626')+'"></span></span>'
  +'<b>'+x.score+'/'+x.max+'</b></div>').join('');
 const extra='<p style="margin:10px 0"><b>'+(en?'Overall evaluation':'综合评价')+':</b> '+esc(evalTxt)+'</p>'
  +'<p style="margin:6px 0"><b>'+(en?'Interview stability':'面试稳妥度')+': '+stability+'</b> · <b>'
  +(en?'Estimated pass rate':'预估通过率')+': '+passRate+'%</b> <span class="muted">('+(en?'estimate only':'仅供参考')+')</span></p>'
  +'<p style="margin:8px 0"><b>'+(en?'Five dimensions':'五维评分')+':</b></p>'+bars
  +'<p style="margin:8px 0"><b>'+(en?'Improvement priorities':'改进优先级')+':</b></p><ol style="margin:4px 0 4px 20px">'
  +prio.slice(0,5).map((t,i)=>'<li><b>P'+(i+1)+'</b> '+esc(t)+'</li>').join('')+'</ol>';
 out.innerHTML='<div style="border:2px solid currentColor;border-radius:14px;padding:12px;margin:10px 0">'
 +'<div style="font-size:28px;font-weight:800">'+r.total+' / 100 <span style="font-size:16px">'+r.grade+' · '+gradeTxt+'</span></div>'
 +'<div style="height:10px;background:rgba(127,127,127,.25);border-radius:99px;overflow:hidden;margin:8px 0"><div style="height:100%;width:'+r.total+'%;background:'+(r.total>=80?'#22c55e':r.total>=60?'#f7b500':'#dc2626')+'"></div></div>'
 +r.parts.map(x=>'<p style="margin:6px 0"><b>'+esc(en?x.label[1]:x.label[0])+' '+x.score+'/'+x.max+'</b><br><span class="muted">'+esc(en?x.note[1]:x.note[0])+'</span></p>').join('')
 +'<p style="margin:8px 0"><b>'+(en?'Improve next':'改进建议')+':</b></p><ul style="margin:4px 0 4px 18px">'+tips.slice(0,5).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'
 +extra+'</div>';
}
function hrSubmit(){const r=hrScore($('hrA')?$('hrA').value:'',hrI);hrLast=r;hrRender(r);
 if(r.empty){if($('hrA'))$('hrA').focus();return;}
 try{const sc=JSON.parse(localStorage.getItem('camp_hr_scores')||'{}');sc[hrI]={total:r.total,
  parts:r.parts.map(x=>x.max?x.score/x.max:0)};localStorage.setItem('camp_hr_scores',JSON.stringify(sc));}catch(e){}
 renderHrReport();}
function renderHrReport(){const el=$('hrReport');if(!el)return;
 let sc={};try{sc=JSON.parse(localStorage.getItem('camp_hr_scores')||'{}')}catch(e){}
 const done=Object.keys(sc).length,en=hrLang()==='en';
 if(!done){el.innerHTML='<p class="muted">'+(en?'Finish questions to build your total report (0/'+HR.length+' done).':'做完题目这里出总报告（已完成 0/'+HR.length+' 题）。')+'</p>';return;}
 const totals=Object.values(sc).map(x=>x.total),avg=Math.round(totals.reduce((a,b)=>a+b,0)/totals.length);
 const passRate=Math.max(3,Math.min(97,Math.round((avg-35)*1.6)));
 const dimAvg=[0,1,2,3,4].map(i=>Object.values(sc).reduce((a,x)=>a+(x.parts[i]||0),0)/done);
 const dimNames=en?['Length','On-topic','Structure','Grammar','Key points']:['篇幅','切题','结构','语法','要点'];
 const weak=dimNames.filter((_,i)=>dimAvg[i]<0.65);
 const all=done>=HR.length;
 const advice=avg>=80?(en?'Ready to apply — keep polishing delivery.':'可以投递了，边投边练口头表达。')
  :avg>=65?(en?'Close: fix weak dimensions, then apply.':'接近了：补完薄弱项就可以投。')
  :(en?'Not yet: practice more before applying.':'先别投：再练几轮把平均分拉到 65+。');
 el.innerHTML='<h4>'+(en?'Total report':'总报告')+' ('+done+'/'+HR.length+')</h4>'
 +'<p>'+(en?'Average':'平均分')+': <b>'+avg+'</b> · '+(en?'Estimated pass rate':'预估通过率')+': <b>'+passRate+'%</b> <span class="muted">('+(en?'estimate only':'仅供参考')+')</span></p>'
 +'<p>'+(en?'Weak dimensions':'薄弱项')+': <b>'+(weak.length?weak.join(en?', ':'、'):(en?'none obvious':'无明显薄弱项'))+'</b></p>'
 +dimNames.map((n,i)=>'<div style="display:grid;grid-template-columns:86px 1fr 52px;gap:8px;align-items:center;margin:5px 0"><span>'+n+'</span><span style="height:10px;background:rgba(127,127,127,.25);border-radius:99px;overflow:hidden;display:block"><span style="display:block;height:100%;width:'+Math.round(dimAvg[i]*100)+'%;background:'+(dimAvg[i]>=0.8?'#22c55e':dimAvg[i]>=0.65?'#f7b500':'#dc2626')+'"></span></span><b>'+Math.round(dimAvg[i]*100)+'%</b></div>').join('')
 +(all?'<p><b>'+(en?'Apply now?':'是否建议投递')+': '+advice+'</b></p>'
      :'<p class="muted">'+(en?'Finish all '+HR.length+' for the apply-or-not verdict.':'做完 '+HR.length+' 题出是否建议投递结论。')+'</p>')
 +'<button class="btn" onclick="resetHrScores()">'+(en?'Reset scores':'重置成绩')+'</button>';}
function resetHrScores(){localStorage.removeItem('camp_hr_scores');renderHrReport();}
if($('hrReport'))renderHrReport();
if($('hrQ'))hrShow();
if($('langBtn'))$('langBtn').addEventListener('click',()=>setTimeout(()=>{if(hrLast)hrRender(hrLast);if($('hrHintOut')&&$('hrHintOut').textContent)hrHint(true);renderHrReport();},80));
/*HR-SCORE-END*/

let adminLoading=false,adminLoaded=false;
async function loadAdmin(force){if(!$('adminOut'))return;
 if(!me||!me.isAdmin){$('adminOut').textContent='只有管理员能看。';return;}
 if(adminLoading||(adminLoaded&&!force))return;
 adminLoading=true;$('adminOut').innerHTML='<p class="muted">加载用户列表中…</p>';
 try{
  const [stats,users]=await Promise.all([api('/api/admin/stats',{timeoutMs:5000}),api('/api/admin/users',{timeoutMs:5000})]);
  window.__adminUsers=users.users||[];
  $('adminOut').innerHTML=`<div class="card"><h3>用户 ${stats.users}</h3></div>
  <div class="card"><h3>用户列表</h3><input id="adminUserSearch" placeholder="搜索用户名 / 邮箱" oninput="renderAdminUsers()"><div id="adminUserList"></div></div>`;
  renderAdminUsers();adminLoaded=true;
 }catch(e){adminLoaded=false;$('adminOut').innerHTML='<p class="msg">加载失败：'+esc(e.message)+' </p><button class="btn primary" onclick="loadAdmin(true)">重试</button>';}
 finally{adminLoading=false;}
}
function renderAdminUsers(){const q=(($('adminUserSearch')||{}).value||'').toLowerCase();const list=(window.__adminUsers||[]).filter(u=>!q||u.username.toLowerCase().includes(q)||u.email.toLowerCase().includes(q));
 $('adminUserList').innerHTML=list.length?list.map(u=>`<div class="admin-user"><div class="au-main"><b>${esc(u.username)}${isAdminUser(u)?'（管理员）':''}</b><span class="au-status${u.banned?' banned':''}">${u.banned?'已封号':'正常'}</span></div><div class="au-email">${esc(u.email)}</div><div class="au-meta">注册时间 ${new Date(u.created_at*1000).toLocaleDateString()}</div>${isAdminUser(u)?'':`<div class="au-actions"><button class="btn" onclick="adminUserAction(${u.id},'${u.banned?'unban':'ban'}')">${u.banned?'解封':'封号'}</button><button class="btn" onclick="adminResetPw(${u.id})">重置密码</button><button class="btn" onclick="adminUserAction(${u.id},'delete')">删用户</button></div>`}</div>`).join(''):'<p>没有符合的用户</p>';}
addEventListener('hashchange',()=>{if(location.hash==='#admin'){history.replaceState(null,'',location.pathname+location.search);if($('adminSection')){$('adminSection').scrollIntoView({behavior:'smooth'});if(me&&me.isAdmin)loadAdmin();}}});
async function adminUserAction(id,action){const u=(window.__adminUsers||[]).find(x=>x.id===id);if(!u)return;if(isAdminUser(u)){$('adminMsg').textContent='不能操作管理员账号。';return;}const label={ban:'封号',unban:'解封',delete:'删除用户'}[action];
 if(!confirm('确认'+label+' '+u.username+'？'+(action==='delete'?'其申请和收藏一并删除，不可恢复。':'')))return;
 try{await api('/api/admin/users/'+action,{method:'POST',body:{id}});$('adminMsg').textContent='已'+label+' '+u.username;loadAdmin(true);}catch(e){$('adminMsg').textContent=e.message;}}
async function adminResetPw(id){const u=(window.__adminUsers||[]).find(x=>x.id===id);if(!u)return;if(isAdminUser(u)){$('adminMsg').textContent='不能操作管理员账号。';return;}const pw=prompt('给 '+u.username+' 设新密码（至少6位）');if(!pw)return;if(pw.length<6){alert('密码至少6位');return;}
 try{await api('/api/admin/users/reset-password',{method:'POST',body:{id,password:pw}});$('adminMsg').textContent='已重置 '+u.username+' 的密码';}catch(e){$('adminMsg').textContent=e.message;}}
(async()=>{
 fillFilters();renderCamps();renderSponsors();renderAuth();loadApps();loadFavs();
 const hp=location.hash.slice(1);if(hp==='admin'){history.replaceState(null,'',location.pathname+location.search);if(curFile()!=='account.html'&&curFile()!=='account'){location.replace('account.html');return;}if($('adminSection')){setTimeout(()=>$('adminSection').scrollIntoView(),50);if(me&&me.isAdmin)loadAdmin();}}
else if(hp&&PAGE_FILE[hp]&&PAGE_FILE[hp]!==curFile()){location.replace(PAGE_FILE[hp]+'#'+hp);return;}
else if(hp&&$('page-'+hp)){const el=$('page-'+hp);setTimeout(()=>el.scrollIntoView(),50);}
const qs=new URLSearchParams(location.search);
if($('q')&&qs.get('q'))$('q').value=qs.get('q');
if($('fKind')&&qs.get('kind'))$('fKind').value=qs.get('kind');
if($('fState')&&qs.get('state'))$('fState').value=qs.get('state');
if($('campList'))renderCamps();
if($('mKind')&&qs.get('kind')){$('mKind').value=qs.get('kind');if(qs.get('skills'))$('mSkills').value=qs.get('skills');doMatch();}
 if(token){try{me=(await api('/api/me')).user;localStorage.setItem('camp_user',JSON.stringify(me));renderAuth();loadFavs();loadApps();applyQuickAdd();if(me.isAdmin&&$('adminSection'))loadAdmin();}catch(e){if(/还没登录|登录过期/.test(e.message||'')){token='';me=null;adminLoaded=false;window.__adminUsers=[];localStorage.removeItem('camp_token');localStorage.removeItem('camp_user');renderAuth();}}}
(async()=>{
 try{const d=await api('/api/data');window.__campData=d.data||{};if(window.__syncStats)window.__syncStats();
  if(Array.isArray(d.data.sponsors)&&d.data.sponsors.length){SPONSORS=d.data.sponsors;renderSponsors();}
  if(Array.isArray(d.data.camps)&&d.data.camps.length){CAMPS=d.data.camps;if($('fState')){$('fState').innerHTML='<option value="">全部州</option>';$('fSkill').innerHTML='<option value="">全部技能</option>';}fillFilters();renderCamps();}
 }catch(e){}
})();
})();


document.body.style.setProperty('--wm','1');
(function(){const st='美国 ALABAMA 阿拉巴马 · ALASKA 阿拉斯加 · ARIZONA 亚利桑那 · ARKANSAS 阿肯色 · CALIFORNIA 加利福尼亚 · COLORADO 科罗拉多 · CONNECTICUT 康涅狄格 · DELAWARE 特拉华 · FLORIDA 佛罗里达 · GEORGIA 佐治亚 · HAWAII 夏威夷 · IDAHO 爱达荷 · ILLINOIS 伊利诺伊 · INDIANA 印第安纳 · IOWA 艾奥瓦 · KANSAS 堪萨斯 · KENTUCKY 肯塔基 · LOUISIANA 路易斯安那 · MAINE 缅因 · MARYLAND 马里兰 · MASSACHUSETTS 马萨诸塞 · MICHIGAN 密歇根 · MINNESOTA 明尼苏达 · MISSISSIPPI 密西西比 · MISSOURI 密苏里 · MONTANA 蒙大拿 · NEBRASKA 内布拉斯加 · NEVADA 内华达 · NEW HAMPSHIRE 新罕布什尔 · NEW JERSEY 新泽西 · NEW MEXICO 新墨西哥 · NEW YORK 纽约 · NORTH CAROLINA 北卡罗来纳 · NORTH DAKOTA 北达科他 · OHIO 俄亥俄 · OKLAHOMA 俄克拉荷马 · OREGON 俄勒冈 · PENNSYLVANIA 宾夕法尼亚 · RHODE ISLAND 罗德岛 · SOUTH CAROLINA 南卡罗来纳 · SOUTH DAKOTA 南达科他 · TENNESSEE 田纳西 · TEXAS 得克萨斯 · UTAH 犹他 · VERMONT 佛蒙特 · VIRGINIA 弗吉尼亚 · WASHINGTON 华盛顿 · WEST VIRGINIA 西弗吉尼亚 · WISCONSIN 威斯康星 · WYOMING 怀俄明 · ';const el=document.createElement('div');el.textContent=(st.repeat(6));el.setAttribute('aria-hidden','true');el.setAttribute('data-no-i18n','');el.style.cssText='position:fixed;inset:-25%;z-index:0;pointer-events:none;transform:rotate(-12deg);opacity:.05;font-size:24px;font-weight:800;line-height:2.1;color:#333;overflow:hidden';document.body.prepend(el);})();
function homeSearch(){location.href='find.html?q='+encodeURIComponent($('homeQ').value.trim());}
let diagSel=new Set();
(function(){if(!$('diagSkills'))return;const skills=[...new Set(CAMPS.flatMap(c=>c.skills))];
$('diagSkills').innerHTML=skills.map(s=>`<button class="chip" onclick="diagChip(this,'${s}')">${s}</button>`).join('');
[...new Set(CAMPS.map(c=>c.state))].forEach(s=>$('diagState').innerHTML+=`<option>${s}</option>`);})();
function diagChip(btn,s){if(diagSel.has(s)){diagSel.delete(s);btn.classList.remove('on');}
else{if(diagSel.size>=3){alert(tt('最多选3个技能','Pick at most 3 skills'));return;}diagSel.add(s);btn.classList.add('on');}}
function diagGo(){const kind=$('diagKind').value,st=$('diagState').value,skills=[...diagSel];
const scored=CAMPS.filter(c=>c.kind===kind&&(!st||c.state===st)).map(c=>({c,score:c.skills.filter(x=>skills.includes(x)).length})).sort((a,b)=>b.score-a.score);
$('diagOut').innerHTML='<h3>为你推荐</h3>'+(scored.length?scored.slice(0,6).map(({c,score})=>`<p>${score?'⭐'.repeat(score):'·'} ${esc(c.name)}（${esc(c.state)}）</p>`).join(''):'<p>这个组合暂无条目，换个州试试。</p>')
+'<button class="btn yellow" onclick="diagToFind()">去找营地看全部 →</button> <button class="btn" onclick="diagToMatch()">打开智能匹配</button>';}
function diagToFind(){location.href='find.html?kind='+$('diagKind').value+'&state='+encodeURIComponent($('diagState').value)+'&q='+encodeURIComponent([...diagSel][0]||'');}
function diagToMatch(){location.href='match.html?kind='+$('diagKind').value+'&skills='+encodeURIComponent([...diagSel].join(','));}
if($('stats'))new IntersectionObserver((es,obs)=>{es.forEach(e=>{if(!e.isIntersecting)return;obs.disconnect();
document.querySelectorAll('#stats [data-count]').forEach(b=>{const end=+b.dataset.count;let cur=0;const step=Math.max(1,Math.round(end/30));const t=setInterval(()=>{cur=Math.min(end,cur+step);b.textContent=cur;if(cur>=end){clearInterval(t);b.dataset.done='1';}},40);});});},{threshold:.3}).observe($('stats'));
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
var D={"选一个工具，点进去单独用，宽敞不挤。":"Pick a tool and open it on its own page.","打开工具 →":"Open tool →","← 返回工具箱":"← Back to Toolbox","费用计算器":"Cost calculator","DIY 时间线":"DIY timeline","HR 模拟面试":"HR mock interview","投递邮件生成器":"Application email generator","倒计时 / 关键日期":"Countdown / key dates","面签模拟问答":"Visa interview mock Q&A","算清 sponsor、机票、SEVIS、签证一共要花多少。":"Total up sponsor, flights, SEVIS and visa costs.","从 9 月准备到入境报到，每一步什么时候做。":"When to do each step, from September prep to arrival check-in.","12 道英文面试题，提交打分、综合评价、通过率。":"12 English interview questions with scoring, review and pass-rate estimate.","填几个空，生成可直接复制的英文投递邮件。":"Fill a few fields, get a copy-ready English application email.","时薪×工时×周数，扣掉费用还剩多少。":"Wage × hours × weeks, minus costs — what is left.","offer 目标日、面签日、出发日还剩几天。":"Days left to your offer target, visa interview and departure.","6 道面签常见题，英文作答打分练手。":"6 common visa questions — answer in English and get scored.","自己找营地，自己拿 Offer": "Find your own camp, get your own offer", "自己找营地，": "Find your own camp,", "自己拿 Offer": "get your own offer", "纯公益 · 免费": "Non-profit · Free", "纯公益免费": "free & non-profit", "纯公益": "Non-profit", "首页": "Home", "找营地/岗位": "Find Camps / Jobs", "找营地 / 岗位": "Find Camps / Jobs", "赞助商目录 · DIY 分类": "Sponsor Directory · DIY", "赞助商": "Sponsors", "智能匹配": "Smart Match", "我的申请": "My Applications", "我的收藏": "My Favorites", "收藏": "Save", "已收藏": "Saved", "取消收藏": "Remove", "还没收藏": "No favorites yet", "登录后收藏按账号保存，换设备也在。": "Favorites are saved to your account after login.", "工具箱": "Toolbox", "DIY指南": "DIY Guide", "DIY 全流程指南": "DIY Step-by-Step Guide", "费用明细": "Costs", "选岗避坑": "Avoid Pitfalls", "常见问题": "FAQ", "管理员面板": "Admin Panel", "管理员": "Admin", "登录 / 注册": "Log in / Sign up", "省掉中介匹配费": "Skip agency placement fees", "1分钟选营匹配诊断": "1-minute camp match check", "看哪些赞助商支持 DIY": "See DIY-friendly sponsors", "搜索": "Search", "数据源": "Data sources", "赞助商收录（家）": "Sponsors listed", "官网明示支持 DIY（家）": "Officially DIY-friendly", "营地/岗位条目（示例已标注）": "Camp/job listings (samples marked)", "功能页面与工具": "Pages & tools", "第1步：选你的技能（最多3个）": "Step 1: Pick your skills (max 3)", "第2步：选偏好": "Step 2: Preferences", "第3步：出推荐结果": "Step 3: Get recommendations", "SWT 岗位": "SWT Jobs", "全部州": "All states", "全部类别": "All types", "全部技能": "All skills", "全部": "All", "18+ 带孩子教活动，包食宿常见，整夏收入常见 $2000+。": "Ages 18+, lead kids' activities; room & board often included, $2000+ per summer is common.", "在读大学生，季节工 + 旅行，中国学生须入境前落实工作。": "For enrolled university students: seasonal work + travel; Chinese students must be pre-placed.", "DIY 三步，别搞反顺序": "DIY in 3 steps — in this order", "1. 自己投": "1. Apply yourself", "筛营地/岗位，发英文邮件+简历+视频，面试拿书面 offer。": "Filter camps/jobs, send email + resume + video, interview, get a written offer.", "2. 找 Sponsor": "2. Find a sponsor", "选接受 self-placement 的 sponsor，只买 sponsorship / DS-2019 / 保险。": "Pick a sponsor that accepts self-placement; buy only sponsorship / DS-2019 / insurance.", "3. 面签出发": "3. Visa interview & go", "SEVIS $35 + 签证费 $185，面签过后再订机票。项目后 30 天只能旅行。": "SEVIS $35 + visa fee $185; book flights after approval. 30 days of travel after the program, no work.", "本站不冒充 sponsor，不承诺下签或 placed。营地数据每天查、有变化才更新。": "We are not a sponsor and never promise a visa or placement. Data is checked daily and updated when it changes.", "选岗避坑：SWT 禁家政、需驾照、病人护理、纯佣金、夜班为主；先确认住宿和交通再签 offer。": "SWT bans: domestic work, driving jobs, patient care, commission-only, mainly night shifts. Confirm housing & transport before signing.", "✅ 支持 DIY": "✅ DIY-friendly", "只做全包": "Full-service only", "待核实": "To verify", "你想走哪条？": "Which path?", "SWT（在读大学生）": "SWT (enrolled students)", "技能/偏好（逗号分隔，如 游泳,篮球,酒店）": "Skills/preferences (comma separated)", "英语水平": "English level", "能日常交流": "Conversational", "流利": "Fluent", "一般": "Basic", "给我推荐": "Recommend for me", "想投": "Want to apply", "已投递": "Applied", "面试中": "Interviewing", "拿到Offer": "Offer received", "已拒/放弃": "Rejected / dropped", "新增申请": "Add application", "费用计算器（USD）": "Cost calculator (USD)", "Sponsor 费": "Sponsor fee", "机票": "Flights", "其他（体检/背景/零花）": "Other (medical/background/pocket money)", "SEVIS $35 + 签证 $185 固定计入。": "SEVIS $35 + visa $185 included.", "DIY 时间线清单": "DIY timeline", "9-12月：定类别，筛营地/岗位，备简历+自我介绍视频": "Sep–Dec: choose path, shortlist camps/jobs, prepare resume + intro video", "12-3月：投递面试，拿书面 offer": "Dec–Mar: apply, interview, get written offer", "拿 offer 后：找支持 DIY 的 sponsor，交材料等 DS-2019": "After offer: find a DIY-friendly sponsor, submit docs, wait for DS-2019", "交 SEVIS、填 DS-160、面签": "Pay SEVIS, fill DS-160, visa interview", "面签过：买机票、保险、背景调查/体检": "After approval: flights, insurance, background check/medical", "入境后向 sponsor 报到，SEVIS check-in": "Check in with sponsor after arrival (SEVIS)", "HR 模拟面试（英文）": "HR mock interview (English)", "提交打分": "Submit & score","英文投递邮件生成器": "English application email generator","你的英文名": "Your English name","目标营地/岗位/赞助商": "Target camp / job / sponsor","技能（英文）": "Skills (in English)","开始日期": "Start date","结束日期": "End date","经历一句话（英文，选填）": "Experience in one sentence (English, optional)","生成邮件": "Generate email","复制邮件": "Copy email","生成的英文邮件在这里": "Your generated email appears here","收入估算器": "Income estimator","时薪（USD）": "Hourly wage (USD)","每周工时": "Hours per week","工作周数": "Weeks of work","项目总费用（USD）": "Total program cost (USD)","每周住宿（USD，包食宿填0）": "Weekly housing (USD, 0 if included)","倒计时 / 关键日期": "Countdown / key dates","拿 offer 目标日": "Offer target date","面签日": "Visa interview date","出发日": "Departure date","面签模拟问答（英文）": "Visa interview mock Q&A (English)","清单工具（可勾选，自动保存）": "Checklists (tick & auto-save)","准备中": "Preparing","已回复": "Replied","已拒绝": "Rejected","拿到offer": "Offer received","编辑申请": "Edit application","编辑": "Edit","保存修改": "Save changes","取消编辑": "Cancel edit","总申请": "Total applications","营地/岗位/赞助商名称": "Camp / job / sponsor name","日期/截止": "Date / deadline","官网链接": "Official website link","https:// 官网申请链接（选填）": "https:// official application link (optional)","搜索名称/备注": "Search name / notes","全部状态": "All statuses","全部类型": "All types","最近更新": "Recently updated","日期最近": "Deadline soonest","按名称": "By name","先登录再管理申请": "Log in to manage applications","先登录再看收藏": "Log in to see favorites","登录后申请按账号保存，换设备也在，不会掉。": "Applications are saved to your account after login.","已登录，申请按账号保存，换设备也在。": "Signed in — applications saved to your account.","未登录：登录后申请按账号保存。": "Not signed in: log in to save applications to your account.","已登录，收藏按账号保存，换设备也在。": "Signed in — favorites saved to your account.","未登录：登录后收藏按账号保存。": "Not signed in: log in to save favorites to your account.","没有符合条件的申请": "No matching applications","没有符合条件的收藏": "No matching favorites","换个关键词或清除筛选试试。": "Try another keyword or clear filters.","看赞助商": "See sponsors","收藏总数": "Total favorites","营地": "Camps","SWT岗位": "SWT jobs","搜索收藏": "Search favorites","转为申请": "Convert to application","收藏于": "Saved on","还没有收藏": "No favorites yet","去找营地/岗位或赞助商，点 ☆ 收藏。": "Find a camp/job or sponsor and tap ☆ to save it.","准备中、已投递、面试中、拿到offer、已拒绝，全程跟踪进度。": "Track preparing, applied, interviewing, offer and rejected.","收藏的营地、岗位、赞助商都在这里，可一键转为申请。": "All your saved camps, jobs and sponsors — convert to an application in one tap.","打开我的申请": "Open My Applications","打开我的收藏": "Open My Favorites","类型": "Type","名称": "Name","地图找岗": "Map Job Finder", "下一题": "Next question", "看参考答法": "See sample answer", "DIY 不是绕过 sponsor，而是": "DIY doesn't bypass the sponsor — you", "自己找营地/岗位拿 offer，再找接受 self-placement 的 sponsor 只买 sponsorship / DS-2019 / 保险": "find your own camp/job and offer, then buy only sponsorship / DS-2019 / insurance from a self-placement sponsor", "，省掉中介匹配费。J-1 必须通过美国国务院指定的 sponsor 才能申请，自己办不了 DS-2019。": ", skipping agency fees. J-1 requires a State Department-designated sponsor; you can't issue your own DS-2019.", "🏕️ Camp Counselor 适合谁": "🏕️ Who Camp Counselor fits", "18 岁以上，学生、青年工作者、教师或有专长者": "18+, students, youth workers, teachers or specialists", "在夏令营带孩子、教活动（游泳、球类、手工、音乐等）": "Lead kids and teach activities (swimming, sports, crafts, music…)", "最长 4 个月，须提前落实营地，过面试、推荐和背景调查": "Up to 4 months; camp secured in advance, interview, references, background check", "不能做厨房、保洁、行政——那是 support staff，走 SWT 类别": "No kitchen/cleaning/admin — that's support staff under SWT", "包食宿常见，工资与美国同岗相同，整夏收入常见 $2000+（机构口径）": "Room & board often included; same pay as US staff; $2000+/summer common", "🧳 SWT 适合谁": "🧳 Who SWT fits", "境外全日制在读大学生，至少读完一学期": "Full-time university students abroad, at least one semester done", "暑假季节性工作，最长 4 个月；中国学生须入境前落实工作（pre-placed）": "Summer seasonal work up to 4 months; Chinese students must be pre-placed", "工作须与美国人有接触，工资不低于当地/联邦最低工资较高者": "Job must involve contact with Americans; pay at least the higher of state/federal minimum wage", "营地厨房/维护/保洁等 support staff 也走 SWT，须在读大学生": "Camp support staff (kitchen/maintenance/cleaning) also goes via SWT, students only", "一步步来，别搞反顺序": "Step by step, in order", "定类别": "Choose your category", "先分清走 Camp Counselor 还是 SWT。身份不符合别硬凑：不是在读大学生走不了 SWT；只想做厨房保洁走不了 Counselor。": "Camp Counselor or SWT first. Not a student? No SWT. Only want kitchen/cleaning? Not Counselor.", "自己找营地 / 岗位": "Find your own camp / job", "Camp：按州、营地类型（住宿营、日营、体育/艺术/水上专项营等）、你的技能和日期筛。SWT：按岗位类型、时薪、工时、住宿、城市筛。用本站「找营地/岗位」和「智能匹配」先缩小范围，申请季前一年 9 月到次年 3 月为主，越早选择越多。": "Camp: filter by state, camp type, skills, dates. SWT: by job type, wage, hours, housing, city. Use Find + Smart Match here; season runs Sep–Mar, earlier = more choice.", "投递 + 面试拿 Offer": "Apply + interview for an offer", "发英文邮件 + 简历 + 自我介绍视频。营地/雇主面试通过后，拿到": "Send English email + resume + intro video. After passing the interview, get a", "书面 offer / 合同": "written offer / contract", "再往下走，口头答应不算。合同里确认工资、工时、食宿、起止日期。": "before moving on — verbal promises don't count. Confirm pay, hours, room & board, dates in the contract.", "选支持 DIY 的 Sponsor": "Pick a DIY-friendly sponsor", "拿着 offer 找接受 self-placement 的 sponsor，sponsor 会审核营地/雇主是否合规（job vetting），通过后发 DS-2019。用本站「赞助商」页筛选 ✅ 支持 DIY 的，一键联系确认当年费用和材料要求。": "Take your offer to a self-placement sponsor; they vet the camp/employer, then issue the DS-2019. Filter ✅ DIY-friendly sponsors here and contact them for current fees/docs.", "交 SEVIS 费 + 填 DS-160": "Pay SEVIS + DS-160", "拿到 DS-2019 后交 SEVIS 费（SWT / Camp Counselor 为 $35），填 DS-160，预约面签，签证费 $185。": "With DS-2019 in hand: SEVIS fee $35 (SWT/Camp), DS-160, book interview, visa fee $185.", "面签": "Visa interview", "带齐材料去使领馆面签，讲清项目内容、回国计划。面签结果由签证官决定，任何人承诺包过都是假的。": "Bring all documents; explain the program and your return plan. The officer decides — anyone promising approval is lying.", "出发前准备": "Before departure", "面签过后再订机票。买好保险（sponsor 一般要求或包含），做背景调查/体检（按营地和 sponsor 要求），入境不早于 DS-2019 开始前 30 天。": "Book flights only after approval. Insurance, background check/medical as required; enter no earlier than 30 days before DS-2019 start.", "入境报到 + 工作 + 旅行": "Arrive, work, travel", "入境后按 sponsor 要求报到、做 SEVIS check-in。项目结束后有 30 天 grace period 可以旅行，但不能工作。": "Check in with your sponsor on arrival. After the program: 30-day grace period for travel, no work.", "材料清单（参考，以 sponsor 要求为准）": "Document checklist (sponsor's list wins)", "护照（有效期覆盖项目期）": "Passport (valid through program)", "英文简历 + 自我介绍视频": "English resume + intro video", "营地/雇主书面 offer 或合同": "Written camp/employer offer or contract", "在读证明（SWT 必备）/ 学历或专长证明（Camp）": "Enrollment proof (SWT) / education or specialty proof (Camp)", "推荐信（Camp 常见要求）": "Reference letters (common for Camp)", "背景调查、体检报告（按要求）": "Background check, medical report (as required)", "DS-2019、SEVIS 缴费收据、DS-160 确认页、面签预约单": "DS-2019, SEVIS receipt, DS-160 confirmation, interview appointment", "保险单、机票行程（面签后订）": "Insurance policy, flight itinerary (book after approval)", "本站纯公益免费，不冒充 sponsor，不承诺下签或 placed。": "Non-profit and free. Not a sponsor; no visa/placement promises.", "以下为参考数字，": "Reference figures only,", "以 sponsor / 营地官网当年公布为准": "check the sponsor/camp's current official prices", "，投递前自行核实。用工具箱里的费用计算器可以按你的情况算总价。": ". Verify before applying; use the Toolbox calculator for your total.", "DIY vs 中介全包，怎么省": "DIY vs agency full-service", "项目": "Item", "DIY（自己找）": "DIY (self-found)", "中介全包": "Agency package", "找营地/岗位、面试": "Finding camp/job, interviews", "自己投递，免费": "Apply yourself, free", "中介匹配，费用含在总价里": "Agency matches, fee bundled", "Sponsor / DS-2019 / 保险": "Sponsor / DS-2019 / insurance", "只买 sponsorship，参考 $685 起（见赞助商页各家标价）": "Sponsorship only, from ~$685 (see sponsor page)", "含在总价里，明细常不拆开": "Bundled, rarely itemized", "SEVIS 费": "SEVIS fee", "$35，同左": "$35, same", "签证费": "Visa fee", "$185，同左": "$185, same", "自己订，参考 $900 上下浮动大": "Book yourself, ~$900, varies a lot", "自己订或代订": "Self or agency booked", "体检/背景调查/零花": "Medical/background/pocket money", "按实际，参考预留 $300": "Actual cost, budget ~$300", "按实际": "Actual cost", "总价感": "Total feel", "主要花在 sponsor+机票+官方费用": "Mostly sponsor + flights + official fees", "通常比 DIY 高出一截匹配/服务费": "Usually well above DIY by the matching/service fee", "💡 省钱点": "💡 Where you save", "省的是中介匹配费：营地/岗位自己找，sponsor 只买 sponsorship": "You save the agency matching fee: find the camp/job yourself, buy sponsorship only", "多比几家支持 DIY 的 sponsor，费用和包含项（保险、培训）差别不小": "Compare DIY-friendly sponsors — fees and inclusions (insurance, training) vary a lot", "机票面签过后再订，提前关注、避开旺季高价日期": "Book flights after visa approval; watch prices, avoid peak dates", "Camp 包食宿常见，项目期日常开销低": "Camp often includes room & board, so daily costs stay low", "⚠️ 别省错地方": "⚠️ Don't cut the wrong corners", "SEVIS $35、签证费 $185 是官方费用，省不了": "SEVIS $35 and visa $185 are official — no way around them", "保险必须符合 sponsor 要求，别买不符合的便宜保险": "Insurance must meet sponsor rules; cheap non-compliant plans don't count", "没拿到书面 offer、没过面签前，别交大额不可退的钱": "No big non-refundable payments before written offer + visa approval", "凡是承诺包 placed、包下签收费的，基本是坑": "Anyone charging for guaranteed placement/visa is a scam", "去费用计算器算我的总价 →": "Calculate my total →", "看各家 sponsor 标价 →": "See sponsor prices →", "🧳 SWT 岗位避坑": "🧳 SWT pitfalls", "禁区岗位别碰": "Banned jobs", ":家政、需驾照的工作、病人护理、纯佣金销售、以夜班为主的岗位，都不符合 SWT 规则": ": domestic work, driving, patient care, commission-only sales, mainly night shifts — all break SWT rules", "时薪看清": "Check the wage", ":不低于当地/联邦最低工资较高者；问清小费岗的保底和实际工时": ": at least the higher minimum wage; for tipped jobs ask the guaranteed base and real hours", "工时问清": "Check the hours", ":每周多少小时、旺季淡季差多少、加班怎么算；工时太少赚不回机票": ": hours/week, peak vs slow season, overtime; too few hours won't cover flights", "住宿先落实": "Lock housing first", ":雇主提供还是自己找、多少钱、离工作地多远、有没有押金；没住宿别签": ": employer-provided or DIY, cost, distance, deposit; no housing, no signing", "交通算进去": "Count transport", ":偏远地区没车寸步难行，确认班车/步行/骑行可行": ": remote areas need a car — confirm shuttle/walk/bike works", "押金合同": "Deposits & contract", ":任何押金、扣款、提前离职罚则都写进合同再签，口头承诺不算数": ": every deposit, deduction, early-leaving penalty in writing before signing", "第二份工作": "Second jobs", ":须经 sponsor 批准并符合规则，别私自打黑工": ": need sponsor approval and must follow rules — no unauthorized work", "🏕️ Camp 避坑": "🏕️ Camp pitfalls", "岗位对不对类": "Right category?", ":Counselor 是带孩子教活动；厨房/保洁/维护是 support staff 走 SWT，别被混着报": ": Counselor = kids + activities; kitchen/cleaning/maintenance = support staff via SWT", "工资食宿写清": "Pay & board in writing", ":整夏总工资、包不包食宿、休息日怎么安排、培训期算不算钱": ": total summer pay, room & board, days off, paid training?", "营地正规性": "Camp legitimacy", ":查营地官网、ACA 等公开信息；sponsor 审核不过的营地别硬上": ": check the camp's site and ACA info; if the sponsor won't vet it, walk away", "技能别夸大": "Don't oversell skills", ":救生员、马术等专项岗要真会，面试和上岗都会验": ": lifeguard/equestrian roles get tested at interview and on site", "日期对齐": "Dates must align", ":营地起止日期和你的假期、DS-2019 日期要对得上": ": camp dates vs your break and DS-2019 dates", "背景调查": "Background check", ":Camp 必做，材料提前备好，别拖到临出发": ": required for Camp; prepare documents early", "🚩 通用红旗": "🚩 Red flags", "没书面 offer 就催交钱": "Pressured to pay before a written offer", "承诺包下签、包 placed、包赚钱": "Guaranteed visa / placement / earnings", "工资明显高于同类岗位又说不清雇主是谁": "Pay far above similar jobs, employer unclear", "让你用旅游签先入境再说": "'Just enter on a tourist visa first'", "合同不给看、不给副本": "Contract hidden or no copy given", "拿不准就先问 sponsor 是否接受这个营地/岗位，确认后再交钱。": "Unsure? Ask the sponsor if they accept this camp/job before paying anything.", "能不能绕过 sponsor，自己申请 J-1？": "Can I skip the sponsor and apply for J-1 myself?", "不能。J-1 必须通过美国国务院指定的 sponsor，sponsor 审核后发 DS-2019，凭它交 SEVIS 费、面签。DIY 省的是中介匹配费，不是绕过 sponsor。本站不冒充 sponsor。": "No. J-1 requires a designated sponsor who vets you and issues the DS-2019 for SEVIS + interview. DIY saves agency fees, not the sponsor. We are not a sponsor.", "英语要多好？": "How good must my English be?", "能日常交流、面试能讲清自己就行，Camp 带孩子和 SWT 面对顾客都更看重敢开口。用工具箱的 HR 模拟面试练常见问题，提前准备自我介绍视频。": "Conversational is enough if you can present yourself; willingness to speak matters most. Practice with the HR mock interview and prep an intro video.", "年龄和身份有什么要求？": "Age / status requirements?", "Camp Counselor：18 岁以上，学生、青年工作者、教师或有专长者。SWT：境外全日制在读大学生，至少读完一学期，中国学生须入境前落实工作。两个类别最长都是 4 个月。": "Camp Counselor: 18+, student/youth worker/teacher/specialist. SWT: full-time student abroad, 1+ semester, Chinese students pre-placed. Both max 4 months.", "能赚多少钱？": "How much can I earn?", "Camp 包食宿常见，整夏收入常见 $2000+（机构口径，以合同为准）。SWT 工资不低于当地/联邦最低工资较高者，实际收入看时薪和工时。别信包赚钱的宣传，先算清费用明细页的总成本。": "Camp often includes room & board, $2000+/summer common (per contract). SWT pay ≥ higher minimum wage; actual income depends on wage × hours. Ignore earning guarantees — total your costs first.", "被拒签怎么办？": "What if my visa is refused?", "先看拒签原因，材料和回国约束力补强后再考虑重签。面签结果由签证官决定，本站不承诺下签。没过面签前别订不可退机票、别交大额不可退费用。": "Review the refusal reason, strengthen documents and home ties before reapplying. Officers decide; we promise nothing. No non-refundable bookings before approval.", "提前回国 / 中途退出行吗？": "Can I leave early?", "可以，但要提前通知 sponsor 和营地/雇主，按合同处理工资结算。擅自离岗、失联会影响 SEVIS 状态和以后签证。项目正常结束后有 30 天 grace period 旅行，不能工作。": "Yes, but notify sponsor and camp/employer in advance and settle pay per contract. Vanishing hurts SEVIS status and future visas. Normal end = 30-day travel grace, no work.", "212(e) 两年回国要求还适用吗？": "Does the 212(e) two-year rule still apply?", "2024-12-09 Skills List 更新把中国移除，因技能清单受约束的中国 J-1 大多不再受约束；政府资助、医学培训等仍可能受约束，以 DS-2019 和签证标注为准。": "The 2024-12-09 Skills List update removed China, so most Chinese J-1s are no longer subject via the list; government funding/medical training may still apply — check your DS-2019/visa.", "这个网站收费吗？": "Does this site charge?", "纯公益免费，不收费、不卖课、不收中介费。找营地、赞助商分类、匹配、申请管理、工具箱全部免费。费用只发生在你和 sponsor、官方、航空公司之间。": "Free and non-profit: no fees, courses, or agency charges. Everything here is free; costs are only between you, the sponsor, officials and airlines.", "什么时候开始准备？": "When should I start?", "申请季前一年 9 月到次年 3 月为主，6 月初前都可能 placed，越早选择越多。先定类别，再投递拿 offer，最后找 sponsor。": "Main season Sep–Mar before the summer; placement possible into early June. Earlier = more choice. Category first, offer second, sponsor last.", "看 DIY 全流程 →": "See the full DIY guide →", "找营地/岗位 →": "Find camps / jobs →", "加载中…": "Loading…", "封号":"Ban","解封":"Unban","删用户":"Delete user","已封号":"Banned","正常":"Active","搜索用户名 / 邮箱":"Search username / email","没有符合的用户":"No matching users","状态":"Status","操作":"Actions", "保存": "Save", "· 纯公益免费，不收费、不卖课、不收中介费": "· Free & non-profit, no fees or courses", "联系：WhatsApp world.su · 邮箱": "Contact: WhatsApp world.su · Email", "本站不冒充 sponsor，不承诺下签或 placed；费用与政策以 sponsor / 营地官网为准，投递前请自行核实。": "Not a sponsor; no visa/placement promises. Fees & policies per sponsor/camp official sites — verify before applying.", "本站独立账号，用户名或邮箱登录，注册用邮箱验证码。": "Standalone account: log in with username or email; sign up with an email code.", "登录": "Log in", "注册": "Sign up", "找回密码": "Forgot password", "发码": "Send code", "重置密码": "Reset password", "快速搜营地/岗位名称，如 Virginia、酒店、游泳…": "Search camp/job, e.g. Virginia, hotel, swimming…", "搜名字/州/技能": "Search name/state/skill", "游泳, 篮球": "swimming, basketball", "营地/岗位/赞助商名字": "Camp/job/sponsor name", "备注": "Notes", "用英文写你的回答": "Write your answer in English", "用户名": "Username", "邮箱": "Email", "邮箱验证码": "Email code", "设密码（至少6位）": "Set password (6+ chars)", "密码": "Password", "新密码": "New password", "官网询价": "Ask on official site", "官网明示 Self-Placed Or Returnee Program": "Official Self-Placed / Returnee Program", "官网明示 Self Placement": "Official Self Placement", "约 €650": "~€650", "self-placement independent，营地需审核": "Self-placement; camp must be vetted", "Self-Placement 明示价": "Published self-placement price", "Self-placement，岗位需 vetting": "Self-placement; job vetting required", "self placement 须 sponsor 审核岗位住宿": "Self-placement; sponsor vets job & housing", "以全包匹配为主，未见 self-placement 说明": "Full-service matching; no self-placement mentioned", "待核实是否接受 self-placement": "Self-placement to verify", "Camp 示例 · 湖畔传统营": "Camp sample · Lakeside traditional", "Camp 示例 · 山地户外营": "Camp sample · Mountain outdoor", "Camp 示例 · 艺术营": "Camp sample · Arts", "SWT 示例 · 度假酒店前台": "SWT sample · Resort front desk", "SWT 示例 · 游乐园运营": "SWT sample · Theme park ops", "SWT 示例 · 营地 Support Staff": "SWT sample · Camp support staff", "游泳": "Swimming", "篮球": "Basketball", "徒步": "Hiking", "攀岩": "Climbing", "音乐": "Music", "美术": "Arts & crafts", "酒店": "Hotel", "英语": "English", "厨房": "Kitchen", "维护": "Maintenance", "零售": "Retail", "整夏 $2000+": "$2000+ / summer", "时薪面议": "Wage negotiable", "包食宿常见": "Room & board often included", "示例数据，投递前去营地官网核实": "Sample data — verify on the camp's site", "示例数据": "Sample data", "示例岗位类型，确认住宿交通": "Sample job type — confirm housing & transport", "示例岗位类型": "Sample job type", "示例：support 走 SWT，须在读大学生": "Sample: support staff via SWT, students only", "没找到符合的营地/岗位": "No matching camps/jobs", "换个州或技能试试，或者清除筛选看全部。": "Try another state/skill, or clear filters.", "清除筛选": "Clear filters", "这个组合下没有赞助商": "No sponsors for this combo", "清除筛选看全部": "Clear filters to see all", "家。": ".", "支持 DIY 的赞助商": "DIY-friendly sponsors", "截止": "Deadline", "状态": "Status", "删除": "Delete", "还没有申请": "No applications yet", "去找营地/岗位或赞助商，点「加入申请」加第一条。": "Find a camp/job or sponsor and add your first application.", "去找营地/岗位": "Find camps / jobs", "先填营地/岗位/赞助商名字": "Enter a camp/job/sponsor name first", "保存中…": "Saving…", "总计约": "Total ~", "简短：学校/专业、技能、带孩子或服务经验、为什么来美国营地。": "Brief: school/major, skills, kids/service experience, why a US camp.", "讲具体经历和热爱，别只说想旅游。": "Specific experience and passion, not just travel.", "先倾听安抚、陪伴活动、必要时找主管。": "Listen, comfort, join activities, escalate to a supervisor if needed.", "列 2-3 个能带活动的技能，举例。": "List 2–3 activities you can lead, with examples.", "参考：": "Sample: ", "只有管理员能看。": "Admins only.", "已保存。": "Saved.", "当前显示": "Showing", "条（共": "of", "条，示例数据已标注）": "total, samples marked)", "共": "Total", "家，其中": "sponsors,", "家官网明示支持 DIY。当前显示": "officially DIY-friendly. Showing", "家": "sponsors", "加入申请": "Add to applications", "一键联系": "Contact", "官网申请": "Official site", "复制邮件模板": "Copy email template", "想去美国营地吗？先做 1 分钟选营诊断吧 🏕️": "Want a US camp? Try the 1-minute match check 🏕️", "自己找营地、自己拿 Offer，省掉中介匹配费！": "Find your own camp & offer — skip agency fees!", "赞助商分好了：支持 DIY 的在绿色标签里哦": "Sponsors sorted: DIY-friendly ones wear the green badge", "SWT 选岗先看避坑页，别踩押金和工时的坑": "Check SWT pitfalls first — deposits and hours bite", "拿到 Offer 后找支持 DIY 的 sponsor 办 DS-2019": "After your offer, a DIY-friendly sponsor issues the DS-2019", "纯公益免费，放心用，有问题点页脚联系方式": "Free & non-profit — contact in the footer", "技能选得准，匹配才准，游泳篮球都算数！": "Pick skills well and matches get sharp — swimming & basketball count!", "上一张": "Previous", "下一张": "Next", "像素点阵美国国旗": "Pixel US flag", "美国夏令营湖边小木屋与独木舟": "US summer camp lake cabin and canoe", "营员夜晚围篝火": "Campers around a campfire", "Camp Counselor 带营员户外活动": "Camp counselor leading outdoor activity", "SWT 度假酒店泳池岗位": "SWT resort pool job", "SWT 游乐园过山车": "SWT theme park coaster","一键联系模板":"Contact template","复制模板":"Copy template","已复制":"Copied","邮件打开":"Open in mail app","中文版本（仅供核对，复制只复制英文版）":"Chinese version (for checking only — copy copies English only)","官网招聘页":"Official jobs page","✅ 已核实":"✅ Verified","示例":"Sample","条，真实官网来源）":" listings, verified official sources)","推荐营地/岗位":"Recommended camps / jobs","先填 1-3 个技能（如 游泳,篮球 或 swimming, basketball），再点推荐。":"Enter 1-3 skills first (e.g. swimming, basketball), then tap Recommend.","真实营地/岗位条目":"Real camp/job listings","功能页面":"Pages","回到顶部":"Back to top","为你推荐":"Recommended for you","去找营地看全部 →":"See all in Find →","打开智能匹配":"Open Smart Match","这个组合暂无条目，换个州试试。":"No listings for this combo — try another state.","退出登录":"Log out","加载失败":"Failed to load","重试":"Retry","登录中…":"Signing in…","发送中…":"Sending…","注册中…":"Signing up…","重置中…":"Resetting…","处理中…":"Working…","后重发":"s to resend","用户列表":"Users","注册时间":"Joined","申请":"Applications","搜小镇/州名，如 Naples、Maine、Ohio":"Search town/state, e.g. Naples, Maine, Ohio","半径：全部":"Radius: all","英里":"mi","30 个真实营地/岗位按城镇打点，点标记或左侧卡片联动。坐标为城镇级，精确地址以官网为准。":"30 real camps/jobs plotted by town — tap a pin or a card. Town-level coordinates; exact address per official site.","主题":"Subject","问候":"Greeting","正文":"Body","经历":"Experience","结尾":"Closing","落款":"Sign-off","日期填反了：结束日期早于开始日期，邮件里已改成整个夏季都可以，请改对日期后重新生成。":"Dates are reversed (end before start) — email says full summer instead; fix the dates and regenerate.","登录注册 · Camp&SWT Leader":"Log in / Sign up · Camp&SWT Leader","我的申请 · Camp&SWT Leader":"My Applications · Camp&SWT Leader","我的收藏 · Camp&SWT Leader":"My Favorites · Camp&SWT Leader","找营地/岗位 · Camp&SWT Leader":"Find Camps / Jobs · Camp&SWT Leader","DIY指南 · Camp&SWT Leader":"DIY Guide · Camp&SWT Leader","Camp&SWT Leader · 自己找营地，自己拿 Offer":"Camp&SWT Leader · Find your own camp, get your own offer","地图找岗 · Camp&SWT Leader":"Map Job Finder · Camp&SWT Leader","智能匹配 · Camp&SWT Leader":"Smart Match · Camp&SWT Leader","赞助商 · Camp&SWT Leader":"Sponsors · Camp&SWT Leader","费用计算器 · Camp&SWT Leader":"Cost Calculator · Camp&SWT Leader","倒计时 · Camp&SWT Leader":"Countdown · Camp&SWT Leader","投递邮件生成器 · Camp&SWT Leader":"Email Generator · Camp&SWT Leader","HR模拟面试 · Camp&SWT Leader":"HR Mock Interview · Camp&SWT Leader","收入估算器 · Camp&SWT Leader":"Income Estimator · Camp&SWT Leader","DIY时间线 · Camp&SWT Leader":"DIY Timeline · Camp&SWT Leader","面签模拟 · Camp&SWT Leader":"Visa Mock Q&A · Camp&SWT Leader","工具箱 · Camp&SWT Leader":"Toolbox · Camp&SWT Leader","休闲活动":"Recreation","住宿辅导员":"Bunk counselor","体育教练":"Sports coach","体育运动":"Sports","前台":"Front desk","厨房工作":"Kitchen","后勤支持":"Support staff","咖啡师":"Barista","啦啦操":"Cheerleading","园区服务":"Park services","客房服务":"Housekeeping","宾客服务":"Guest services","帆船":"Sailing","戏剧":"Drama","户外探险":"Outdoor adventure","户外服务":"Outdoor services","摄影摄像":"Photo/video","救生员":"Lifeguard","服务员":"Server","棒球":"Baseball","水上乐园":"Water park","水上活动":"Water activities","水岸活动":"Waterfront","水疗服务":"Spa","洗碗":"Dishwashing","游乐设施":"Rides","游乐设施操作":"Ride operations","游泳教练":"Swim coach","滑水":"Water skiing","演艺活动":"Entertainment","烹饪":"Cooking","绳索攀岩":"Ropes & climbing","绳索课程":"Ropes course","网球":"Tennis","舞蹈":"Dance","艺术":"Arts","艺术手工":"Arts & crafts","足球":"Soccer","陆地运动":"Land sports","陶艺":"Pottery","食品准备":"Food prep","餐饮服务":"Food service","马术":"Equestrian","高尔夫":"Golf","高空探险":"High adventure","高空绳索":"High ropes","赞助商目录 · Camp&SWT Leader":"Sponsor Directory \u00b7 Camp&SWT Leader","倒计时 / 关键日期 · Camp&SWT Leader":"Countdown / Key Dates \u00b7 Camp&SWT Leader","HR 模拟面试 · Camp&SWT Leader":"HR Mock Interview \u00b7 Camp&SWT Leader","DIY 时间线 · Camp&SWT Leader":"DIY Timeline \u00b7 Camp&SWT Leader","面签模拟问答 · Camp&SWT Leader":"Visa Mock Q&A \u00b7 Camp&SWT Leader","：家政、需驾照的工作、病人护理、纯佣金销售、以夜班为主的岗位，都不符合 SWT 规则":"： domestic work, driving, patient care, commission-only sales, mainly night shifts — all break SWT rules","：不低于当地/联邦最低工资较高者；问清小费岗的保底和实际工时":"： at least the higher minimum wage; for tipped jobs ask the guaranteed base and real hours","：每周多少小时、旺季淡季差多少、加班怎么算；工时太少赚不回机票":"： hours/week, peak vs slow season, overtime; too few hours won't cover flights","：雇主提供还是自己找、多少钱、离工作地多远、有没有押金；没住宿别签":"： employer-provided or DIY, cost, distance, deposit; no housing, no signing","：偏远地区没车寸步难行，确认班车/步行/骑行可行":"： remote areas need a car — confirm shuttle/walk/bike works","：任何押金、扣款、提前离职罚则都写进合同再签，口头承诺不算数":"： every deposit, deduction, early-leaving penalty in writing before signing","：须经 sponsor 批准并符合规则，别私自打黑工":"： need sponsor approval and must follow rules — no unauthorized work","：Counselor 是带孩子教活动；厨房/保洁/维护是 support staff 走 SWT，别被混着报":"： Counselor = kids + activities; kitchen/cleaning/maintenance = support staff via SWT","：整夏总工资、包不包食宿、休息日怎么安排、培训期算不算钱":"： total summer pay, room & board, days off, paid training?","：查营地官网、ACA 等公开信息；sponsor 审核不过的营地别硬上":"： check the camp's site and ACA info; if the sponsor won't vet it, walk away","：救生员、马术等专项岗要真会，面试和上岗都会验":"： lifeguard/equestrian roles get tested at interview and on site","：营地起止日期和你的假期、DS-2019 日期要对得上":"： camp dates vs your break and DS-2019 dates","：Camp 必做，材料提前备好，别拖到临出发":"： required for Camp; prepare documents early"},keys=Object.keys(D).sort(function(a,b){return b.length-a.length});
var lang=new URLSearchParams(location.search).get('lang')||localStorage.getItem('camp-lang')||((navigator.languages&&navigator.languages[0]||navigator.language||'zh').toLowerCase().indexOf('zh')===0?'zh':'en');
var orig=new WeakMap(),origAttr=new WeakMap();
function tr(t){if(lang==='zh')return t;var out=t;for(var i=0;i<keys.length;i++){if(out.indexOf(keys[i])>-1)out=out.split(keys[i]).join(D[keys[i]])}return out}
var origTitle=document.title;
function walk(root){var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);var n;while(n=w.nextNode()){if(n.parentElement&&(/SCRIPT|STYLE/.test(n.parentElement.tagName)||n.parentElement.closest('[data-no-i18n]')))continue;if(!orig.has(n))orig.set(n,n.nodeValue);var v=lang==='zh'?orig.get(n):tr(orig.get(n));if(n.nodeValue!==v)n.nodeValue=v}
 document.querySelectorAll('[placeholder],[aria-label],[alt]').forEach(function(e){if(e.closest('[data-no-i18n]'))return;if(!origAttr.has(e))origAttr.set(e,{p:e.getAttribute('placeholder'),a:e.getAttribute('aria-label'),alt:e.getAttribute('alt')});var o=origAttr.get(e);[['placeholder',o.p],['aria-label',o.a],['alt',o.alt]].forEach(function(x){if(x[1]!=null)e.setAttribute(x[0],lang==='zh'?x[1]:tr(x[1]))})});
 document.title=lang==='zh'?origTitle:tr(origTitle);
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

applyQuickAdd();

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
 if($('favHint'))$('favHint').textContent=me?'已登录，收藏按账号保存，换设备也在。':'未登录：登录后收藏按账号保存。';
 const list=[...FAVS.values()];
 const kc=k=>list.filter(f=>f.kind===k).length;
 if($('favStats'))$('favStats').innerHTML=me?'<div class="stat"><b>'+list.length+'</b><span>收藏总数</span></div>'
  +'<div class="stat"><b>'+kc('camp')+'</b><span>营地</span></div>'
  +'<div class="stat"><b>'+kc('swt')+'</b><span>SWT岗位</span></div>'
  +'<div class="stat"><b>'+kc('sponsor')+'</b><span>赞助商</span></div>':'';
 if(!me){$('favList').innerHTML='<div class="empty"><h3>先登录再看收藏</h3><p class="muted">登录后收藏按账号保存，换设备也在。</p><button class="btn primary" onclick="location.href=\'account.html\'">登录 / 注册</button></div>';return;}
 const q=($('favSearch')?$('favSearch').value:'').trim().toLowerCase();
 const fk=$('favFilterKind')?$('favFilterKind').value:'';
 const shown=list.filter(f=>(!fk||f.kind===fk)&&(!q||(f.title+' '+(f.meta||'')).toLowerCase().includes(q)));
 if(!list.length){$('favList').innerHTML='<div class="empty"><h3>还没有收藏</h3><p class="muted">去找营地/岗位或赞助商，点 ☆ 收藏。</p><button class="btn primary" onclick="go(\'find\')">去找营地/岗位</button> <button class="btn" onclick="go(\'sponsors\')">看赞助商</button></div>';return;}
 if(!shown.length){$('favList').innerHTML='<div class="empty"><h3>没有符合条件的收藏</h3><p class="muted">换个关键词或清除筛选试试。</p><button class="btn primary" onclick="clearFavFilters()">清除筛选</button></div>';return;}
 $('favList').innerHTML=shown.map(f=>`<div class="card"><div class="app-row"><b>${esc(f.title)}</b>
 <span class="badge">${f.kind==='sponsor'?'赞助商':f.kind==='camp'?'Camp Counselor':'SWT'}</span>
 ${f.meta?'<span class="muted">'+esc(f.meta)+'</span>':''}
 ${f.created_at?'<span class="muted">收藏于 '+new Date(f.created_at*1000).toLocaleDateString()+'</span>':''}<span style="flex:1"></span>
 ${f.url?`<a class="btn primary" href="${esc(f.url)}" target="_blank" rel="noopener">官网申请 ↗</a>`:''}
 <button class="btn" data-fav-toapp="1" data-fav-kind2="${esc(f.kind)}" data-fav-key2="${esc(f.item_key)}">转为申请</button>
 <button class="btn fav-btn on" data-fav-kind="${esc(f.kind)}" data-fav-key="${esc(f.item_key)}">★ 取消收藏</button></div></div>`).join('');
}
function clearFavFilters(){['favSearch','favFilterKind'].forEach(id=>{if($(id))$(id).value='';});renderFavList();}
async function favToApp(kind,key){
 const f=FAVS.get(favId(kind,key));if(!f)return;
 try{
  const apps=(await api('/api/applications')).applications||[];
  if(apps.some(a=>a.title===f.title)){alert('这条已经在我的申请里了');location.href='applications.html';return;}
  await api('/api/applications',{method:'POST',body:{title:f.title,kind:f.kind,status:'准备中',note:f.meta||'',deadline:'',url:f.url||''}});
  alert('已加入我的申请');location.href='applications.html';
 }catch(e){alert(e.message);}
}
['favSearch','favFilterKind'].forEach(id=>{if($(id))$(id).addEventListener('input',renderFavList);});
document.addEventListener('click',e=>{const b=e.target.closest('[data-fav-toapp]');if(b)favToApp(b.dataset.favKind2,b.dataset.favKey2);});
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

;window.__syncStats=function(){try{var m={sponsors:(typeof SPONSORS!=='undefined'?SPONSORS.length:null),diy:(typeof SPONSORS!=='undefined'?SPONSORS.filter(function(x){return x.diy==='diy'||/支持DIY|明示/.test(x.tag||'')}).length:null),camps:(typeof CAMPS!=='undefined'?CAMPS.length:null)};document.querySelectorAll('[data-stat]').forEach(function(el){var v=m[el.getAttribute('data-stat')];if(v!=null&&v>0){el.setAttribute('data-count',v);if(el.dataset.done)el.textContent=v;}});}catch(e){}};window.__syncStats();

/* ===== 工具箱+指南补充功能 ===== */
function t2(zh,en){return (window.__campLang&&window.__campLang()==='en')?en:zh;}
/* 1. 英文投递邮件生成器 */
var __emailParts=[];
function genEmail(){
 const name=($('eName').value||'').trim()||'[Your Name]',kind=$('eKind').value,
 target=($('eTarget').value||'').trim(),skills=($('eSkills').value||'').trim(),
 start=$('eStart').value,end=$('eEnd').value,exp=($('eExp').value||'').trim();
 const role=kind==='camp'?'Camp Counselor':kind==='swt'?'Summer Work Travel':'Self-Placement Sponsorship';
 const roleZh=kind==='camp'?'Camp Counselor（营地辅导员）':kind==='swt'?'Summer Work Travel（暑期工作旅行）':'Self-Placement Sponsorship（自找岗位赞助）';
 const badDates=start&&end&&end<start;
 const datesEn=(start&&end&&!badDates)?`I am available from ${start} to ${end}. `:'I am available for the full summer season. ';
 const datesZh=(start&&end&&!badDates)?`我可以在 ${start} 到 ${end} 期间工作。`:'我整个夏季都可以工作。';
 const parts=[];
 if(kind==='sponsor'){
  parts.push({label:'主题',en:`Subject: J-1 Self-Placement Sponsorship Inquiry — ${name}`,zh:`主题：J-1 自找岗位赞助咨询 — ${name}`});
  parts.push({label:'问候',en:`Hello${target?' '+target+' team':''},`,zh:`您好${target?'，'+target+' 团队':''}：`});
  parts.push({label:'正文',en:`I am ${name} from China. I have secured / am securing my own placement for summer 2027 and I am looking for a J-1 sponsor that accepts self-placement.`,zh:`我是来自中国的 ${name}。我已经 / 正在自己落实 2027 年夏季的岗位，正在寻找接受 self-placement（自找岗位）的 J-1 sponsor。`});
  if(exp)parts.push({label:'经历',en:exp,zh:'（你填的英文经历，原样保留，投递前请确认意思准确）'});
  parts.push({label:'正文',en:`${datesEn}Could you please share your self-placement fees, what is included (insurance, SEVIS, training), required documents, and the next steps?`,zh:`${datesZh}请问 self-placement 费用是多少、包含什么（保险、SEVIS、培训）、需要哪些材料、下一步怎么做？`});
 }else{
  parts.push({label:'主题',en:`Subject: J-1 ${role} Application — ${name}`,zh:`主题：J-1 ${roleZh} 申请 — ${name}`});
  parts.push({label:'问候',en:`Hello${target?' '+target+' team':''},`,zh:`您好${target?'，'+target+' 团队':''}：`});
  parts.push({label:'正文',en:`I am ${name} from China, applying for the J-1 ${role} program for summer 2027.${skills?` My skills include ${skills}.`:''}`,zh:`我是来自中国的 ${name}，申请参加 2027 年夏季的 J-1 ${roleZh} 项目。${skills?`我的技能包括：${skills}。`:''}`});
  if(exp)parts.push({label:'经历',en:exp,zh:'（你填的英文经历，原样保留，投递前请确认意思准确）'});
  parts.push({label:'正文',en:`${datesEn}I would love to join your team. My resume and introduction video are attached, and I am happy to interview at your convenience.`,zh:`${datesZh}我很希望加入你们的团队。我的简历和自我介绍视频已附上，我可以配合你们的时间参加面试。`});
 }
 parts.push({label:'结尾',en:'Thank you for your time. I look forward to hearing from you.',zh:'感谢您的时间，期待您的回复。'});
 parts.push({label:'落款',en:`Best regards,\n${name}`,zh:`此致\n${name}`});
 __emailParts=parts;
 $('eOut').value=parts.map(x=>x.en).join('\n\n');
 const bi=$('eBi');
 if(bi){bi.style.display='block';
  bi.innerHTML='<h4>'+t2('中英对照（逐段）','Bilingual version')+'</h4>'+(badDates?'<p style="color:#dc2626;font-weight:700">'+t2('日期填反了：结束日期早于开始日期，邮件里已改成整个夏季都可以，请改对日期后重新生成。','Dates are reversed (end before start) — email says full summer instead; fix the dates and regenerate.')+'</p>':'')+parts.map(x=>
   '<div class="e-bi-row"><div class="e-bi-label">'+esc(t2(x.label,({主题:'Subject',问候:'Greeting',正文:'Body',经历:'Experience',结尾:'Closing',落款:'Sign-off'})[x.label]||x.label))+'</div><p class="e-bi-en" data-no-i18n>'+esc(x.en).replace(/\n/g,'<br>')+'</p><p class="e-bi-zh" data-no-i18n>'+esc(x.zh).replace(/\n/g,'<br>')+'</p></div>').join('')
   +'<p class="muted">'+t2('复制邮件只复制英文版；对照版仅供自己核对。','Copy email copies English only; bilingual is for your own check.')+'</p>';}
 window.__emailSnap=JSON.stringify({name:$('eName').value,kind,target,skills,start,end,exp});
 try{localStorage.setItem('camp_email_form',window.__emailSnap);}catch(e){}
}
async function copyEmail(){const snap=JSON.stringify({name:$('eName').value,kind:$('eKind').value,target:($('eTarget').value||'').trim(),skills:($('eSkills').value||'').trim(),start:$('eStart').value,end:$('eEnd').value,exp:($('eExp').value||'').trim()});
 if(!$('eOut').value||snap!==window.__emailSnap)genEmail();
 const ok=await copyText($('eOut').value);$('eCopyBtn').textContent=ok?t2('已复制','Copied'):t2('复制失败，请手动选中复制','Copy failed — select manually');
 setTimeout(()=>$('eCopyBtn').textContent=t2('复制邮件','Copy email'),1800);}
(function(){try{const f=JSON.parse(localStorage.getItem('camp_email_form')||'null');
 if(f&&$('eName')){$('eName').value=f.name||'';$('eKind').value=f.kind||'camp';$('eTarget').value=f.target||'';
 $('eSkills').value=f.skills||'';$('eStart').value=f.start||'';$('eEnd').value=f.end||'';$('eExp').value=f.exp||'';}}catch(e){}})();
/* 5. 收入估算器 */
function calcIncome(){if(!$('iOut'))return;
 const wage=Math.max(0,+$('iWage').value||0),hours=Math.max(0,+$('iHours').value||0),weeks=Math.max(0,+$('iWeeks').value||0),
 cost=Math.max(0,+$('iCost').value||0),housing=Math.max(0,+$('iHousing').value||0);
 const gross=wage*hours*weeks,net=gross-cost-housing*weeks;
 $('iOut').innerHTML='<b>'+t2('预计总收入','Estimated gross')+': $'+gross.toLocaleString()+'</b><br>'
 +t2('扣掉项目费用和住宿后约','After program costs & housing, about')+': <b style="color:'+(net>=0?'#22c55e':'#dc2626')+'">$'+net.toLocaleString()+'</b><br>'
 +'<span class="muted">'+t2('未扣税和小费差异，Camp 包食宿时住宿填 0。','Before tax/tips variance. Enter 0 housing if room & board included.')+'</span>';
 try{localStorage.setItem('camp_income',JSON.stringify({wage,hours,weeks,cost,housing}));}catch(e){}
}
(function(){try{const f=JSON.parse(localStorage.getItem('camp_income')||'null');
 if(f&&$('iWage')){$('iWage').value=f.wage;$('iHours').value=f.hours;$('iWeeks').value=f.weeks;$('iCost').value=f.cost;$('iHousing').value=f.housing;}}catch(e){}
 ['iWage','iHours','iWeeks','iCost','iHousing'].forEach(id=>{if($(id))$(id).addEventListener('input',calcIncome);});
 calcIncome();})();
/* 6. 倒计时/关键日期 */
function renderCountdown(){if(!$('cdOut'))return;
 const today=new Date();today.setHours(0,0,0,0);
 const rows=[['cdOffer','拿 offer 目标日','Offer target date'],['cdInterview','面签日','Visa interview'],['cdDepart','出发日','Departure']];
 const save={};
 $('cdOut').innerHTML=rows.map(([id,zh,en])=>{const v=$(id).value;save[id]=v;
  if(!v)return '<p>'+t2(zh,en)+': <span class="muted">'+t2('未设置','not set')+'</span></p>';
  const d=Math.round((new Date(v+'T00:00:00')-today)/86400000);
  return '<p>'+t2(zh,en)+' '+v+': <b>'+(d>0?t2('还有 '+d+' 天',d+' days to go'):d===0?t2('就是今天！','today!'):t2('已过 '+(-d)+' 天',(-d)+' days ago'))+'</b></p>';}).join('')
 +'<p class="muted">'+t2('提醒：入境不早于 DS-2019 开始日前 30 天；面签过后再订机票。','Reminder: enter no earlier than 30 days before DS-2019 start; book flights after visa approval.')+'</p>';
 try{localStorage.setItem('camp_countdown',JSON.stringify(save));}catch(e){}
}
(function(){try{const f=JSON.parse(localStorage.getItem('camp_countdown')||'null');
 if(f)['cdOffer','cdInterview','cdDepart'].forEach(id=>{if($(id)&&f[id])$(id).value=f[id];});}catch(e){}
 ['cdOffer','cdInterview','cdDepart'].forEach(id=>{if($(id))$(id).addEventListener('input',renderCountdown);});
 renderCountdown();})();
/* 4. 面签模拟问答（复用 HR 打分） */
const VISA=[
{q:'Why do you want to go to the United States?',h:'讲清项目内容、营地/岗位、文化交流，别说想移民或打工赚钱。',he:'Explain the program, camp/job and cultural exchange — never immigration or just making money.',
s:'I am joining the J-1 Camp Counselor program this summer. I will work at a summer camp in Maine, teaching swimming and basketball to children. I want to experience American camp culture, improve my English, and share Chinese culture with campers. After the program, I will return to China to finish my studies.',
k:[['项目类别','program','j-1|camp counselor|summer work travel|exchange'],['工作内容','job duties','teach|work at|children|camp|hotel|restaurant'],['文化交流','exchange','culture|english|experience|share'],['回国计划','return plan','return|back to china|finish my studies|university']],
p:[['目的明确','clear purpose','program|summer'],['具体地点/岗位','place/job','maine|camp|hotel'],['交流动机','exchange motive','culture|learn'],['回国收尾','return closing','return|after the program']]},
{q:'What will you do at the camp / job?',h:'具体岗位、带什么活动、工时食宿。',he:'Specific role, activities, hours, room and board.',
s:'I will be a camp counselor at Camp Takajo in Maine. I will live with a group of campers, teach swimming and basketball, and help with evening activities. The camp provides room and board, and I will work from mid-June to mid-August. My sponsor has already reviewed the camp and issued my DS-2019.',
k:[['岗位名称','role','counselor|worker|server|lifeguard|front desk'],['具体职责','duties','teach|help|live with|serve|activities'],['时间','dates','june|august|weeks|summer'],['食宿/sponsor','board/sponsor','room and board|sponsor|ds-2019|housing']],
p:[['营地/雇主名','camp/employer name','camp|hotel|resort'],['职责例子','duty examples','swimming|basketball|guests'],['日期','dates','june|august'],['材料齐全','documents','ds-2019|sponsor']]},
{q:'Who is paying for your trip?',h:'谁出钱、费用构成、已付什么。',he:'Who pays, cost breakdown, what is already paid.',
s:'My parents are supporting me, and I also saved money from part-time work. The sponsor fee, SEVIS fee and visa fee are already paid. The camp provides room and board during the program, so my main remaining cost is the flight, which I will book after the visa is approved. I also have enough savings for personal expenses.',
k:[['出资人','who pays','parents|family|myself|savings'],['已付费用','paid fees','sponsor fee|sevis|visa fee|paid'],['食宿','room/board','room and board|housing|meals'],['机票安排','flights','flight|book|after']],
p:[['资金来源','funding source','parents|savings'],['费用明细','breakdown','fee|sevis'],['在美开销','US expenses','room and board|personal'],['不依赖打工','not relying on work','already paid|savings']]},
{q:'Do you have family in the United States?',h:'如实回答，有就说清关系，没有就明确说没有。',he:'Answer honestly; if none, say so clearly.',
s:'No, I do not have any family members living in the United States. My parents and my younger sister all live in Nanjing, China. I am going only for the summer exchange program, and I will come back home after it ends to continue my university studies.',
k:[['明确回答','clear answer','no|yes|do not have'],['家人所在地','family location','parents|china|live in'],['出行目的','purpose','exchange program|summer'],['回国','return','come back|return|studies']],
p:[['直接回答','direct','no,|yes,'],['家庭情况','family','parents|sister|brother'],['目的','purpose','program'],['约束力','ties','university|studies|home']]},
{q:'What are your plans after the program?',h:'回国继续学业/工作、30天旅行期规则。',he:'Return to studies/work; mention the 30-day travel grace correctly.',
s:'After the program ends in August, I may travel for a short time during the 30-day grace period, but I will not work during that time. Then I will return to China before my fall semester starts. I still have two years of university to finish, and I plan to become a PE teacher after graduation.',
k:[['项目结束','program end','after the program|august|ends'],['旅行期规则','grace period','30-day|grace period|travel|not work'],['回国时间','return timing','return to china|semester|before'],['学业/职业计划','study/career','university|graduate|teacher|studies']],
p:[['时间线','timeline','august|fall'],['守规则','rules','not work|grace'],['回国','return','china'],['长远计划','future plan','teacher|graduation|finish']]},
{q:'Why should I approve your visa?',h:'材料齐全、目的真实、回国约束力强。',he:'Complete documents, genuine purpose, strong home ties.',
s:'My purpose is clear and genuine: a summer exchange program with a confirmed camp and sponsor. All my documents are ready, including my DS-2019, SEVIS receipt and camp contract. I am a full-time university student in China with two years left, my family is there, and I will return home after the program. Thank you for your consideration.',
k:[['目的真实','genuine purpose','purpose|exchange|confirmed'],['材料齐全','documents','ds-2019|sevis|contract|documents'],['回国约束','home ties','student|family|return'],['礼貌结尾','polite close','thank you|consideration']],
p:[['确认的岗位','confirmed placement','camp|sponsor'],['材料清单','doc list','ds-2019|receipt'],['学生身份','student status','university|student'],['回国承诺','return','return home']]}];
let visaI=0,visaLast=null;
function visaShow(){if(!$('visaQ'))return;$('visaQ').textContent='Q'+(visaI+1)+'/'+VISA.length+': '+VISA[visaI].q;
 if($('visaHintOut')){$('visaHintOut').textContent='';$('visaHintOut').dataset.open='';}if($('visaScoreOut'))$('visaScoreOut').innerHTML='';visaLast=null;}
function visaNext(){visaI=(visaI+1)%VISA.length;if($('visaA'))$('visaA').value='';visaShow();if($('visaA'))$('visaA').focus();}
function visaHint(force){const o=$('visaHintOut');if(!o)return;if(o.dataset.open==='1'&&!force){o.innerHTML='';o.dataset.open='';return;}o.innerHTML='<b>'+t2('参考答法','Sample answer')+':</b> '+esc(VISA[visaI].s)+'<br><span class="muted">'+esc(t2(VISA[visaI].h,VISA[visaI].he))+'</span>';o.dataset.open='1';o.scrollIntoView({behavior:'smooth',block:'nearest'});}
function visaSubmit(){const r=hrScore($('visaA')?$('visaA').value:'',visaI,VISA);visaLast=r;hrRender(r,'visaScoreOut');
 if(r.empty&&$('visaA'))$('visaA').focus();}
if($('visaQ'))visaShow();
/* 2/3/7/8. 可勾选清单（本地保存） */
const CHECKLISTS={
resume:{title:['简历 + 自我介绍视频清单','Resume + intro video checklist'],items:[
 ['英文简历一页纸：教育、技能、带孩子/服务经验、证书','One-page English resume: education, skills, kids/service experience, certificates'],
 ['技能写具体：游泳/球类/手工等能带活动的项目','Specific activity skills: swimming, sports, crafts you can lead'],
 ['证书扫描件：救生员、急救、教练等（如有）','Certificate scans: lifeguard, first aid, coaching (if any)'],
 ['自我介绍视频 1-2 分钟：露脸、微笑、讲清技能和动机','Intro video 1-2 min: face camera, smile, skills and motivation'],
 ['视频里展示一项技能（游泳/球类/手工片段）','Show one skill in the video (swimming/sports/crafts clip)'],
 ['推荐信 1-2 封（老师/教练/雇主）','1-2 reference letters (teacher/coach/employer)'],
 ['护照有效期覆盖项目期，扫描件备好','Passport valid through the program, scan ready'],
 ['在读证明英文版（SWT 必备）','English enrollment proof (required for SWT)']]},
visa:{title:['DS-160 / 面签材料清单','DS-160 / visa interview checklist'],items:[
 ['DS-2019 原件（sponsor 寄发，核对姓名生日）','Original DS-2019 (check name and birth date)'],
 ['SEVIS 费 $35 缴费收据','SEVIS fee $35 receipt'],
 ['DS-160 确认页（条形码清晰）','DS-160 confirmation page (barcode clear)'],
 ['面签预约确认单','Visa interview appointment confirmation'],
 ['护照原件 + 旧护照（如有美签记录）','Passport + old passports with US visas'],
 ['签证费 $185 已缴凭证','Visa fee $185 payment proof'],
 ['营地/雇主书面 offer 或合同','Written camp/employer offer or contract'],
 ['在读证明 / 学历证明','Enrollment / education proof'],
 ['资金证明（存款/父母支持信）','Proof of funds (savings / parent support letter)'],
 ['回国约束力材料：学业计划、家庭情况','Home-ties evidence: study plan, family situation'],
 ['面签模拟练过：目的、岗位、费用、回国计划','Practiced interview: purpose, job, costs, return plan']]},
arrival:{title:['入境后清单','After-arrival checklist'],items:[
 ['入境后按 sponsor 要求报到，SEVIS check-in（通常 3 天内）','Report to sponsor and SEVIS check-in (usually within 3 days)'],
 ['确认住址、电话更新给 sponsor','Update address and phone with your sponsor'],
 ['申请 SSN 社安号（入境约 10 天后、SEVIS 已激活再去）','Apply for SSN (about 10 days after entry, SEVIS active)'],
 ['办美国银行卡，工资直存','Open a US bank account for direct deposit'],
 ['确认保险生效范围和就医流程','Confirm insurance coverage and how to see a doctor'],
 ['保存 sponsor 紧急电话和营地/雇主联系方式','Save sponsor emergency line and camp/employer contacts'],
 ['第二份工作先经 sponsor 批准，别私自打工','Second job needs sponsor approval first'],
 ['项目结束 30 天 grace period 只能旅行不能工作','30-day grace period: travel only, no work'],
 ['回国后报税：J-1 填 8843 表，有收入再填 1040-NR','Tax after return: Form 8843, plus 1040-NR if you earned income']]},
packing:{title:['行李清单','Packing checklist'],items:[
 ['护照、DS-2019、offer 合同（随身，不托运）','Passport, DS-2019, offer contract (carry-on)'],
 ['少量美元现金 + 可境外用的银行卡','Some USD cash + a card that works abroad'],
 ['转换插头（美标）+ 充电线','US plug adapter + charging cables'],
 ['泳衣、运动鞋、速干衣（Camp 必备）','Swimsuit, sneakers, quick-dry clothes (Camp essentials)'],
 ['防晒霜、驱蚊液、常用药','Sunscreen, insect repellent, basic medicine'],
 ['薄外套 + 雨衣（营地早晚凉）','Light jacket + raincoat (cool camp mornings)'],
 ['洗漱用品、毛巾、床品确认营地是否提供','Toiletries, towel; check if camp provides bedding'],
 ['中国小礼物（给营员/同事）','Small gifts from China for campers/coworkers'],
 ['行李牌写英文姓名、营地地址、电话','Luggage tag with English name, camp address, phone']]}
};
function checkState(){try{return JSON.parse(localStorage.getItem('camp_checks')||'{}')}catch(e){return{}}}
function renderChecklists(){
 const st=checkState();
 Object.keys(CHECKLISTS).forEach(key=>{
  const el=$('check-'+key);if(!el)return;const g=CHECKLISTS[key];
  const done=g.items.filter((_,i)=>st[key+'-'+i]).length;
  el.innerHTML='<h3>'+esc(t2(g.title[0],g.title[1]))+' <span class="badge">'+done+'/'+g.items.length+'</span></h3>'
  +'<div style="height:8px;background:rgba(127,127,127,.25);border-radius:99px;overflow:hidden;margin:8px 0"><div style="height:100%;width:'+(g.items.length?done/g.items.length*100:0)+'%;background:#22c55e"></div></div>'
  +g.items.map((it,i)=>'<label class="check-row"><input type="checkbox" data-check="'+key+'-'+i+'" '+(st[key+'-'+i]?'checked':'')+'> <span>'+esc(t2(it[0],it[1]))+'</span></label>').join('')
  +'<button class="btn" onclick="resetChecklist(\''+key+'\')">'+t2('重置清单','Reset list')+'</button>';
 });
}
function resetChecklist(key){const st=checkState();
 Object.keys(st).forEach(k=>{if(k.startsWith(key+'-'))delete st[k];});
 localStorage.setItem('camp_checks',JSON.stringify(st));renderChecklists();}
document.addEventListener('change',e=>{const b=e.target.closest('[data-check]');if(!b)return;
 const st=checkState();st[b.dataset.check]=b.checked;
 localStorage.setItem('camp_checks',JSON.stringify(st));renderChecklists();});
renderChecklists();
if($('langBtn'))$('langBtn').addEventListener('click',()=>setTimeout(()=>{renderChecklists();renderCountdown();calcIncome();
 if(visaLast)hrRender(visaLast,'visaScoreOut');if($('visaHintOut')&&$('visaHintOut').textContent)visaHint(true);},120));

/* ===== 地图找岗：城镇级坐标（已核实城镇，精确地址以官网为准） ===== */
const CAMP_GEO={
'Camp Takajo':['Naples, ME',43.9717,-70.6097],'Camp Laurel':['Readfield, ME',44.3878,-69.9667],
'Camp Vega':['Fayette, ME',44.4089,-70.0342],'Camp Walden':['Denmark, ME',43.9703,-70.8033],
'Camp Echo Lake':['Warrensburg, NY',43.4967,-73.7749],'Camp Greylock':['Becket, MA',42.3320,-73.0829],
'Camp Jewell YMCA':['Colebrook, CT',42.0014,-73.0844],'Camp Wayne for Girls':['Preston Park, PA',41.8811,-75.3564],
'Camp Wayne for Boys':['Preston Park, PA',41.8811,-75.3564],'Camp Starlight':['Starlight, PA',41.9050,-75.3314],
'Camp Laurel South':['Casco, ME',44.0067,-70.5228],'Camp Fernwood':['Poland, ME',44.0606,-70.3936],
'Camp Olympia':['Trinity, TX',30.9456,-95.3756],'Camp Waziyatah':['Waterford, ME',44.1814,-70.7178],
'Camp Canadensis':['Canadensis, PA',41.1930,-75.2517],'YMCA Camp Gorham':['Eagle Bay, NY',43.7685,-74.8168],
'Camp Horseshoe':['Rhinelander, WI',45.6443,-89.4300],'Camp Echo':['Burlingham, NY',41.5900,-74.3825],
'Westgate Resorts':['Gatlinburg, TN',35.7219,-83.4993],
'Xanterra Collection - Yellowstone National Park Lodges':['Yellowstone National Park, WY',44.5979,-110.5612],
'Mt Rainier Guest Services':['Paradise, WA',46.7862,-121.7354],
'Aramark - Yosemite National Park':['Yosemite Village, CA',37.7469,-119.5842],
'Grand Teton Lodge Company':['Moran, WY',43.8417,-110.5070],'Cedar Point':['Sandusky, OH',41.4467,-82.7092],
'Kings Island':['Mason, OH',39.3580,-84.3118],"Morey's Piers":['Wildwood, NJ',38.9907,-74.8240],
'Hersheypark':['Hershey, PA',40.2784,-76.6512],'Mohonk Mountain House':['New Paltz, NY',41.7481,-74.0850],
'The Greenbrier':['White Sulphur Springs, WV',37.7939,-80.3036],'Shore Lodge':['McCall, ID',44.9108,-116.1031]};
let mapHandle=null,mapLayer=null,mapCenter=null;
function haversineMi(a,b){const R=3958.8,dLa=(b[0]-a[0])*Math.PI/180,dLo=(b[1]-a[1])*Math.PI/180;
 const x=Math.sin(dLa/2)**2+Math.cos(a[0]*Math.PI/180)*Math.cos(b[0]*Math.PI/180)*Math.sin(dLo/2)**2;
 return 2*R*Math.asin(Math.sqrt(x));}
function mapItems(){return CAMPS.filter(c=>CAMP_GEO[c.name]).map(c=>{const g=CAMP_GEO[c.name];
 return {...c,town:g[0],lat:g[1],lng:g[2]};});}
function renderMapPage(){
 if(!$('mapList'))return;
 const q=($('mapQ').value||'').trim().toLowerCase(),kind=$('mapKind').value,radius=+$('mapRadius').value||0;
 let items=mapItems().filter(c=>!kind||c.kind===kind);
 /* 搜索中心：先按城镇/州名匹配定中心，再按半径筛 */
 mapCenter=null;
 if(q){const hit=mapItems().find(c=>c.town.toLowerCase().includes(q)||c.state.toLowerCase()===q||c.state.toLowerCase().includes(q))
   ||mapItems().find(c=>c.name.toLowerCase().includes(q));
  if(hit)mapCenter=[hit.lat,hit.lng];}
 if(q&&!mapCenter)items=[];
 else if(q&&!radius)items=items.filter(c=>(c.name+' '+c.town+' '+c.state+' '+c.skills.join(' ')).toLowerCase().includes(q));
 if(mapCenter)items=items.map(c=>({...c,dist:haversineMi(mapCenter,[c.lat,c.lng])})).sort((a,b)=>a.dist-b.dist);
 if(radius&&mapCenter)items=items.filter(c=>c.dist<=radius);
 if($('mapCount'))$('mapCount').textContent=t2('当前显示 '+items.length+' 条（共 '+mapItems().length+' 条，城镇级坐标）',
   'Showing '+items.length+' of '+mapItems().length+' (town-level coordinates)')
  +(q&&!mapCenter?t2('，没找到这个小镇/州，换个关键词试试',', town/state not found, try another keyword'):'')
  +(radius&&!q?t2('（半径需先搜一个小镇/州名定中心）',' (search a town/state first to set the radius center)'):'');
 $('mapList').innerHTML=items.length?items.map((c,i)=>`<div class="card map-row" data-map-row="${i}">
  <span class="badge ${c.sample?'sample':'diy'}">${c.sample?t2('示例','Sample'):'✅ '+t2('已核实','Verified')}</span>
  <span class="badge">${c.kind==='camp'?'Camp Counselor':'SWT'}</span>
  <h3>${i+1}. ${esc(c.name)}</h3>
  <p>📍 ${esc(c.town)} · ${esc(c.state)}${c.dist!=null?' · '+c.dist.toFixed(1)+' mi':''}<br>
  ${c.skills.map(esc).join(' / ')}<br>${esc(c.pay)}${c.dates?'<br>📅 '+esc(c.dates):''}</p>
  <p class="muted">${t2('城镇级坐标，精确地址以官网为准','Town-level coordinates; exact address per official site')}</p>
  <p class="sponsor-email" data-no-i18n>📧 ${c.email?`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`:'邮箱未公开 · 官网联系/申请'}</p>${sourceLine(c,c.kind)}
  ${c.url?`<a class="btn primary" href="${esc(c.url)}" target="_blank" rel="noopener">${t2('官网招聘页','Official jobs page')} ↗</a>`:''}
  ${c.email?`<a class="btn yellow" href="mailto:${esc(c.email)}?subject=${encodeURIComponent('J-1 '+(c.kind==='camp'?'Camp Counselor':'Summer Work Travel')+' Application — [Your Name]')}&body=${encodeURIComponent(mailTpl(c.name,c.kind).replace(/^Subject:.*\n\n/,''))}">✉️ 一键发送意愿</a>`:`<a class="btn yellow" href="${esc(c.contactUrl||c.url)}" target="_blank" rel="noopener">✉️ 官网联系/申请 ↗</a>`}
  ${favBtn(c.kind,c.name)}</div>`).join('')
 :'<div class="empty"><h3>'+t2('这个范围内没有营地/岗位','No camps/jobs in this range')+'</h3><p class="muted">'
  +t2('放大半径或换个小镇/州名试试。','Widen the radius or try another town/state.')+'</p></div>';
 const el=$('mapEl');if(!el)return;
 const rows=[...document.querySelectorAll('[data-map-row]')];
 const fallback=()=>{if(mapHandle&&mapHandle.remove)try{mapHandle.remove();}catch(e){}mapHandle=null;mapLayer=null;
  el.innerHTML='<img src="assets/map-fallback.png" alt="'+t2('美国营地岗位分布静态地图','Static map of camp/job locations')+'" style="width:100%;height:100%;object-fit:contain;background:#dceef7;display:block">'
  +'<div style="position:absolute;left:10px;bottom:10px;background:rgba(255,255,255,.92);color:#17301f;border-radius:12px;padding:8px 12px;font-size:13px;max-width:90%">'
  +t2('交互地图加载不了，先看静态分布图；左侧列表照常可用。','Interactive map unavailable — static overview shown; the list still works.')
  +' © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors</div>';};
 if(!items.length){fallback();return;}
 ensureLeaflet(ok=>{
  if(!ok||!window.L){fallback();return;}
  try{
   if(!mapHandle){el.innerHTML='';mapHandle=L.map(el,{scrollWheelZoom:true}).setView([39.8,-98.6],4);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'}).addTo(mapHandle);
    mapLayer=L.layerGroup().addTo(mapHandle);}
   mapLayer.clearLayers();
   const markers=items.map((c,i)=>{
    const icon=L.divIcon({className:'',html:'<div class="pin" data-pin="'+i+'">'+(i+1)+'</div>',iconSize:[26,26],iconAnchor:[13,13]});
    const m=L.marker([c.lat,c.lng],{icon,title:c.name}).addTo(mapLayer);
    m.bindPopup('<b>'+esc(c.name)+'</b><br>📍 '+esc(c.town)+' · '+esc(c.state)
     +(c.dist!=null?'<br>'+c.dist.toFixed(1)+' mi':'')
     +'<br>'+esc(c.kind==='camp'?'Camp Counselor':'SWT')+' · '+c.skills.map(esc).join(' / ')
     +'<br>'+esc(c.pay)+(c.url?'<br><a href="'+esc(c.url)+'" target="_blank" rel="noopener">'+t2('官网招聘页','Official jobs page')+' ↗</a>':''));
    m.on('click',()=>{rows.forEach(r=>r.classList.remove('on','map-selected'));
     const row=rows[i];if(row){row.classList.add('on','map-selected');row.scrollIntoView({behavior:'smooth',block:'nearest'});}});
    return m;});
   if(radius&&mapCenter)L.circle(mapCenter,{radius:radius*1609.344,color:'#14532d',weight:2,fillOpacity:.08}).addTo(mapLayer);
   rows.forEach((row,i)=>{row.onclick=e=>{if(e.target.closest('a,button'))return;
     rows.forEach(r=>r.classList.remove('on','map-selected'));row.classList.add('on','map-selected');
     mapHandle.flyTo([items[i].lat,items[i].lng],Math.max(mapHandle.getZoom(),9));
     setTimeout(()=>markers[i].openPopup(),450);};});
   if(mapCenter&&radius){const dLa=radius/69,dLo=radius/(69*Math.cos(mapCenter[0]*Math.PI/180));mapHandle.fitBounds([[mapCenter[0]-dLa,mapCenter[1]-dLo],[mapCenter[0]+dLa,mapCenter[1]+dLo]]);}
   else if(mapCenter)mapHandle.flyTo(mapCenter,8);
   else if(items.length>1)mapHandle.fitBounds(L.latLngBounds(items.map(c=>[c.lat,c.lng])).pad(.12));
   else mapHandle.flyTo([items[0].lat,items[0].lng],9);
   setTimeout(()=>mapHandle&&mapHandle.invalidateSize(),60);
  }catch(e){fallback();}
 });
}
let leafletState=0,leafletQueue=[];
function ensureLeaflet(cb){
 if(window.L)return cb(true);
 leafletQueue.push(cb);if(leafletState)return;leafletState=1;
 const srcs=['https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js','https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'];
 const done=ok=>{leafletState=0;const q=leafletQueue;leafletQueue=[];q.forEach(f=>f(ok));};
 const load=i=>{if(i>=srcs.length)return done(false);
  const sc=document.createElement('script');sc.src=srcs[i];
  sc.onload=()=>window.L?done(true):load(i+1);sc.onerror=()=>load(i+1);
  document.head.appendChild(sc);};
 load(0);
}
if($('mapList')){
 ['mapQ','mapKind','mapRadius'].forEach(id=>$(id).addEventListener('input',renderMapPage));
 renderMapPage();
 if($('langBtn'))$('langBtn').addEventListener('click',()=>setTimeout(renderMapPage,120));
}

/* 回车提交登录/注册/找回 + 切语言重渲染动态列表 */
(function(){const map={lAccount:()=>doLogin(),lPw:()=>doLogin(),rUser:()=>doRegister(),rEmail:()=>doRegister(),rCode:()=>doRegister(),rPw:()=>doRegister(),fEmail:()=>doForgot(),fCode:()=>doForgot(),fPw:()=>doForgot()};
 Object.keys(map).forEach(id=>{const el=$(id);if(el)el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();map[id]();}});});
 const lb=$('langBtn');if(lb)lb.addEventListener('click',()=>setTimeout(()=>{renderCamps();renderSponsors();renderApps();renderFavList();loadHomeProgress();if($('cTotal'))calc();if($('matchOut')&&$('matchOut').innerHTML&&$('mSkills').value)doMatch();},150));})();

/* ===== 侧边栏：汉堡按钮/遮罩/底部信息 ===== */
(function(){
 var header=document.querySelector('header'),nav=document.getElementById('nav');
 if(!header||!nav||document.getElementById('menuBtn'))return;
 var icons={home:'🏠',find:'🔎',sponsors:'🤝',match:'🎯',apps:'📋',favs:'⭐',tools:'🧰',guide:'🧭',admin:'🛠️'};
 nav.querySelectorAll('a').forEach(function(a){var i=icons[a.dataset.p];if(i&&!a.dataset.iconed){a.dataset.iconed='1';a.insertAdjacentHTML('afterbegin','<span aria-hidden="true">'+i+'</span>');}});
 var btn=document.createElement('button');btn.id='menuBtn';btn.type='button';btn.textContent='☰';btn.setAttribute('aria-label','菜单');btn.setAttribute('aria-expanded','false');
 header.insertBefore(btn,header.firstChild);
 var brand=document.createElement('div');brand.className='sb-brand';
 brand.innerHTML='<b>🏕️ Camp&SWT Leader</b><span class="sb-sub">J-1 Camp Counselor + SWT</span>';
 header.appendChild(brand);
 var ov=document.createElement('div');ov.id='sbOverlay';header.appendChild(ov);
 var foot=document.createElement('div');foot.className='sb-foot';
 foot.innerHTML='不冒充 sponsor，不承诺下签<br>Camp Counselor + SWT DIY';
 header.appendChild(foot);
 function set(open){document.body.classList.toggle('sb-open',open);btn.setAttribute('aria-expanded',open?'true':'false');}
 btn.onclick=function(){set(!document.body.classList.contains('sb-open'));};
 ov.onclick=function(){set(false);};
 nav.addEventListener('click',function(e){if(e.target.closest('a'))set(false);});
 document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false);});
 addEventListener('resize',function(){if(innerWidth>=1024)set(false);});
})();

/* 页脚卡片补充行 */
(function(){
 var f=document.querySelector('footer');if(!f||f.querySelector('.foot-note'))return;
 var first=f.querySelector('p');if(first)first.classList.add('foot-brand');
 var p=document.createElement('p');p.className='foot-note';p.setAttribute('data-no-i18n','');
 function render(){var en=window.__campLang&&window.__campLang()==='en';
  p.textContent=en?'Account data is stored separately · Information follows official sources':'账号资料独立保存 · 资料以官方来源为准';}
 render();f.appendChild(p);
 var mp=document.createElement('p');mp.className='foot-projects';mp.setAttribute('data-no-i18n','');
 function renderMp(){var en=window.__campLang&&window.__campLang()==='en';
  mp.innerHTML=(en?'More projects':'更多项目')+'：<a href="https://vpn.world-su.com/" rel="noopener">'+(en?'SuLink':'SuLink 速连')+'</a> · <a href="https://ip.world-su.com/" rel="noopener">'+(en?'SuIP Mirror':'IP镜')+'</a> · <a href="https://flash.world-su.com/" rel="noopener">'+(en?'SuTemp':'邮闪')+'</a> · <a href="https://tools.world-su.com/" rel="noopener">'+(en?'ToolIsland':'工具岛')+'</a>';}
 renderMp();f.appendChild(mp);
 var lb=document.getElementById('langBtn');if(lb)lb.addEventListener('click',function(){setTimeout(render,60);setTimeout(renderMp,60);});
})();

/* 站名中英：营地与暑期工作领航者 / Camp&SWT Leader
   站名元素标 data-no-i18n，防词典把「营地」单独译成 Camps 造成混排；
   每次按当前语言精确赋值（连混排残留也一并纠正）。 */
(function(){
 var ZH='营地与暑期工作领航者',EN='Camp&SWT Leader',MIX='Camps与暑期工作领航者';
 function render(){
  var en=window.__campLang&&window.__campLang()==='en';
  var name=en?EN:ZH;
  document.querySelectorAll('header .logo,.sb-brand b').forEach(function(e){
   e.setAttribute('data-no-i18n','');
   var t='🏕️ '+name;
   if(e.textContent!==t)e.textContent=t;});
  document.querySelectorAll('footer .foot-brand b,footer b').forEach(function(e){
   if([ZH,EN,MIX].indexOf(e.textContent.trim())<0)return;
   e.setAttribute('data-no-i18n','');
   if(e.textContent!==name)e.textContent=name;});
  [ZH,EN,MIX].forEach(function(v){
   if(v!==name&&document.title.indexOf(v)>-1)document.title=document.title.split(v).join(name);});
 }
 render();
 document.addEventListener('DOMContentLoaded',function(){render();setTimeout(render,80);});
 var lb=document.getElementById('langBtn');
 if(lb)lb.addEventListener('click',function(){setTimeout(render,30);setTimeout(render,160);});
 setTimeout(render,300);
})();

/* UI动效: 滚动入场交错+数字滚动 */
(function(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});function count(el){if(el.dataset.counted)return;var raw=(el.dataset.count||el.textContent||'').trim();var m=raw.match(/^([\d,]+(?:\.\d+)?)(.*)$/);if(!m)return;var end=parseFloat(m[1].replace(/,/g,''));if(!end)return;el.dataset.counted='1';el.classList.add('motion-num');var dec=(m[1].split('.')[1]||'').length,suf=m[2]||'',t0=performance.now();function tick(t){var p=Math.min(1,(t-t0)/1400),e=1-Math.pow(1-p,3);el.textContent=(end*e).toLocaleString('zh-CN',{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf;if(p<1)requestAnimationFrame(tick);}requestAnimationFrame(tick);}var cio=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){count(en.target);cio.unobserve(en.target);}})},{threshold:.4});function scan(){document.querySelectorAll('.card,.panel,.stat,.tool-card,section').forEach(function(el,i){if(el.dataset.motion||el.closest('header,footer,.dialog'))return;el.dataset.motion='1';if(!el.classList.contains('reveal'))el.classList.add('reveal');el.style.setProperty('--d',((i%6)*70)+'ms');io.observe(el);});document.querySelectorAll('[data-count],.stat b').forEach(function(el){if(!el.dataset.motionNum){el.dataset.motionNum='1';cio.observe(el);}});}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan);else scan();var deb;new MutationObserver(function(){clearTimeout(deb);deb=setTimeout(scan,250);}).observe(document.documentElement,{childList:true,subtree:true});})();
