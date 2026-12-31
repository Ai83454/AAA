export const traits=[{id:'sweet',label:'蜜甜',color:'#e9aa70'},{id:'scent',label:'花香',color:'#e4a0c3'},{id:'warm',label:'暖意',color:'#e7b56d'},{id:'calm',label:'寧靜',color:'#9fcadd'}];
export const ingredients=[
 {id:'rose',name:'晨露薔薇',v:[1,3,0,0],note:'清雅的花香'},
 {id:'honey',name:'星蜜',v:[3,0,1,0],note:'帶著日光的甜蜜'},
 {id:'mint',name:'月薄荷',v:[0,1,0,3],note:'清涼，安定心緒'},
 {id:'lavender',name:'暮紫薰衣草',v:[0,2,0,3],note:'沉靜的紫色香氣'},
 {id:'cinnamon',name:'餘燼肉桂',v:[0,1,3,0],note:'溫暖辛香'},
 {id:'jasmine',name:'星夜茉莉',v:[1,2,0,1],note:'柔和的甜香'}
];
export const guests=[
 {name:'艾琳',role:'巡林草藥師',id:'herbalist',intro:'春野的信使，總帶著晨露與草木的氣息。',perfect:'這茶正是我在林間尋找的香氣。謝謝你。',partial:'味道很舒服，下次再試著調整香氣吧。',poor:'唔……和我今天想要的滋味有些不同。'},
 {name:'諾亞',role:'巡星旅人',id:'astronomer',intro:'在無數夜晚間旅行，地圖從不離身。',perfect:'這一杯，值得寫進我的星圖。',partial:'很有意思的風味。再平衡一些就好了。',poor:'這味道和旅途中的天氣一樣，讓人有點意外。'},
 {name:'莉瑟',role:'午夜藏書人',id:'librarian',intro:'守著月下藏書館，喜歡安靜而深邃的香氣。',perfect:'恰如深夜讀到最後一行詩。非常好。',partial:'已有幾分我喜歡的韻味，還差一點。',poor:'這不是我今晚要的味道，但你的心意我收到了。'}
];
const min=(id,n)=>({id,op:'atLeast',n}),max=(id,n)=>({id,op:'atMost',n});
export const chapters=['初見 · 玻璃窗的光','流星 · 遠方的來信','月落 · 最後一壺茶'];
export const orders=[
 {g:0,name:'晨曦花語',count:2,line:'今天採了很久的藥草，想喝帶一點蜜甜、花香很明顯的茶。別太暖，清清爽爽就好。',rules:[min('sweet',3),min('scent',3),max('warm',1)]},
 {g:2,name:'深夜安眠',count:2,line:'窗外的鐘快要敲響了。我想在讀完最後一頁前，喝一杯很寧靜、香氣淡雅而不暖的茶。',rules:[min('calm',5),min('scent',3),max('warm',0)]},
 {g:1,name:'旅途暖陽',count:2,line:'山上的夜風可真冷啊。請給我很暖、又有蜜甜的茶，不需要太多花香。',rules:[min('warm',4),min('sweet',3),max('scent',2)]},
 {g:0,name:'花園午後',count:2,line:'我想把春天裝進茶杯。濃郁花香、少許甜味，別加入任何暖意。',rules:[min('scent',5),min('sweet',2),max('warm',0)]},
 {g:1,name:'星光歇息',count:3,line:'今天終於不用趕路。想喝甜甜的茶，讓心安靜下來，但不要太暖。',rules:[min('sweet',4),min('calm',4),max('warm',1)]},
 {g:0,name:'冬林花火',count:3,line:'夜裡森林冷得出奇。想要溫暖、有濃濃花香，又能讓心平靜的茶。',rules:[min('scent',6),min('warm',3),min('calm',3)]},
 {g:2,name:'燭光書頁',count:2,line:'今晚不能睡太早。要溫暖又安定的味道，但我今天不想用薰衣草。',rules:[min('warm',3),min('calm',3),{id:'lavender',op:'exclude'}]},
 {g:2,name:'無聲花園',count:3,line:'請讓花香和靜謐都非常濃郁，甜味則越少越好。我想聽見寂靜。',rules:[min('scent',6),min('calm',6),max('sweet',1)]},
 {g:1,name:'遠星篝火',count:3,line:'這是我出發前的最後一杯。要很多暖意、蜜甜，還留一絲寧靜。',rules:[min('warm',4),min('sweet',4),min('calm',1)]},
 {g:0,name:'蜜香來信',count:3,line:'我收到老友的信了！今天想喝滿是甜香、濃濃花香，又能放鬆心情的茶。',rules:[min('sweet',4),min('scent',5),min('calm',3)]},
 {g:1,name:'月火交響',count:3,line:'看見流星時我希望時間慢一些。請做溫暖、寧靜又芬芳的茶，不要薰衣草。',rules:[min('warm',3),min('calm',4),{id:'lavender',op:'exclude'}]},
 {g:2,name:'月下花信',count:3,line:'最後一盞燈快要熄了。把所有花的香氣留給今晚，讓寧靜與微甜一起封在茶裡吧。',rules:[min('scent',7),min('calm',4),min('sweet',2)]}
];
export function sum(ids){return ingredients.reduce((a,i)=>ids.includes(i.id)?a.map((v,j)=>v+i.v[j]):a,[0,0,0,0]);}
export function ruleLabel(r){if(r.op==='exclude')return '不使用 '+ingredients.find(i=>i.id===r.id).name;const t=traits.find(t=>t.id===r.id);return t.label+(r.op==='atLeast'?' ≥ ':' ≤ ')+r.n;}
export function evaluate(order,ids){const v=sum(ids),valid=ids.length===order.count&&new Set(ids).size===ids.length&&ids.every(id=>ingredients.some(i=>i.id===id));const rules=order.rules.map(r=>{let actual=r.op==='exclude'?Number(ids.includes(r.id)):v[traits.findIndex(t=>t.id===r.id)];return {...r,text:ruleLabel(r),actual,ok:valid&&(r.op==='exclude'?actual===0:r.op==='atLeast'?actual>=r.n:actual<=r.n)};});return {valid,rules,values:v,stars:rules.filter(r=>r.ok).length};}
export function tier(stars){return stars>=33?'星光茶師':stars>=26?'月影茶師':stars>=18?'暖香茶師':'見習茶師';}
export function combinations(count,start=0,ids=[]){if(ids.length===count)return [ids];return ingredients.slice(start).flatMap((i,j)=>combinations(count,start+j+1,[...ids,i.id]));}
