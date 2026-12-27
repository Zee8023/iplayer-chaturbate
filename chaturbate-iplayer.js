// 基于 iPlayer 2.0.5 版本
// Chaturbate 关注列表 —— iPlayer「JavaScript 扩展」脚本，格式对齐 he1pu/iPlayerJS 的 xhm.js / 91zb.js：
//   iPlayerMain(number, index, page) -> iUI.reloadData({ title, page, pageSize, mutableDuty, data: [{ address, name, image, roomId, hot, plat }] })
//
// 只列账号「关注列表」里的主播（当前在线的那些）。名单在下面的 CB_FOLLOWED 块里，
// 由电脑上的 cb-followed-refresh.py 登录 Chaturbate 后生成/更新（账号密码不写进本脚本）；
// 名单刷新后把本文件重新贴回 Gist 即可。
//
// 运行时流程（无 cookie，只用 iNetwork.get）：
//   1) 遍历 CB_FOLLOWED 里这一页的主播（每页 20 个）
//   2) 逐个 GET https://chaturbate.com/<主播名>/ ，从 window.initialRoomDossier 取 hls_source
//      （带新 token 的 LL-HLS 主清单地址）与房间状态
//   3) 只保留状态为 public 且拿到地址的；按当前在线人数从高到低返回

// >>> CB_FOLLOWED_BEGIN（cb-followed-refresh.py 生成于 2026-12-27 11:57:53；在线关注 40 / 总关注 691）
const CB_FOLLOWED = [
    { u: "_meganmeow_", n: "🎄Merry Christmas!💖 ~ All Goals Completed | Last Goal: Appreciation for the show » [  Completed ] ~ #elegant  #twerk  #heels  #natural   #cute  #flexible  #ass  #fitness  #tease  #dance #yoga", i: "https://thumb.live.mmcdn.com/riw/_meganmeow_.jpg?1798343850", h: "45106" },
    { u: "sunluscious", n: "Goal Is d.ddy breed me cum squirt with 1789 remaining to goal!  #cumsquirt #young #lush #fit #bush", i: "https://thumb.live.mmcdn.com/riw/sunluscious.jpg?1798343850", h: "41687" },
    { u: "libbyshepard", n: "GOAL: Gift me my first orgasm [651 tokens remaining] Hi everyone! Im Kira! <3 Happy to See You ♥ My fav vibrations 77|160|222|444|555|1111❤️️ #lovense #bigass #18 #bigboobs #skinny", i: "https://thumb.live.mmcdn.com/riw/libbyshepard.jpg?1798343850", h: "10479" },
    { u: "karinaaaxx", n: "The Naughty Christmas After Party! 👀 ✧ Goal 3: Yoghurt Bra Challenge » [ 1517 tks left ] ✧ #new #bigtits #bigass #shy #cute", i: "https://thumb.live.mmcdn.com/riw/karinaaaxx.jpg?1798343850", h: "5344" },
    { u: "emiilycampbell", n: "✨ #lovense #latina #twerk #bigass #bigtits", i: "https://thumb.live.mmcdn.com/riw/emiilycampbell.jpg?1798343850", h: "2329" },
    { u: "nekyra_san", n: "Cold Days, Hot Nights, happy ends  FAV PATTERNS 50,111,222,333,666 #bigboobs #teen #deepthroat #squirt #cosplay", i: "https://thumb.live.mmcdn.com/riw/nekyra_san.jpg?1798343850", h: "1112" },
    { u: "caylin", n: "#squirt=1600⭐Pvt open⭐Tip 169 to spin=instant 100% prize⭐Mega package=1111⭐ #new vids #bigboobs #anal #daddy #cosplay in bio [501 tokens remaining]", i: "https://thumb.live.mmcdn.com/riw/caylin.jpg?1798343850", h: "835" },
    { u: "sharlin_13", n: "❤My fav patterns 101-301-606.❤ - Multi Goal: waterfall squirt [1659 tokens left] #asian #bigboobs #teen #squirt #18", i: "https://thumb.live.mmcdn.com/riw/sharlin_13.jpg?1798343850", h: "678" },
    { u: "sweetteets24", n: "Merry SQUITRtmas! 33-333-3333  🔞💦💖 pvt is open  - Goal: Merry SQUITRtmas [1267 tokens left] #squirt #bigboobs #lovense #natural #pvt", i: "https://thumb.live.mmcdn.com/riw/sweetteets24.jpg?1798343850", h: "650" },
    { u: "swt_shadow", n: "Let me make your Christmas wishes come true  ^^ #asian #teen #bigboobs #natural #squirt #squirt fav♥️88♥️111♥️222♥️333 -- Current Goal: BLOW JOB at 2555 tokens -- Next Goal: OCEAN SQUIRT -- use /tipme", i: "https://thumb.live.mmcdn.com/riw/swt_shadow.jpg?1798343850", h: "558" },
    { u: "maybenanako", n: "💖MaybeNanako💖 Pvt Open!! - Multi-Goal :  something happens #asian #hentai #pvt #hairy #milf", i: "https://thumb.live.mmcdn.com/riw/maybenanako.jpg?1798343850", h: "547" },
    { u: "chloe_show", n: "🍑 | Goal: help me take off my panties [442 tokens left] my fav patterns at 55, 77 and 101 is the best <3 | I'm Chloe ^^ #christmas #bigboobs #natural #18 #teen", i: "https://thumb.live.mmcdn.com/riw/chloe_show.jpg?1798343850", h: "441" },
    { u: "sigmasian", n: "Goal: squirt [9935 tokens left] -fav-tips-33-69-111-27-25-77--trust-the-process-- #asian  #18 #skinny #smalltits #squirt", i: "https://thumb.live.mmcdn.com/riw/sigmasian.jpg?1798343850", h: "408" },
    { u: "crimsonkitten", n: "Cozy Crimmas Afterparty ♡ #lovense #smalltits #bigass #squirt #goth", i: "https://thumb.live.mmcdn.com/riw/crimsonkitten.jpg?1798343850", h: "379" },
    { u: "k_kimikooo", n: "💧💧Ultimate HOLIDAYS squirting 💧Lovense Lush on - Interactive Toy that vibrates with your Tips #lovense #squirt #18 #bigboobs #asian", i: "https://thumb.live.mmcdn.com/riw/k_kimikooo.jpg?1798343850", h: "367" },
    { u: "mariannacruzz", n: "Last saturday of the year! - Goal: NAKED AND HORNY [142 tokens left] #deepthroat #feet #young #natural #c2c", i: "https://thumb.live.mmcdn.com/riw/mariannacruzz.jpg?1798343850", h: "367" },
    { u: "holly__milk", n: "Hello🍒fuckmachine💥 favorite patterns 38💥 66💥 111🤤 200🤤 1000 - Goal: New Goal #bigboobs #latina #deepthroat #squirt #ahegao", i: "https://thumb.live.mmcdn.com/riw/holly__milk.jpg?1798343850", h: "341" },
    { u: "baeasian", n: "Current Goal: Make me squirt once countdown reaches zero -- You decide how today’s show unfolds with ur tips! MULTI-SQUIRT. Best vibes: 99,100,500,1001 #asian #skinny #bigboobs #squirt #fuckmachine [1", i: "https://thumb.live.mmcdn.com/riw/baeasian.jpg?1798343850", h: "320" },
    { u: "hikomi_", n: "take off my top [273 tokens left] #asian #new #18 #christmas #natural", i: "https://thumb.live.mmcdn.com/riw/hikomi_.jpg?1798343850", h: "315" },
    { u: "bang_jang", n: "Welcome to Squirtland fav tips 98/78/68/58 Explore my  Sexuality! -- Current Goal: MAKE MY PUSSY HAPPY & SQUIRT at 3333 tokens -- #asian #squirt #teen #18 #bigboobs", i: "https://thumb.live.mmcdn.com/riw/bang_jang.jpg?1798343850", h: "302" },
    { u: "leahprada_", n: "♥︎ Make me cum as christmas gift ♥︎ patterns: 25💦49💦111💦255💦499💦1000💦 #pump4prada 🎯 🥛 Cumload on mouth and tits while sucking 🥛 [636 tokens left] #cosplay #latina #ahegao #deepthroat #bigboobs", i: "https://thumb.live.mmcdn.com/riw/leahprada_.jpg?1798343850", h: "283" },
    { u: "yourlovelykat", n: "buttblug [1809 tokens left]  haven't cum today /try make me cum with my fav pattern 444/777b #erotic #bigboobs #cute #young  #cum #cumshow", i: "https://thumb.live.mmcdn.com/riw/yourlovelykat.jpg?1798343850", h: "274" },
    { u: "seduza_hyun", n: "lovely vibes 44 101 301 501 - Multi Goal: ⭐BIG SQUIRT⭐ [2218 tokens left] #asian #anal #lovense #squirt #deepthroat", i: "https://thumb.live.mmcdn.com/riw/seduza_hyun.jpg?1798343850", h: "273" },
    { u: "sweety_vikky", n: "Hey boys welcome to my room enjoy follow and stay horny ^^ - Goal: Body tour #teen #lovense #bigboobs #anal #squirt", i: "https://thumb.live.mmcdn.com/riw/sweety_vikky.jpg?1798343850", h: "206" },
    { u: "nicoledurham", n: "GOAL: love me please me give me you passion [80 tokens remaining] Hi all! I'm Diana👋 My Fav Patterns:75/101/202/272 #asian #squirt #bigboobs #bigass #natural", i: "https://thumb.live.mmcdn.com/riw/nicoledurham.jpg?1798343850", h: "197" },
    { u: "offimila", n: "#lovense  Boobies flash 99/ Solo vid 101/ Nipple lick 169/Snap 444/ NEXT ONE WHO TIP 250 WILL GET A PACK OF SOLO VIDEOS/ #bigboobs #bigass #latina  #lovense", i: "https://thumb.live.mmcdn.com/riw/offimila.jpg?1798343850", h: "151" },
    { u: "itsssssssme_lana", n: "Roll the Dice x 19 tks / pm x 86/ ask for pvt  #latina #brunette #tease #bigboobs #asian [4462 tokens left]", i: "https://thumb.live.mmcdn.com/riw/itsssssssme_lana.jpg?1798343850", h: "130" },
    { u: "abril_w18", n: "Goal: Squirt +orgasm with Domi 📩 PM50tk]  >  PVT OPEN !! #latina #bigboobs #fit #cute #pvt [904 tokens remaining]", i: "https://thumb.live.mmcdn.com/riw/abril_w18.jpg?1798343850", h: "114" },
    { u: "my_eyes_higher", n: "SQUIRT AMD  DRINK #anal #asian #squirt #bigass #teen [551 tokens remaining]", i: "https://thumb.live.mmcdn.com/riw/my_eyes_higher.jpg?1798343850", h: "110" },
    { u: "amyalwayshere", n: "❤ PANTIES DOWN TEASE♥ #asian #teen #lovense #new #young [258 tokens left]", i: "https://thumb.live.mmcdn.com/riw/amyalwayshere.jpg?1798343850", h: "105" },
    { u: "ann__w", n: "❤️ lick boobs 209 / spin wheel 129 fav vibes 89 189 555 #lovense is on make me #squirt #natural #bigboobs #milf", i: "https://thumb.live.mmcdn.com/riw/ann__w.jpg?1798343850", h: "101" },
    { u: "mazymayes", n: "GOAL: panties off [293 tokens remaining] hi there ;) #bigboobs #redhead #tease #blueeyes #erotic", i: "https://thumb.live.mmcdn.com/riw/mazymayes.jpg?1798343850", h: "99" },
    { u: "yenii_mai", n: "Tease pussy play   #asian #18 #teen  #squirt  #young [141 tokens remaining]", i: "https://thumb.live.mmcdn.com/riw/yenii_mai.jpg?1798343850", h: "99" },
    { u: "dolly_di", n: "Dolly here  - Goal: Hard booty squeezes making me so horny  [278 tokens left] #natural #new #18 #bigboobs #teen", i: "https://thumb.live.mmcdn.com/riw/dolly_di.jpg?1798343850", h: "97" },
    { u: "quennacindy", n: "GOAL: Bring me closer to sweet orgasm [500 tokens remaining] ❤I'm Eva, will you play with me? ❤ Feel my tenderness for you❤ #18 #cute #smalltits #lovense #squirt", i: "https://thumb.live.mmcdn.com/riw/quennacindy.jpg?1798343850", h: "66" },
    { u: "jennyplaudis_", n: "🎁🎀🧦 2 fingers in pussy + DOMI& DESTROY PUSSY [546 tokens left] #new #teen #asian #bigboobs #fuckmachine", i: "https://thumb.live.mmcdn.com/riw/jennyplaudis_.jpg?1798343850", h: "53" },
    { u: "mariannsullivant", n: "GOAL:💕OIL BREAST❤️💞 #teen #18 #new #shy #natural [8 tokens remaining]", i: "https://thumb.live.mmcdn.com/riw/mariannsullivant.jpg?1798343850", h: "47" },
    { u: "indianbeauty20", n: "Hi - Multi-Goal :  suck dildo 5 min ! love vibro 222|333|444|555|1250 #perfectsize #asian #bigboobs #18 #hairy #new #smalltits #sqvirt #cum #anal #dildo", i: "https://thumb.live.mmcdn.com/riw/indianbeauty20.jpg?1798343850", h: "34" },
    { u: "inkbodyy", n: "#latina #bigass #bigboobs #tattoo  #squirt", i: "https://thumb.live.mmcdn.com/riw/inkbodyy.jpg?1798343850", h: "31" },
    { u: "shshiko", n: "#asian #18 #tits #bigass #cum #anal #dildo #pvt #control #c2c #squirt #cum #sexy #dirty #teen #bbw #ebony #feet #mature #new #pantyhose #student - Multi-Goal :  A surprise #lovense #ohmibod #interactivetoy", i: "https://thumb.live.mmcdn.com/riw/shshiko.jpg?1798343850", h: "22" },
];
// <<< CB_FOLLOWED_END

