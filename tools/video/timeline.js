// Scene timeline. Times in seconds.
const POSE_A={x:560,y:548,s:1,ry:9,rz:0};
const POSE_B={x:580,y:548,s:1,ry:-6,rz:0};
let _t=0;const S=(o)=>{o.start=_t;_t+=o.dur;return o};
window.SCENES=[
 S({id:'cold',kind:'cold',dur:9,chap:null}),
 S({id:'problem',kind:'problem',dur:14,chap:[1,'The problem']}),
 S({id:'meet',kind:'phone',dur:12,clip:'today_intro',off:1.0,pose:POSE_A,chap:[2,'Meet the app'],
   cap:{k:'Introducing',h:'Ramadan Deeds',b:'One beautiful app that turns your Ramadan intentions into daily habits, and brings your family along with you.',chips:['Works offline','6 languages','Family circles']}}),
 S({id:'deeds',kind:'phone',dur:19,clip:'deeds',off:0.2,pose:POSE_B,chap:[3,'Feature tour'],
   cap:{k:'Daily deeds',h:'Every good deed counts.',b:'Tick off prayers, fasting, Quran, charity and kindness. Points unlock levels and badges.',chips:['Five-prayer streak','8 levels','12 badges']},
   callouts:[{a:16.2,b:18.8,src:[18,206,354,66],dst:[930,690,500]}]}),
 S({id:'journey',kind:'phone',dur:14,clip:'journey',off:0.4,pose:POSE_A,chap:[3,'Feature tour'],
   cap:{k:'The lantern journey',h:'30 nights. 30 lanterns.',b:'Score 60 points and that night\'s lantern lights up. Watch your whole month glow.',chips:['Odd nights starred','Tap any day to edit']}}),
 S({id:'iftar',kind:'phone',dur:11,clip:'iftar',off:0.6,pose:POSE_B,chap:[3,'Feature tour'],
   cap:{k:'Iftar & suhoor',h:'Never miss the moment.',b:'A live countdown with prayer times for your location, calculated on your phone, even offline.',chips:['GPS or 32 cities','8 calculation methods','Hanafi Asr option']},
   callouts:[{a:0.9,b:3.8,src:[16,262,358,118],dst:[930,650,500]}]}),
 S({id:'qadr',kind:'phone',dur:11,clip:'qadr',off:0.3,pose:POSE_A,chap:[3,'Feature tour'],
   cap:{k:'Laylat al-Qadr mode',h:'The last ten nights, doubled.',b:'Night worship earns double points, and the odd nights are marked so you never miss them.',chips:['Auto-on from night 21','Dua of pardon']}}),
 S({id:'hadith',kind:'phone',dur:17,clip:'hadith',off:1.6,pose:POSE_B,chap:[3,'Feature tour'],
   cap:{k:'Daily inspiration',h:'A hadith a day. A deed to act on.',b:'Thirty well-known hadith with their sources, a daily good-deed challenge, and a tasbih counter for your dhikr.',chips:['Bukhari · Muslim · Tirmidhi','Linked to sunnah.com','Tasbih counter']}}),
 S({id:'quran',kind:'phone',dur:24,clip:'quran',off:0.6,pose:POSE_A,chap:[3,'Feature tour'],
   caps:[{at:0,k:'Quran reader',h:'The mushaf, in your hand.',b:'Verified Tanzil Uthmani text across all 604 pages, with a page turn that feels like paper.',chips:['604 pages','Juz & surah jump','Bookmark & khatm goal']},
         {at:9.6,k:'Listen & reflect',h:'Night pages. 14 reciters.',b:'Ayah-by-ayah recitation with highlighting, repeat for memorizing, and automatic page turns.',chips:['Alafasy','Abdul Basit','Sudais','Maher Al-Muaiqly','+10 more']}]}),
 S({id:'cust',kind:'phone',dur:10,clip:'customize',off:0.5,pose:POSE_B,chap:[3,'Feature tour'],
   cap:{k:'Make it yours',h:'Your Today, your way.',b:'Reorder cards, hide what you don\'t need, and add your own deeds.',chips:['Drag-free reordering','Custom deeds']}}),
 S({id:'famtitle',kind:'famtitle',dur:3.6,chap:[4,'Family & friends']}),
 S({id:'family',kind:'phone',dur:23,clip:'family',off:0.2,pose:POSE_A,chap:[4,'Family & friends'],
   caps:[{at:0,k:'Family & friends circle',h:'See everyone\'s progress, every day.',b:'Progress rings for the whole family right on Today. Someone hasn\'t started? Send a cheer in one tap.',chips:['Join with a code','One-tap encouragement']},
         {at:11.8,k:'Shared khatm & leaderboard',h:'Race to good, together.',b:'Finish the Quran as a family and keep a friendly leaderboard. Only progress is shared, never which deeds.',chips:['Family khatm bar','Private by design']}]}),
 S({id:'langs',kind:'langs',dur:13,chap:[5,'Six languages']}),
 S({id:'recap',kind:'phone',dur:14,clip:'recap',off:0.3,pose:POSE_B,chap:[6,'Share & recap'],
   cap:{k:'Share & reflect',h:'Your Ramadan, wrapped.',b:'Swipe through your month in a personal recap, and share a beautiful day card with family.',chips:['Month recap','Share cards']}}),
 S({id:'install',kind:'install',dur:9,chap:[6,'Share & recap'],
   cap:{k:'Install & go',h:'On every phone. Even offline.',b:'Add it to your home screen in seconds. Your deeds stay private on your device.',chips:['Works offline','No account needed','iPhone & Android']}}),
 S({id:'impact',kind:'impact',dur:12,chap:[7,'Impact']}),
 S({id:'close',kind:'close',dur:8.5,chap:null}),
];
window.TOTAL=_t;
