"use strict";
// Add new games as independent entries; keep IDs stable for local saves.
window.MIST_GAMES = [
 {id:"bakery",name:"這是本店特色！",category:"經營",cover:"/games/bakery/cover.webp",desc:"接手奶奶的麵包店，和橘貓阿肥一起揉麵、接住草莓雨，把意外烤成招牌麵包！",instructions:"選「故事開店」經營麵包店，或從「自創練習」開始，親手調配、揉麵、發酵和烘烤。",url:"/games/bakery/",updated:"2027-01-01",updateNote:"V0.4 手作烘焙、材料與設備商店、自創配方",featured:true},
 {id:"bao",name:"包子別裝蒜",category:"動作",cover:"/games/bao/cover.webp",desc:"功夫貓大鬧點心街！變成包子，抓準時機把整群餃子彈飛，再挑戰蒸籠大王。",instructions:"A、D 移動，按住 J 連打。紅色驚嘆號出現時按住 K 反擊。手機可用畫面下方的按鈕。",url:"/games/bao/",updated:"2026-12-31",updateNote:"四波點心大混戰，支援雙指操作與本機選歌",featured:true},
 {id:"stitch-lord",name:"縫合魔王",category:"策略",cover:"/games/stitch-lord/cover.webp",desc:"反向塔防！操控魔王，用 15 族、136 種部件拼出怪物軍團，親自攻破人類城堡。",instructions:"在工坊拼怪物後出發攻城。WASD 或拖曳移動魔王，1 到 4 出兵，空白鍵、Q、E、R 放技能。",url:"/games/stitch-lord/",updated:"2027-01-01",updateNote:"V4：冒險家側面圖與倒地動作、會動的地圖、25 種新塔、60 種地塊、單一魔王上場",featured:true},
 {id:"snack-rescue",name:"麻糬鼠・森林聚落",category:"經營",cover:"/games/snack-rescue/cover.webp",desc:"指揮可愛鼠群採集材料、打造森林聚落，招募更多隊友，在動態森林舉辦野餐派對。",instructions:"點擊資源採集，選擇設施後在營地附近放置；拖曳視角、滾輪縮放、WASD 移動隊長。",url:"/games/snack-rescue/",updated:"2026-12-31",updateNote:"V2：開放世界、即時建造、鼠群自主工作、天氣與動態鏡頭",featured:true},
 {id:"pun-mart",name:"笑到結帳",category:"休閒",cover:"/games/pun-mart/cover.webp",desc:"奇葩客人登門！猜 16 道諧音冷梗，選商品、拚連擊，把便利商店變成笑話現場。",instructions:"閱讀客人點單，選出符合諧音梗的商品。可選悠閒班或 15 秒尖峰班。",url:"/games/pun-mart/",updated:"2026-12-31",updateNote:"新上架：16 道諧音梗、兩種模式、原創插畫與音效",featured:true},
 {id:"midnight-signal",name:"午夜調度室",category:"策略",cover:"/games/midnight-signal/cover.webp",desc:"雨夜電報、原創角色與中文配音。推理八道列車配置任務，送旅人回家。",instructions:"選擇列車，再點選月台，依電報線索配置全部列車。",url:"/games/midnight-signal/",updated:"2026-12-31",updateNote:"新上架：八道唯一解調度關卡、原創配樂與中文角色語音",featured:true},
 {id:"starlit-tea",name:"星霧茶館",category:"經營",cover:"/games/starlit-tea/cover.webp",desc:"原創奇幻角色立繪，為三位旅人調配十二道星光茶方。",instructions:"閱讀茶客心願，選擇食材，調配符合風味需求的茶。",url:"/games/starlit-tea/",updated:"2026-12-31",updateNote:"新上架：三位原創角色、12 道茶方與沉浸式茶館場景",featured:true},
 {id:"prism",name:"光之折射",category:"解謎",cover:"/games/light-weaver/prism-garden.webp",desc:"旋轉鏡片、啟動結晶，探索十六座稜光迷宮。",instructions:"點擊鏡片改變光線方向。",url:"/games/light-weaver/",updated:"2026-12-31",updateNote:"V3：全螢幕舞台、原創機關素材、16 關與雙色稜鏡",featured:true},
 {id:"leaf",name:"風葉小徑",category:"動作",cover:"/covers/leaf.webp",desc:"左右移動小籃子，接住飄落的葉子。",instructions:"滑鼠或觸控左右移動，也可使用方向鍵。30秒內接住最多葉子。",builtin:"leaf",updated:"2026-12-31",featured:true},
 {id:"memory",name:"森林記憶",category:"解謎",cover:"/covers/memory.webp",desc:"翻開藏著森林圖案的卡片，找出配對。",instructions:"一次翻兩張卡牌；找出所有相同圖案，越少次越好。",builtin:"memory",updated:"2026-12-31",featured:true},
 {id:"stars",name:"星光捕手",category:"休閒",cover:"/covers/stars.webp",desc:"追逐夜空中跳動的星星，挑戰速度。",instructions:"20秒內盡可能點擊出現的星星。",builtin:"stars",updated:"2026-12-31",featured:true}
];
