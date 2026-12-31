const eq=(a,n)=>({text:t=>t[a].name+' → '+n+' 號月台',ok:p=>p[a]===n});
const left=(a,b)=>({text:t=>t[a].name+' 在 '+t[b].name+' 左側（數字較小）',ok:p=>p[a]<p[b]});
const next=(a,b)=>({text:t=>t[a].name+' 緊鄰 '+t[b].name+' 左側',ok:p=>p[a]+1===p[b]});
const gap=(a,b)=>({text:t=>t[a].name+' 與 '+t[b].name+' 不相鄰',ok:p=>Math.abs(p[a]-p[b])>1});
const diff=(a,b,d)=>({text:t=>t[b].name+' 比 '+t[a].name+' 大 '+d+' 號',ok:p=>p[b]-p[a]===d});
const not=(a,n)=>({text:t=>t[a].name+' 不在 '+n+' 號月台',ok:p=>p[a]!==n});
const inner=a=>({text:t=>t[a].name+' 不在最左或最右月台',ok:(p,n)=>p[a]>1&&p[a]<n});
const T=(name,code,type,color)=>({name,code,type,color});
const trains=[
T('月光號','M01','夜間旅客','#92d9f2'),T('灰鴉號','R07','檔案貨箱','#b9a0ef'),T('銀鈴號','S13','觀景車廂','#e9bf83'),T('霧鐘號','V04','郵件專列','#91d6b0')
];
export const cases=[
{title:'雨幕初報',time:'23:14',n:3,who:'dispatch',line:'夜班第一趟列車已抵達。先讀取電報，排列三台列車的停靠順序。',rules:[eq(0,2),left(1,2)],story:'雨滴敲在控制室的窗上。三盞信號燈依序亮起。'},
{title:'遺失的時刻表',time:'23:29',n:3,who:'conductor',line:'我找到半張時刻表。灰鴉號去了最右端，月光號在銀鈴號右側。',rules:[eq(1,3),left(2,0)],story:'列車長的聲音穿過電波：這張表上沒有今晚的日期。'},
{title:'第四盞燈',time:'23:47',n:4,who:'dispatch',line:'第四條軌道開啟了。銀鈴號與霧鐘號被指定停靠，其他兩台緊鄰。',rules:[eq(2,1),eq(3,4),next(0,1)],story:'原本封閉的第四月台，亮起一盞從未見過的燈。'},
{title:'錯位的旅客',time:'00:03',n:4,who:'conductor',line:'銀鈴號在四號月台。霧鐘號和灰鴉號緊鄰，月光號卻不能靠近灰鴉號。',rules:[eq(2,4),next(3,1),gap(0,1)],story:'旅客們手裡的車票，印著同一個未來的日期。'},
{title:'鐘面倒轉',time:'00:16',n:4,who:'dispatch',line:'時刻表正在倒轉。先依照電報，找出銀鈴號與灰鴉號的連續位置。',rules:[inner(1),next(2,1),left(3,2),left(3,0)],story:'牆上的鐘倒著走，但電報裡的月台號碼仍然可信。'},
{title:'無名的終點',time:'00:31',n:4,who:'conductor',line:'我看見霧鐘號後方還有一道光。依照四台列車的相對順序，找到正確出口。',rules:[next(3,0),left(1,2),left(2,3)],story:'車窗後的黑暗逐漸消散，遠方出現了另一座站台。'},
{title:'午夜來信',time:'00:44',n:4,who:'dispatch',line:'新的電報送到了。銀鈴號和灰鴉號相隔兩個號碼，霧鐘號在它們之間。',rules:[diff(1,2,2),left(1,3),left(3,2),left(3,0)],story:'電報末尾是一句陌生的祝福：請讓每一位旅人回家。'},
{title:'最後一班列車',time:'00:59',n:4,who:'conductor',line:'最後一次調度。霧鐘號緊鄰灰鴉號左邊，銀鈴號和月光號不能相鄰。',rules:[next(3,1),left(0,2),gap(0,2)],story:'黎明前的薄霧讓出一條道路。所有列車終於找到了歸途。'}
].map(c=>({...c,trains:trains.slice(0,c.n)}));
export function perms(n){const out=[];function add(a){if(a.length===n){out.push(a);return}for(let i=1;i<=n;i++)if(!a.includes(i))add([...a,i]);}add([]);return out;}
export function valid(c,p){return p.length===c.n&&p.every(x=>Number.isInteger(x)&&x>=1&&x<=c.n)&&new Set(p).size===c.n;}
export function evaluate(c,p){return c.rules.map(r=>{try{return !!r.ok(p,c.n)}catch{return false}});}
export function solve(c){return perms(c.n).filter(p=>evaluate(c,p).every(Boolean));}
export const rank=n=>n===24?'午夜調度長':n>=19?'銀燈指揮官':n>=13?'夜班領航員':'見習調度員';