const CB_PAGE_SIZE = 20;        // 每页主播数（和 payload.pageSize 一致）
const CB_CONCURRENCY = 6;       // 同时抓多少个房间页
const CB_TIMEOUT_MS = 15000;    // 单次请求超时

async function iPlayerMain(number, index, page) {
    try {
        try { console.log('App版本号:', iPlayer.appVersion()); } catch (e) { /* ignore */ }
        const pageIndex = Math.max(0, parseInt(page, 10) || 0);
        iUI.showHUD('wait', '加载中...');
        const payload = await getFollowedRoomList(pageIndex);
        console.log(JSON.stringify(payload));
        iUI.clearAllHUD();
        iUI.reloadData(payload);
    } catch (err) {
        iUI.clearAllHUD();
        iUI.showHUD('error', (err && err.message) ? err.message : String(err));
        console.log('运行时错误:', (err && err.stack) || err);
    }
}

async function getFollowedRoomList(pageIndex) {
    const all = (typeof CB_FOLLOWED !== 'undefined' && Array.isArray(CB_FOLLOWED)) ? CB_FOLLOWED : [];
    if (!all.length) {
        throw new Error('CB_FOLLOWED 为空：先在电脑上运行 cb-followed-refresh.py 刷新关注名单并更新脚本');
    }
    const start = pageIndex * CB_PAGE_SIZE;
    const slice = all.slice(start, start + CB_PAGE_SIZE);

    const items = await mapLimit(slice, CB_CONCURRENCY, async function (f) {
        try {
            const slug = String((f && f.u) || '').trim();
            if (!slug) return null;
            const html = await cbGet('https://chaturbate.com/' + encodeURIComponent(slug) + '/');
            const d = parseDossierFromHtml(html);
            if (!d) return null;
            if (String(d.room_status || '').toLowerCase() !== 'public') return null;
            const url = String(d.hls_source || '').trim();
            if (!/^https?:\/\//.test(url)) return null;
            return {
                address: url,
                name: d.room_title || f.n || slug,
                image: f.i || ('https://roomimg.stream.highwebmedia.com/ri/' + slug + '.jpg'),
                roomId: slug,
                hot: String(d.num_viewers != null ? d.num_viewers : (f.h != null ? f.h : 0)),
                plat: 'Chaturbate'
            };
        } catch (e) {
            return null;
        }
    });

    const list = items.filter(Boolean);
    list.sort(function (a, b) { return (Number(b.hot) || 0) - (Number(a.hot) || 0); });
    return {
        title: 'Chaturbate 关注',
        page: pageIndex,
        pageSize: CB_PAGE_SIZE,
        mutableDuty: true,
        data: list
    };
}

// 网络请求：iPlayer 里用 iNetwork.get；没有时退回 fetch（方便在别处测试）
function cbGet(url) {
    if (typeof iNetwork !== 'undefined' && iNetwork && typeof iNetwork.get === 'function') {
        return new Promise(function (resolve, reject) {
            let done = false;
            const timer = setTimeout(function () {
                if (done) return;
                done = true;
                reject(new Error('请求超时'));
            }, CB_TIMEOUT_MS);
            try {
                iNetwork.get({ url: url }, function (err, res, body) {
                    if (done) return;
                    done = true;
                    clearTimeout(timer);
                    if (err !== null && err !== undefined) {
                        reject(new Error('网络请求失败: ' + err));
                        return;
                    }
                    if (typeof body === 'string') { resolve(body); return; }
                    try { resolve(body == null ? '' : JSON.stringify(body)); } catch (e) { resolve(''); }
                });
            } catch (e) {
                if (!done) { done = true; clearTimeout(timer); reject(e); }
            }
        });
    }
    if (typeof fetch === 'function') {
        return fetch(url).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.text();
        });
    }
    return Promise.reject(new Error('当前环境没有 iNetwork.get'));
}

