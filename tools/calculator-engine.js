// Finishing material quantity engine. Every rate has a source and a confidence: A data sheet or standard, B published reference, C estimate to confirm with the supplier.
const ENGINE_V = 2;
const RATES = [
  // [المفتاح, الاسم, القيمة, الوحدة, الثقة, المصدر, المجموعة]
  ['mixIn','خلطة اللياسة الداخلية (1 أسمنت : كام رمل)',4,'رمل','B','IS 10067 جدول 1 (من 3 إلى 6)','لياسة ومباني'],
  ['thIn','سماكة اللياسة الداخلية',2.5,'سم','B','المرجع 2 سم، ومباني البلوك في الموقع تصل غالبًا إلى 2.5','لياسة ومباني'],
  ['mixOut','خلطة اللياسة الخارجية (1 : كام رمل)',4,'رمل','B','IS 10067 جدول 1','لياسة ومباني'],
  ['thOut','سماكة اللياسة الخارجية',2.5,'سم','C','تقدير، يتأكد من استواء الحائط','لياسة ومباني'],
  ['mortarF','زيادة المونة لملء العراميس',1.12,'×','A','CPWD DAR: ‏0.224 م³ لكل 10 م² بسماكة 20 مم','لياسة ومباني'],
  ['splC','أسمنت الطرطشة',3,'كجم/م²','C','هندسي: طبقة 5 مم بخلطة 1:2','لياسة ومباني'],
  ['splS','رمل الطرطشة',.005,'م³/م²','C','هندسي: طبقة 5 مم','لياسة ومباني'],
  ['blk','بلوك 20×20×40',12.5,'بلوكة/م²','B','مرجع سعودي منشور (12–13)','لياسة ومباني'],
  ['blkBag','بلوك لكل كيس أسمنت مونة',100,'بلوكة','C','هندسي: عراميس 1 سم وخلطة 1:5. المراجع من 70 إلى 140','لياسة ومباني'],
  ['scrTh','سماكة السكريد',5,'سم','B','OpenConstructionERP','أرضيات'],
  ['scrMix','خلطة السكريد (1 : كام رمل)',4,'رمل','B','IS 10067 جدول 1','أرضيات'],
  ['adhF','لاصق بلاط الأرضيات',6,'كجم/م²','A','Sika: ‏1.5 كجم لكل 1 مم. السماكة تزيد تلقائيًا مع مقاس البلاط','أرضيات'],
  ['adhW','لاصق بلاط الجدران',4.5,'كجم/م²','A','Sika: ‏1.5 كجم لكل 1 مم. السماكة تزيد تلقائيًا مع مقاس البلاط','أرضيات'],
  ['adhM','لاصق الرخام',7.5,'كجم/م²','A','Sika: ‏1.5 كجم/م² لكل 1 مم × 5 مم','أرضيات'],
  ['tt','سماكة البلاطة',10,'مم','C','حسب اختيارك','أرضيات'],
  ['tj','عرض العرموس',2,'مم','C','حسب اختيارك','أرضيات'],
  ['spc','مسافة كلبسات التسوية على العرموس',.3,'م','C','هندسي: كلبسة كل 30 سم','أرضيات'],
  ['wpWet','عزل أسمنتي للحمامات (2 مم)',4,'كجم/م²','A','SikaTop Seal-107: ‏2 كجم/م² لكل 1 مم','عزل'],
  ['wpUp','ارتفاع العزل على الجدار',0.3,'م','B','المكتب الفني (15–30 سم)','عزل'],
  ['wpSh','عزل إضافي لجدران الدش لكل حمام',4.5,'م²','C','هندسي: دش 90×90 بثلاثة جدران وارتفاع 2 م، ناقص الوزرة','عزل'],
  ['wpLap','معامل ركوب لفائف السطح (لكل طبقة)',1.13,'×','B','ركوب 10 سم جانبي و15 سم طرفي على لفة 1×10','عزل'],
  ['rollN','عدد طبقات لفائف السطح',2,'طبقة','C','الشائع في أسطح الفلل. يتأكد من مواصفة العزل','عزل'],
  ['rfUp','طلوع اللفائف على الدروة',.3,'م','B','المكتب الفني (25–30 سم)','عزل'],
  ['xps','ألواح عزل حراري',1.05,'م²/م²','C','هندسي، والسماكة من متطلبات كود الطاقة','عزل'],
  ['rfScr','سماكة صبة الحماية فوق العزل',5,'سم','C','تقدير، يتأكد من تفصيلة السطح','عزل'],
  ['wpPrim','برايمر بيتومين',0.3,'لتر/م²','C','تقدير، يتأكد من داتا شيت المورد','عزل'],
  ['fur','بروفايل أوميغا للسقف (كل 40 سم)',2.5,'م/م²','A','Knauf KC B001: محاور 400 مم','جبس'],
  ['main','بروفايل رئيسي للسقف (كل 1 م)',1,'م/م²','C','هندسي، المسافة تتأكد من جدول الأحمال','جبس'],
  ['hang','علّاقات السقف',1.25,'حبة/م²','C','هندسي، كل 80 سم على الرئيسي','جبس'],
  ['stud','قوائم القواطع (كل 60 سم)',2,'م/م²','C','هندسي 1.67 + الأطراف والفتحات','جبس'],
  ['scrC','مسامير الجبس لكل وجه',14,'حبة/م²','C','هندسي من مسافات Knauf (300 مم و100 مم على الأطراف)','جبس'],
  ['tape','شريط فواصل لكل وجه',1.25,'م/م²','B','هندسي من لوح 1.2×2.4','جبس'],
  ['comp','معجون فواصل لكل وجه',0.5,'كجم/م²','C','تقدير، يتأكد من المورد','جبس'],
  ['coveW','عرض ألواح بيت النور المفرود',.6,'م','C','تقدير، يتأكد من تفصيلة الجبس','جبس'],
  ['putty','معجون جدران لكل وجه',0.36,'كجم/م²','A','Jotun Stucco: ‏2.8 م²/كجم نظري. يزيد على اللياسة الخشنة','دهانات'],
  ['puttyN','عدد أوجه المعجون',3,'وجه','B','Jotun: وجهان تنعيم، واللياسة الجديدة تحتاج وجهًا إضافيًا','دهانات'],
  ['prim','فرد البرايمر',8.5,'م²/لتر','A','Jotun PVA Primer ‏(6.4–10.7)','دهانات'],
  ['pnt','فرد الدهان الداخلي',9,'م²/لتر','A','Jotun Wonderwall ‏(9–15)، أخذنا الأقل لأن اللياسة الجديدة تمتص أكثر','دهانات'],
  ['pntN','عدد أوجه الدهان',2,'وجه','A','Jotun ‏(2–3)','دهانات'],
  ['pntO','فرد الدهان الخارجي',8,'م²/لتر','B','Miqatona (8–10)','دهانات'],
  ['wire','سلك مفرد لكل نقطة كهرباء',36,'م','C','هندسي: مسار 12 م × 3 أسلاك. المسارات الفعلية من المخطط','كهرباء وسباكة وتكييف'],
  ['ppr','مواسير تغذية لكل حمام',30,'م','C','تقدير (20–35 م): بارد وساخن وراجع','كهرباء وسباكة وتكييف'],
  ['pvc','مواسير صرف لكل حمام',15,'م','C','تقدير (8–20 م) شامل التهوية','كهرباء وسباكة وتكييف'],
  ['acCu','مسار نحاس لكل وحدة سبليت',10,'م','C','تقدير (5–15 م)، المسار الفعلي أدق','كهرباء وسباكة وتكييف'],
  ['acDr','صرف لكل وحدة سبليت',8,'م','C','تقدير (5–10 م)','كهرباء وسباكة وتكييف'],
  ['stT','مساحة رخام الدرجة لكل متر عرض',.5,'م²','C','هندسي: نائمة 30 + قائمة 17 + بروز 3 سم','رخام'],
  ['thr','رخام عتبة الباب',.2,'م²/باب','C','هندسي: 0.9 × 0.2 م وزيادة بسيطة','رخام'],
  ['silW','عرض جلسة الشباك',.25,'م','C','تقدير، حسب سماكة الجدار','رخام'],
  ['dw','عرض الباب',.9,'م','C','حسب اختيارك','فتحات'],
  ['dh','ارتفاع الباب',2.1,'م','C','حسب اختيارك','فتحات'],
  ['wCem','هالك أسمنت ورمل',5,'%','B','ممارسة شائعة','هالك'],
  ['wBlk','هالك بلوك',5,'%','B','مرجع سعودي منشور','هالك'],
  ['wTile','هالك بلاط',10,'%','B','ممارسة شائعة (7–10). يزيد تلقائيًا مع المقاس الكبير والتركيب المائل','هالك'],
  ['wMar','هالك رخام',12,'%','B','مرجع سعودي منشور (10–15)','هالك'],
  ['wGyp','هالك جبس بورد',10,'%','B','ممارسة شائعة (7–10)','هالك'],
  ['wPnt','هالك دهانات',10,'%','B','ممارسة شائعة','هالك'],
  ['wStone','هالك حجر واجهات',10,'%','B','ممارسة شائعة (8–12)','هالك'],
  ['wPaper','هالك ورق جدران',15,'%','B','ممارسة شائعة (10–15)','هالك'],
  ['wGen','هالك باقي المواد',5,'%','C','تقدير','هالك'],
  ['wElec','هالك سلك ومواسير',12,'%','B','مرجع سعودي منشور (10–15)','هالك'],
];
const MORTAR = {3:[424,.90],4:[339.5,.96],5:[280,.99],6:[232.5,.99]}; // IS 10067: كجم أسمنت (كيس 50) و م³ رمل لكل م³ مونة
const TILES = ['30x60','60x60','80x80','60x120','120x120'];
const PATTERNS = {straight:0, diagonal:5, herringbone:10}; // extra waste, percentage points
// Accepts Arabic digits and decimal marks, which Arabic phone keyboards type.
const toNum = v => typeof v==='number' ? v : parseFloat(String(v??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٫,،]/g,'.'));
const n0 = v => { const x = toNum(v); return Number.isFinite(x) && x > 0 ? x : 0; };
function rateMap(p) {
  const o=p.rates||{}, x=p.ext||{}, set=k=>o[k]!==undefined && o[k]!=='' && Number.isFinite(toNum(o[k])) && toNum(o[k])>=0;
  const R=Object.fromEntries(RATES.map(r=>[r[0], set(r[0]) ? toNum(o[r[0]]) : r[2]]));
  const size=(v,d)=>(TILES.includes(v)?v:d).split('x').map(Number);
  [R.tl,R.tw]=set('tl')&&set('tw') ? [toNum(o.tl),toNum(o.tw)] : size(x.tileF,'60x60');
  [R.wl,R.ww]=x.tileW ? size(x.tileW,'60x60') : [R.tl,R.tw];
  // Bigger tiles need a deeper bed and waste more in cuts. A value typed by the user always wins.
  const big=(a,b)=>Math.max(a,b)>60, small=(a,b)=>Math.max(a,b)<=30;
  if (!set('adhF')) R.adhF = big(R.tl,R.tw)?7.5:small(R.tl,R.tw)?4.5:6;
  if (!set('adhW')) R.adhW = big(R.wl,R.ww)?6:small(R.wl,R.ww)?3.5:4.5;
  const w=R.wTile, extra=(a,b)=>set('wTile')?0:big(a,b)?3:0;
  R.wTileF = w + extra(R.tl,R.tw) + (PATTERNS[x.pat]||0);
  R.wTileW = w + extra(R.wl,R.ww);
  for (const k of ['blkBag','prim','pnt','pntO','spc']) if (!(R[k]>0)) R[k]=RATES.find(r=>r[0]===k)[2]; // divisors
  return R;
}