// 从房间页 HTML 里解析 window.initialRoomDossier（字符串里是 \u0022 转义的 JSON）
function parseDossierFromHtml(html) {
    if (!html) return null;
    const m = /window\.initialRoomDossier\s*=\s*"((?:\\[\s\S]|[^"\\])*)"/.exec(html);
    if (!m) return null;
    let text;
    try {
        text = JSON.parse('"' + m[1] + '"');
    } catch (e) {
        text = m[1].replace(/\\u0022/g, '"').replace(/\\u0026/g, '&').replace(/\\u0027/g, "'");
    }
    try {
        return JSON.parse(text);
    } catch (e) {
        try {
            return JSON.parse(text.replace(/\\u0022/g, '"').replace(/\\u0026/g, '&'));
        } catch (e2) {
            return null;
        }
    }
}

// 限并发 map：保持结果顺序
async function mapLimit(items, limit, fn) {
    const results = new Array(items.length);
    let next = 0;
    async function worker() {
        while (true) {
            const i = next++;
            if (i >= items.length) return;
            try { results[i] = await fn(items[i], i); } catch (e) { results[i] = null; }
        }
    }
    const workers = [];
    const n = Math.min(limit || 1, items.length);
    for (let k = 0; k < n; k++) workers.push(worker());
    await Promise.all(workers);
    return results;
}

if (typeof module === 'object' && module && module.exports) {
    module.exports = { parseDossierFromHtml, cbGet, getFollowedRoomList, mapLimit };
}