const STAGES = ['لياسة ومباني','كهرباء وسباكة وتكييف','عزل','أرضيات وجدران','جبس','دهانات','واجهات وأبواب'];

function works(p) {
  const w = {plIn:0,plOut:0,block:0,screed:0,fTile:0,wTile:0,marble:0,wood:0,paper:0,skirt:0,wet:0,wetP:0,gypG:0,bead:0,mesh:0,roof:0,gypC:0,gypCP:0,gypP:0,trk:0,paintW:0,paintC:0,paintO:0,stone:0,doors:0,elec:0,baths:0,sil:0,roofUp:0,roofIns:0,roofTile:0,stair:0,sill:0,thr:0,cove:0,ac:0,fill:0};
  const rows = [], R = rateMap(p);
  for (const r of p.rooms) {
    const l=n0(r.l), b=n0(r.w), h=n0(r.h), n=n0(r.n)||1, d=n0(r.doors), win=n0(r.win);
    // Irregular rooms: measured floor area and perimeter replace length x width.
    const fl=n0(r.fa)||l*b, per=n0(r.fp)||2*(l+b), gross=per*h, open=d*R.dw*Math.min(R.dh,h||R.dh)+win, net=Math.max(0,gross-open), pd=Math.max(0,per-d*R.dw);
    // Tile up to a height, paint above it. Windows are taken from the painted part first.
    const th=Math.min(n0(r.th)||h,h), tiled=r.wall!=='tile'?0:th>=h?net:Math.min(net,Math.max(0,per*th-d*R.dw*Math.min(R.dh,th)));
    rows.push({name:r.name,n,floor:fl,per,gross,open,net});
    const add=(k,v)=>w[k]+=v*n;
    if (r.plaster) add('plIn', net + (r.ceil==='paint'?fl:0));
    if (r.screed) add('screed', fl);
    if (r.wet) { add('wet', fl+per*R.wpUp+R.wpSh); add('wetP', per); add('sil', per+4*h); add('baths',1); }
    if (r.floor==='tile') add('fTile',fl);
    if (r.floor==='marble') add('marble',fl);
    if (r.floor==='wood') add('wood',fl);
    if (r.floor!=='none' && r.wall!=='tile') add('skirt',pd);
    if (r.wall==='tile') { add('wTile',tiled); add('paintW',net-tiled); }
    if (r.wall==='paint') add('paintW',net);
    if (r.wall==='paper') add('paper',net);
    if (r.ceil==='gyp') { add('gypC',fl); if(r.wet) add('gypG',fl); add('gypCP',per); add('paintC',fl); }
    if (r.ceil==='paint') add('paintC',fl);
    add('elec', n0(r.elec));
  }
  const x=p.ext||{}, gp=n0(x.gyp), gh=n0(x.gypH)||3;
  w.gypP=gp; w.trk=gp?2*gp/gh:0; w.plIn=Math.max(0,w.plIn-2*gp);
  for (const k of ['block','plOut','paintO','stone','roof','roofIns','roofTile','doors','bead','mesh','cove','ac']) w[k]=n0(x[k]);
  w.roofUp = w.roof ? (n0(x.roofP)||4*Math.sqrt(w.roof))*R.rfUp : 0;   // square roof when the parapet length is not given
  w.stair = n0(x.steps)*(n0(x.stepW)||1.2)*R.stT;
  w.sill = n0(x.sill)*R.silW; w.thr = w.doors*R.thr;
  w.fill = (w.fTile+w.marble)*n0(x.fill)/100;
  w.paintC += w.cove*R.coveW;
  return {w,rows,R};
}

function materials(p) {
  const {w,R,rows}=works(p), out=[];
  const M=(k,trade,name,unit,net,waste,pack,packName,how)=>{ if(net>1e-9) out.push({k,trade,name,unit,net,waste,gross:net*(1+waste/100),pack,packName,buy:Math.ceil(net*(1+waste/100)/pack-1e-6),how}); };
  const mor=(a,cm,mix,f)=>{const v=a*cm/100*f,c=MORTAR[mix]||MORTAR[4];return[v*c[0],v*c[1]]};
  const a=mor(w.plIn,R.thIn,R.mixIn,R.mortarF), b=mor(w.plOut,R.thOut,R.mixOut,R.mortarF), s=mor(w.screed,R.scrTh,R.scrMix,1);
  const nb=w.block*R.blk, bk=nb/R.blkBag, T='لياسة ومباني', F='أرضيات وجدران';
  const sa=w.plIn+w.plOut;
  M('cemSpl',T,'أسمنت طرطشة','كجم',sa*R.splC,R.wCem,50,'كيس (50 كجم)','مساحة اللياسة × 3 كجم');
  M('sandSpl',T,'رمل خشن للطرطشة','م³',sa*R.splS,R.wCem,1,'م³','مساحة اللياسة × 5 مم');
  M('bead',T,'زوايا لياسة','م',w.bead,R.wGen,3,'عود 3 م','الطول المدخل');
  M('mesh',T,'شبك لياسة','م',w.mesh,R.wGen,1,'م','الطول المدخل');
  M('block',T,'بلوك 20×20×40','بلوكة',nb,R.wBlk,1,'بلوكة','مساحة القواطع × بلوك لكل م²');
  M('cemPl',T,'أسمنت لياسة','كجم',a[0]+b[0],R.wCem,50,'كيس (50 كجم)','مساحة × سماكة × 1.12 × كجم أسمنت لكل م³');
  M('sandPl',T,'رمل لياسة','م³',a[1]+b[1],R.wCem,1,'م³','نفس حجم المونة × رمل لكل م³');
  M('cemBk',T,'أسمنت مونة البلوك','كجم',bk*50,R.wCem,50,'كيس (50 كجم)','عدد البلوك ÷ بلوك لكل كيس');
  M('sandBk',T,'رمل مونة البلوك','م³',bk*.99/5.6,R.wCem,1,'م³','خلطة 1:5');
  M('fill',F,'رمل دفان تحت الأرضيات','م³',w.fill,R.wCem,1,'م³','مساحة البلاط والرخام × سماكة الدفان');
  M('cemSc',F,'أسمنت سكريد','كجم',s[0],R.wCem,50,'كيس (50 كجم)','مساحة × سماكة × كجم لكل م³');
  M('sandSc',F,'رمل سكريد','م³',s[1],R.wCem,1,'م³','مساحة × سماكة × رمل لكل م³');
  const gr=(a,b)=>(a+b)*10/(a*b*100)*R.tt*R.tj*1.6, clip=(a,b)=>(a+b)*100/(a*b)/R.spc;
  M('tileF',F,`بلاط أرضيات ${R.tl}×${R.tw}`,'م²',w.fTile,R.wTileF,R.tl*R.tw/1e4,'بلاطة','مساحة الأرضية');
  M('tileW',F,`بلاط جدران ${R.wl}×${R.ww}`,'م²',w.wTile,R.wTileW,R.wl*R.ww/1e4,'بلاطة','صافي الجدران بعد الفتحات');
  M('marble',F,'رخام أرضيات','م²',w.marble,R.wMar,1,'م²','مساحة الأرضية');
  M('adh',F,'لاصق بلاط ورخام','كجم',w.fTile*R.adhF+w.wTile*R.adhW+w.marble*R.adhM,R.wGen,20,'كيس (20 كجم)','مساحة × 1.5 كجم لكل مم سماكة. السماكة حسب مقاس البلاط');
  M('grout',F,'ترويبة العراميس (روبة)','كجم',w.fTile*gr(R.tl,R.tw)+w.wTile*gr(R.wl,R.ww),R.wGen,5,'كيس (5 كجم)','معادلة Mapei: (أ+ب)÷(أ×ب)×السماكة×العرموس×1.6');
  M('clip',F,'كلبسات تسوية البلاط','حبة',w.fTile*clip(R.tl,R.tw)+w.wTile*clip(R.wl,R.ww),R.wGen,100,'كيس 100','طول العراميس ÷ 0.3 م');
  M('sil',F,'سيليكون زوايا الحمامات','أنبوبة',w.sil/10,R.wGen,1,'أنبوبة','محيط الحمام + 4 زوايا رأسية، أنبوبة لكل 10 م');
  M('stair',F,'رخام درج','م²',w.stair,R.wMar,1,'م²','عدد الدرجات × العرض × (نائمة + قائمة)');
  M('sill',F,'رخام عتبات وجلسات شبابيك','م²',w.thr+w.sill,R.wMar,1,'م²','الأبواب × 0.2 م² + طول الشبابيك × 0.25 م');
  M('wood',F,'باركيه أو SPC','م²',w.wood,R.wTile,1,'م²','مساحة الأرضية');
  M('under',F,'فوم تحت الباركيه','م²',w.wood,R.wGen,1,'م²','مساحة الأرضية');
  M('skirt',F,'وزرات','م',w.skirt,R.wTile,1,'م','المحيط ناقص الأبواب');
  M('paper',F,'ورق جدران','م²',w.paper,R.wPaper,5.3,'رول 0.53×10','صافي الجدران');
  M('wet','عزل','عزل أسمنتي للحمامات','كجم',w.wet*R.wpWet,R.wGen,25,'عبوة (25 كجم)','(الأرضية + المحيط × ارتفاع العزل + جدران الدش) × 4 كجم');
  M('wetT','عزل','شريط زوايا العزل','م',w.wetP,R.wGen,1,'م','محيط الحمامات');
  M('roll','عزل','لفائف بيتومين للسطح','م²',(w.roof+w.roofUp)*R.wpLap*R.rollN,R.wGen,10,'لفة 10 م²','(السطح + طلوع الدروة) × الركوب × عدد الطبقات');
  M('bprim','عزل','برايمر بيتومين','لتر',(w.roof+w.roofUp)*R.wpPrim,R.wGen,18,'سطل (18 لتر)','(السطح + طلوع الدروة) × المعدل');
  M('xps','عزل','ألواح عزل حراري للسطح (XPS)','م²',w.roofIns*R.xps,R.wGen,.75,'لوح 0.6×1.25','مساحة العزل × 1.05');
  const rs=mor(w.roofTile,R.rfScr,R.scrMix,1);
  M('cemRf','عزل','أسمنت صبة السطح','كجم',rs[0],R.wCem,50,'كيس (50 كجم)','مساحة بلاط السطح × السماكة × كجم لكل م³');
  M('sandRf','عزل','رمل صبة السطح','م³',rs[1],R.wCem,1,'م³','مساحة بلاط السطح × السماكة');
  M('tileR','عزل','بلاط سطح','م²',w.roofTile,R.wTile,1,'م²','مساحة بلاط السطح');
  M('gypC','جبس','ألواح جبس عادية للسقف','م²',w.gypC-w.gypG,R.wGyp,2.88,'لوح 1.2×2.4','سقف الغرف من غير الحمامات');
  M('gypG','جبس','ألواح خضراء مقاومة للرطوبة','م²',w.gypG,R.wGyp,2.88,'لوح 1.2×2.4','سقف الحمامات');
  M('fur','جبس','بروفايل أوميغا','م',w.gypC*R.fur,R.wGen,3,'عود 3 م','مساحة السقف × 2.5');
  M('main','جبس','بروفايل رئيسي','م',w.gypC*R.main,R.wGen,3,'عود 3 م','مساحة السقف × 1');
  M('angle','جبس','زاوية محيط السقف','م',w.gypCP,R.wGen,3,'عود 3 م','محيط الغرف');
  M('hang','جبس','علّاقات السقف','حبة',w.gypC*R.hang,R.wGen,1,'حبة','مساحة السقف × 1.25');
  M('gypP','جبس','ألواح جبس للقواطع (وجهين)','م²',2*w.gypP,R.wGyp,2.88,'لوح 1.2×2.4','مساحة القواطع × 2');
  M('stud','جبس','قوائم القواطع','م',w.gypP*R.stud,R.wGen,3,'عود 3 م','مساحة القواطع × 2');
  M('trk','جبس','مجرى علوي وسفلي','م',w.trk,R.wGen,3,'عود 3 م','2 × المساحة ÷ الارتفاع');
  M('wool','جبس','صوف صخري','م²',w.gypP,R.wGen,1,'م²','مساحة القواطع');
  M('cove','جبس','ألواح جبس لبيت النور','م²',w.cove*R.coveW,R.wGyp,2.88,'لوح 1.2×2.4','الطول × العرض المفرود');
  M('led','جبس','شريط إضاءة LED','م',w.cove,R.wGen,5,'رول 5 م','طول بيت النور');
  const gf=w.gypC+2*w.gypP+w.cove*R.coveW;
  M('screw','جبس','مسامير جبس','حبة',gf*R.scrC,R.wGen,1000,'علبة 1000','مساحة الألواح × 14');
  M('tape','جبس','شريط فواصل','م',gf*R.tape,R.wGen,75,'رول 75 م','مساحة الألواح × 1.25');
  M('comp','جبس','معجون فواصل','كجم',gf*R.comp,R.wGen,25,'كيس (25 كجم)','مساحة الألواح × 0.5');
  const pi=w.paintW+w.paintC;
  M('putty','دهانات','معجون جدران وأسقف','كجم',pi*R.putty*R.puttyN,R.wPnt,25,'سطل (25 كجم)','المساحة × المعدل × الأوجه');
  M('prim','دهانات','برايمر داخلي','لتر',pi/R.prim,R.wPnt,18,'سطل (18 لتر)','المساحة ÷ الفرد');
  M('pntW','دهانات','دهان جدران','لتر',w.paintW/R.pnt*R.pntN,R.wPnt,18,'سطل (18 لتر)','المساحة ÷ الفرد × الأوجه');
  M('pntC','دهانات','دهان أسقف','لتر',w.paintC/R.pnt*R.pntN,R.wPnt,18,'سطل (18 لتر)','المساحة ÷ الفرد × الأوجه');
  M('primO','دهانات','برايمر خارجي','لتر',w.paintO/R.prim,R.wPnt,18,'سطل (18 لتر)','المساحة ÷ الفرد');
  M('pntO','دهانات','دهان خارجي','لتر',w.paintO/R.pntO*R.pntN,R.wPnt,18,'سطل (18 لتر)','المساحة ÷ الفرد × الأوجه');
  M('stone','واجهات وأبواب','حجر واجهات','م²',w.stone,R.wStone,1,'م²','المساحة الصافية. التثبيت من الشوب دروينج');
  M('doors','واجهات وأبواب','أبواب','باب',w.doors,0,1,'باب','العدد');
  const E='كهرباء وسباكة وتكييف';
  M('wire',E,'سلك كهرباء مفرد','م',w.elec*R.wire,R.wElec,91,'لفة 91 م','النقاط × متر سلك لكل نقطة');
  M('ebox',E,'علب كهرباء','حبة',w.elec,R.wGen,1,'حبة','عدد النقاط');
  M('ppr',E,'مواسير تغذية','م',w.baths*R.ppr,R.wElec,4,'ماسورة 4 م','الحمامات × 30 م');
  M('pvc',E,'مواسير صرف','م',w.baths*R.pvc,R.wElec,4,'ماسورة 4 م','الحمامات × 15 م');
  M('sani',E,'طقم صحي (كرسي، مغسلة، خلاط، شطاف، سيفون)','طقم',w.baths,0,1,'طقم','عدد الحمامات');
  M('acCu',E,'مسار نحاس للسبليت (خطين معزولين)','م',w.ac*R.acCu,R.wGen,15,'لفة 15 م','الوحدات × 10 م');
  M('acDr',E,'صرف مكيفات','م',w.ac*R.acDr,R.wElec,4,'ماسورة 4 م','الوحدات × 8 م');
  out.sort((a,b)=>STAGES.indexOf(a.trade)-STAGES.indexOf(b.trade));   // buying order on site
  return {w,rows,R,items:out};
}


const SAMPLE = {name:'مثال: شقة 3 غرف', rates:{}, ext:{block:40,gyp:12,gypH:3,plOut:0,paintO:0,stone:0,roof:0,doors:7,bead:60,mesh:80}, rooms:[
  {id:'a',name:'مجلس',l:6,w:4.5,h:3,n:1,doors:1,win:4,floor:'tile',wall:'paint',ceil:'gyp',plaster:true,screed:true,wet:false,elec:12},
  {id:'b',name:'صالة',l:7,w:5,h:3,n:1,doors:3,win:3,floor:'tile',wall:'paint',ceil:'gyp',plaster:true,screed:true,wet:false,elec:14},
  {id:'c',name:'غرفة نوم',l:4.5,w:4,h:3,n:2,doors:1,win:2.4,floor:'tile',wall:'paint',ceil:'gyp',plaster:true,screed:true,wet:false,elec:8},
  {id:'d',name:'مطبخ',l:4,w:3.5,h:3,n:1,doors:1,win:1.5,floor:'tile',wall:'tile',ceil:'gyp',plaster:true,screed:true,wet:false,elec:12},
  {id:'e',name:'حمام',l:2.4,w:1.8,h:3,n:2,doors:1,win:.4,floor:'tile',wall:'tile',ceil:'gyp',plaster:true,screed:true,wet:true,elec:4}]};

// Starting points only: typical room programmes, about 80% net to built area. The user edits them.
const room=(name,l,w,n,o={})=>({name,l,w,h:3.2,n,doors:1,win:2.5,floor:'tile',wall:'paint',ceil:'gyp',plaster:true,screed:true,wet:false,elec:10,...o});
const BATH={wall:'tile',wet:true,win:.4,elec:4}, KIT={wall:'tile',win:1.5,elec:14}, HALL={win:0,doors:4,elec:6};
const PLANS={
  flat:{area:140,rooms:SAMPLE.rooms},
  v300:{area:300,rooms:[room('مجلس',6,4.5,1,{win:4,elec:12}),room('مقلط',4.5,4,1),room('صالة',6,5,1,{doors:3,win:4,elec:14}),room('مطبخ',4.5,4,1,KIT),room('غرفة رئيسية',5,4.5,1,{doors:2,win:3}),room('غرف نوم',4.5,4,3),room('حمامات',2.4,1.8,4,BATH),room('مغاسل ضيوف',2,1.5,1,BATH),room('غرفة عاملة',3,2.5,1,{win:1,elec:5}),room('ممرات',8,2,2,HALL),room('غسيل',2.5,2,1,{wall:'tile',win:.5,elec:4})]},
  v450:{area:450,rooms:[room('مجلس رجال',7,5,1,{win:5,elec:14}),room('مجلس نساء',5.5,4.5,1,{win:4,elec:12}),room('مقلط',5,4.5,1),room('صالة',8,5.5,1,{doors:3,win:6,elec:16}),room('مطبخ',5,4.5,1,KIT),room('مطبخ تحضيري',3,2.5,1,{...KIT,elec:8}),room('غرفة رئيسية',6,5,1,{doors:2,win:4,elec:12}),room('غرفة ملابس',3,2.5,1,{win:0,elec:4}),room('غرف نوم',5,4.5,4),room('حمامات',2.6,2,5,BATH),room('مغاسل ضيوف',2,1.5,2,BATH),room('غرفة عاملة',3,3,1,{win:1,elec:5}),room('ممرات',9,2,2,HALL),room('غسيل',3,2,1,{wall:'tile',win:.5,elec:4})]},
  v600:{area:600,rooms:[room('مجلس رجال',8,6,1,{win:6,elec:16}),room('مجلس نساء',6,5,1,{win:4,elec:12}),room('مقلط',6,5,1,{elec:12}),room('صالة',9,6,1,{doors:4,win:8,elec:18}),room('صالة علوية',6,5,1,{doors:3,win:4,elec:12}),room('مطبخ',6,5,1,KIT),room('مطبخ تحضيري',4,3,1,{...KIT,elec:8}),room('غرفة رئيسية',7,5.5,1,{doors:2,win:5,elec:14}),room('غرفة ملابس',4,3,1,{win:0,elec:5}),room('غرف نوم',5.5,4.5,4),room('حمامات',2.8,2.2,6,BATH),room('مغاسل ضيوف',2,1.6,2,BATH),room('غرفة عاملة',3.5,3,1,{win:1,elec:5}),room('ممرات',10,2.2,2,HALL),room('غسيل',3.5,2.5,1,{wall:'tile',win:.5,elec:4})]}
};
function plan(key) {
  const t=PLANS[key], A=t.area, villa=key!=='flat', rooms=JSON.parse(JSON.stringify(t.rooms));
  const count=f=>rooms.filter(f).reduce((s,r)=>s+r.n,0), foot=A/2;
  // Villa: two equal floors, square footprint, 7.5 m high facade with 20% openings.
  const face=Math.round(4*Math.sqrt(foot)*7.5*.8), wt=rooms.reduce((s,r)=>s+r.n*(r.win||0)/1.4,0);
  return {name:'',rates:{},rooms,ext:villa?{block:Math.round(A*1.2),plOut:face,paintO:face,roof:foot,roofIns:foot,roofTile:foot,doors:count(()=>true),steps:22,stepW:1.2,sill:Math.round(wt),ac:count(r=>!r.wet&&r.wall!=='tile'&&r.win>0)}
    :{block:40,doors:count(()=>true),sill:Math.round(wt),ac:4}};
}
if (typeof module!=='undefined') module.exports={ENGINE_V,RATES,TILES,PATTERNS,STAGES,PLANS,SAMPLE,rateMap,works,materials,plan,n0};
