// UI for /calculator/. The engine (tools/calculator-engine.js) is placed above it by tools/genpages.py.
{
const $ = id => document.getElementById(id), page = $('page'), KEY = 'athar_calc_v1';
const en = () => page.dir === 'ltr', L = (a, e) => en() ? e : a;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fmt = (v, d = 1) => Number(v).toLocaleString('en-US', {maximumFractionDigits: d});
const track = (name, data) => window.gtag && gtag('event', name, data);

const STAGE_EN = {'لياسة ومباني':'Blockwork and plaster','كهرباء وسباكة وتكييف':'Electrical, plumbing and AC first fix','عزل':'Waterproofing and insulation','أرضيات وجدران':'Floors and walls','جبس':'Gypsum','دهانات':'Paint','واجهات وأبواب':'Facade and doors'};
const UNIT_EN = {'كجم':'kg','م³':'m³','م²':'m²','م':'m','لتر':'L','حبة':'pcs','بلوكة':'blocks','باب':'doors','طقم':'sets','أنبوبة':'tubes','بلاطة':'tiles','كيس 100':'bags of 100','كيس (50 كجم)':'bags (50 kg)','كيس (20 كجم)':'bags (20 kg)','كيس (25 كجم)':'bags (25 kg)','كيس (5 كجم)':'bags (5 kg)','عبوة (25 كجم)':'packs (25 kg)','سطل (18 لتر)':'pails (18 L)','سطل (25 كجم)':'pails (25 kg)','عود 3 م':'lengths of 3 m','ماسورة 4 م':'pipes of 4 m','لفة 91 م':'rolls of 91 m','لفة 15 م':'rolls of 15 m','لفة 10 م²':'rolls of 10 m²','رول 0.53×10':'rolls 0.53×10','رول 75 م':'rolls of 75 m','رول 5 م':'rolls of 5 m','علبة 1000':'boxes of 1000','لوح 1.2×2.4':'boards 1.2×2.4','لوح 0.6×1.25':'boards 0.6×1.25','سم':'cm','مم':'mm','وجه':'coats','طبقة':'layers','م²/لتر':'m²/L','كجم/م²':'kg/m²','م²/باب':'m²/door'};
const ITEM_EN = {
  cemSpl:['Splash coat cement','plastered area × 3 kg'], sandSpl:['Splash coat coarse sand','plastered area × 5 mm'], bead:['Plaster corner beads','length entered'], mesh:['Plaster mesh','length entered'],
  block:['Blocks 20×20×40','wall area × blocks per m²'], cemPl:['Plaster cement','area × thickness × 1.12 × kg cement per m³'], sandPl:['Plaster sand','same mortar volume × sand per m³'], cemBk:['Block mortar cement','blocks ÷ blocks per bag'], sandBk:['Block mortar sand','1:5 mix'],
  wire:['Single-core electrical wire','points × metres per point'], ebox:['Electrical boxes','number of points'], ppr:['Water supply pipes','bathrooms × 30 m'], pvc:['Drainage pipes','bathrooms × 15 m'], sani:['Sanitary set (WC, basin, mixer, spray, drain)','number of bathrooms'], acCu:['Split AC copper line set (two insulated pipes)','units × 10 m'], acDr:['AC drain pipe','units × 8 m'],
  wet:['Bathroom cement waterproofing','(floor + perimeter × upstand + shower walls) × 4 kg'], wetT:['Waterproofing corner tape','bathroom perimeter'], roll:['Roof bitumen membrane','(roof + parapet upstand) × laps × layers'], bprim:['Bitumen primer','(roof + parapet upstand) × rate'], xps:['Roof thermal insulation boards (XPS)','insulated area × 1.05'], cemRf:['Roof screed cement','roof tile area × thickness × kg per m³'], sandRf:['Roof screed sand','roof tile area × thickness'], tileR:['Roof tiles','roof tile area'],
  fill:['Sand fill under floors','tile and marble area × fill depth'], cemSc:['Floor screed cement','area × thickness × kg per m³'], sandSc:['Floor screed sand','area × thickness × sand per m³'], tileF:[R => `Floor tiles ${R.tl}×${R.tw} cm`,'floor area'], tileW:[R => `Wall tiles ${R.wl}×${R.ww} cm`,'net wall area after openings'], marble:['Marble flooring','floor area'], adh:['Tile and marble adhesive','area × 1.5 kg per mm of bed. Bed depth follows tile size'], grout:['Tile grout','(A+B)÷(A×B) × thickness × joint × 1.6'], clip:['Tile levelling clips','joint length ÷ 0.3 m'], sil:['Bathroom corner silicone','perimeter + 4 vertical corners, one tube per 10 m'], stair:['Stair marble','steps × width × (tread + riser)'], sill:['Marble thresholds and window sills','doors × 0.2 m² + window length × 0.25 m'], wood:['Parquet or SPC','floor area'], under:['Underlay foam','floor area'], skirt:['Skirting','perimeter less doors'], paper:['Wallpaper','net wall area'],
  gypC:['Standard gypsum ceiling boards','ceilings except bathrooms'], gypG:['Moisture-resistant green boards','bathroom ceilings'], fur:['Ceiling furring channel','ceiling area × 2.5'], main:['Ceiling main channel','ceiling area × 1'], angle:['Ceiling wall angle','room perimeter'], hang:['Ceiling hangers','ceiling area × 1.25'], gypP:['Partition gypsum boards (both faces)','partition area × 2'], stud:['Partition studs','partition area × 2'], trk:['Top and bottom track','2 × area ÷ height'], wool:['Rock wool','partition area'], cove:['Light cove gypsum boards','length × developed width'], led:['LED strip','cove length'], screw:['Drywall screws','board area × 14'], tape:['Joint tape','board area × 1.25'], comp:['Joint compound','board area × 0.5'],
  putty:['Wall and ceiling putty','area × rate × coats'], prim:['Interior primer','area ÷ coverage'], pntW:['Wall paint','area ÷ coverage × coats'], pntC:['Ceiling paint','area ÷ coverage × coats'], primO:['Exterior primer','area ÷ coverage'], pntO:['Exterior paint','area ÷ coverage × coats'], stone:['Facade stone','net area. Fixings come from shop drawings'], doors:['Doors','count']};
const ROOM_EN = {'مجلس':'Majlis','مجلس رجال':'Men\'s majlis','مجلس نساء':'Women\'s majlis','مقلط':'Dining','صالة':'Living room','صالة علوية':'Upper living room','مطبخ':'Kitchen','مطبخ تحضيري':'Prep kitchen','غرفة رئيسية':'Master bedroom','غرفة ملابس':'Dressing room','غرفة نوم':'Bedroom','غرف نوم':'Bedrooms','حمام':'Bathroom','حمامات':'Bathrooms','مغاسل ضيوف':'Guest washroom','غرفة عاملة':'Maid\'s room','ممرات':'Corridors','غسيل':'Laundry','غرفة جديدة':'New room'};
// Items whose rate is an engineering estimate rather than a data sheet or published figure.
const ESTIMATE = new Set(['cemSpl','sandSpl','cemBk','sandBk','wire','ppr','pvc','acCu','acDr','bprim','cemRf','sandRf','stair','sill','clip','sil','cove','comp','main','hang','stud','screw']);
const RATE_UI = [['thIn','Interior plaster thickness'],['thOut','Exterior plaster thickness'],['scrTh','Screed thickness'],['blkBag','Blocks per cement bag'],['adhF','Floor tile adhesive'],['adhW','Wall tile adhesive'],['tj','Tile joint width'],['rollN','Roof membrane layers'],['puttyN','Putty coats'],['pnt','Interior paint coverage'],['pntN','Paint coats'],['wire','Wire per electrical point'],['ppr','Supply pipe per bathroom'],['pvc','Drain pipe per bathroom'],['dw','Door width'],['dh','Door height'],['wTile','Tile waste'],['wCem','Cement and sand waste'],['wGyp','Gypsum waste'],['wPnt','Paint waste']];

let P = null, open = -1, pending = '';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };
const unit = u => en() ? UNIT_EN[u] || u : u;
const itemName = (i, R) => { if (!en()) return i.name; const n = ITEM_EN[i.k][0]; return typeof n === 'function' ? n(R) : n; };
const roomName = r => en() ? ROOM_EN[r.name] || r.name : r.name;
const field = (id, label, val, at, ph = '') => `<label for="${id}">${label}<input id="${id}" ${at} inputmode="decimal" autocomplete="off" placeholder="${ph}" value="${esc(val)}"></label>`;
const pick = (id, label, opts, val, at) => `<label for="${id}">${label}<select id="${id}" ${at}>${opts.map(([v, t]) => `<option value="${v}"${v === val ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
const sizeText = r => (n0(r.fa) ? `${fmt(n0(r.fa))} ${L('م²', 'm²')}` : `<bdi dir="ltr">${fmt(n0(r.l), 2)} × ${fmt(n0(r.w), 2)}</bdi> ${L('م', 'm')}`);
// A size typed in centimetres is the usual slip, and it would inflate every quantity.
const odd = r => n0(r.l) > 30 || n0(r.w) > 30 || n0(r.h) > 9 || n0(r.th) > 9;
const roomNote = r => odd(r) ? L('المقاس كبير جدًا. تأكد أنه بالمتر وليس بالسنتيمتر.', 'This size is very large. Check it is in metres, not centimetres.') : '';

function drawRooms() {
  $('qRooms').innerHTML = P.rooms.map((r, i) => {
    const a = k => `data-r="${i}" data-k="${k}"`, d = k => `q-${i}-${k}`, isOpen = i === open;
    return `<div class="q-room"><div class="q-head"><button type="button" class="q-tog" data-act="open" data-i="${i}" aria-expanded="${isOpen}"><b id="qn-${i}">${esc(roomName(r))}</b><span id="qs-${i}">${sizeText(r)}</span></button>
      <div class="q-count" role="group" aria-label="${L('العدد', 'Count')}"><button type="button" data-act="less" data-i="${i}" aria-label="${n0(r.n) > 1 ? L('أقل', 'Fewer') : L('احذف الغرفة', 'Remove room')}">−</button><output>${n0(r.n) || 1}</output><button type="button" data-act="more" data-i="${i}" aria-label="${L('أكثر', 'More')}">+</button></div></div>
      ${isOpen ? `<div class="q-edit"><div class="q-grid">
        <label for="${d('name')}">${L('اسم الغرفة', 'Room name')}<input id="${d('name')}" ${a('name')} value="${esc(roomName(r))}"></label>
        ${field(d('l'), L('الطول (م)', 'Length (m)'), r.l, a('l'))}${field(d('w'), L('العرض (م)', 'Width (m)'), r.w, a('w'))}${field(d('h'), L('الارتفاع (م)', 'Height (m)'), r.h, a('h'))}
        ${field(d('doors'), L('عدد الأبواب', 'Doors'), r.doors, a('doors'))}${field(d('win'), L('مساحة الشبابيك (م²)', 'Window area (m²)'), r.win, a('win'))}${field(d('elec'), L('نقاط الكهرباء', 'Electrical points'), r.elec, a('elec'))}
        ${pick(d('floor'), L('الأرضية', 'Floor'), [['tile', L('بورسلان', 'Porcelain')], ['marble', L('رخام', 'Marble')], ['wood', L('باركيه أو SPC', 'Parquet or SPC')], ['none', L('بدون', 'None')]], r.floor, a('floor'))}
        ${pick(d('wall'), L('الجدران', 'Walls'), [['paint', L('دهان', 'Paint')], ['tile', L('بلاط', 'Tiles')], ['paper', L('ورق جدران', 'Wallpaper')], ['none', L('بدون', 'None')]], r.wall, a('wall'))}
        ${r.wall === 'tile' ? field(d('th'), L('ارتفاع البلاط (م)', 'Tile height (m)'), r.th ?? '', a('th'), L('للسقف', 'Full height')) : ''}
        ${pick(d('ceil'), L('السقف', 'Ceiling'), [['gyp', L('جبس بورد ودهان', 'Gypsum board and paint')], ['paint', L('دهان مباشر', 'Paint only')], ['none', L('بدون', 'None')]], r.ceil, a('ceil'))}</div>
        <div class="q-checks">${[['plaster', L('لياسة', 'Plaster')], ['screed', L('صبة تسوية (سكريد)', 'Screed')], ['wet', L('حمام: عزل وأدوات صحية', 'Bathroom: waterproofing and sanitary')]].map(([k, t]) => `<label><input type="checkbox" id="${d(k)}" ${a(k)}${r[k] ? ' checked' : ''}>${t}</label>`).join('')}</div>
        <details class="q-odd"${n0(r.fa) || n0(r.fp) ? ' open' : ''}><summary>${L('الغرفة غير مستطيلة؟', 'Not a rectangle?')}</summary><div class="q-grid">${field(d('fa'), L('مساحة الأرضية (م²)', 'Floor area (m²)'), r.fa ?? '', a('fa'))}${field(d('fp'), L('محيط الجدران (م)', 'Wall perimeter (m)'), r.fp ?? '', a('fp'))}</div></details></div>` : ''}
      <p class="q-err" id="qe-${i}" role="status">${roomNote(r)}</p></div>`;
  }).join('') || `<p class="q-note">${L('لا توجد غرف بعد. أضف أول غرفة.', 'No rooms yet. Add the first one.')}</p>`;
}

function drawExt() {
  const x = P.ext, f = (k, a, e) => field('qx-' + k, L(a, e), x[k] ?? '', `data-x="${k}"`), sizes = TILES.map(t => [t, t.replace('x', '×') + L(' سم', ' cm')]);
  const groups = [
    [L('البلاط', 'Tiles'), pick('qx-tileF', L('مقاس بلاط الأرضية', 'Floor tile size'), sizes, x.tileF || '60x60', 'data-x="tileF"') + pick('qx-tileW', L('مقاس بلاط الجدار', 'Wall tile size'), [['', L('مثل الأرضية', 'Same as floor')], ...sizes], x.tileW || '', 'data-x="tileW"') + pick('qx-pat', L('طريقة التركيب', 'Layout'), [['straight', L('مستقيم', 'Straight')], ['diagonal', L('مائل', 'Diagonal')], ['herringbone', L('هيرينجبون', 'Herringbone')]], x.pat || 'straight', 'data-x="pat"') + f('fill', 'دفان تحت البلاط (سم)', 'Sand fill under tiles (cm)')],
    [L('المباني واللياسة الخارجية', 'Blockwork and exterior plaster'), f('block', 'جدران بلوك (م²)', 'Block walls (m²)') + f('plOut', 'لياسة خارجية (م²)', 'Exterior plaster (m²)') + f('paintO', 'دهان خارجي (م²)', 'Exterior paint (m²)') + f('stone', 'حجر واجهات (م²)', 'Facade stone (m²)') + f('bead', 'زوايا لياسة (م)', 'Corner beads (m)') + f('mesh', 'شبك لياسة (م)', 'Plaster mesh (m)')],
    [L('السطح', 'Roof'), f('roof', 'عزل مائي (م²)', 'Waterproofing (m²)') + f('roofP', 'طول الدروة (م)', 'Parapet length (m)') + f('roofIns', 'عزل حراري (م²)', 'Thermal insulation (m²)') + f('roofTile', 'بلاط سطح (م²)', 'Roof tiles (m²)')],
    [L('الدرج والأبواب والشبابيك', 'Stairs, doors and windows'), f('steps', 'عدد درجات السلم', 'Number of steps') + f('stepW', 'عرض الدرجة (م)', 'Step width (m)') + f('doors', 'أبواب للشراء', 'Doors to buy') + f('sill', 'طول جلسات الشبابيك (م)', 'Window sill length (m)')],
    [L('الجبس والتكييف', 'Gypsum and AC'), f('gyp', 'قواطع جبس بورد (م²)', 'Gypsum partitions (m²)') + f('gypH', 'ارتفاع القواطع (م)', 'Partition height (m)') + f('cove', 'بيت نور (م)', 'Light cove (m)') + f('ac', 'وحدات سبليت', 'Split AC units')]];
  $('qExt').innerHTML = groups.map(([t, h], i) => `<details class="q-group"${i ? '' : ' open'}><summary>${t}</summary><div class="q-grid">${h}</div></details>`).join('');
}

function drawRates() {
  const R = rateMap(P);
  $('qRates').innerHTML = RATE_UI.map(([k, e]) => { const r = RATES.find(x => x[0] === k); return field('qr-' + k, `${L(r[1], e)} (${unit(r[3])})`, R[k], `data-rate="${k}"`); }).join('');
}

function drawOut() {
  const {items, rows, R} = materials(P), total = ks => items.filter(i => ks.includes(i.k)).reduce((s, i) => s + i.gross, 0);
  const area = rows.reduce((s, r) => s + r.floor * r.n, 0), cement = Math.ceil(total(['cemPl', 'cemBk', 'cemSc', 'cemSpl', 'cemRf']) / 50), sand = total(['sandPl', 'sandBk', 'sandSc', 'sandSpl', 'sandRf', 'fill']), tiles = total(['tileF', 'tileW']), boards = Math.ceil(total(['gypC', 'gypG', 'gypP', 'cove']) / 2.88), paint = total(['pntW', 'pntC', 'pntO']);
  $('qBig').innerHTML = [[fmt(area, 0), L('م² أرضيات', 'm² floor area')], [fmt(cement, 0), L('كيس أسمنت', 'bags of cement')], [fmt(sand, 0), L('م³ رمل', 'm³ of sand')], [fmt(tiles, 0), L('م² بلاط', 'm² of tiles')], [fmt(boards, 0), L('لوح جبس', 'gypsum boards')], [fmt(paint, 0), L('لتر دهان', 'L of paint')]].filter(b => b[0] !== '0').map(b => `<div><b>${b[0]}</b>${b[1]}</div>`).join('');
  const was = new Set([...document.querySelectorAll('#qList details[open]')].map(d => d.dataset.k)), first = !document.querySelector('#qList details');
  $('qList').innerHTML = items.length ? STAGES.filter(s => items.some(i => i.trade === s)).map((s, n) => `<details class="q-group" data-k="s${STAGES.indexOf(s)}"${first ? (n === 0 ? ' open' : '') : was.has('s' + STAGES.indexOf(s)) ? ' open' : ''}><summary>${L(s, STAGE_EN[s])}</summary>${items.filter(i => i.trade === s).map(i => {
    const same = i.pack === 1 && i.unit === i.packName;
    return `<details class="q-item" data-k="${i.k}"${was.has(i.k) ? ' open' : ''}><summary><span>${esc(itemName(i, R))}${ESTIMATE.has(i.k) ? ` <small>${L('تقديري', 'estimate')}</small>` : ''}</span><b>${fmt(i.buy, 0)} ${unit(i.packName)}</b></summary><p>${same ? '' : `${L('الكمية بالهالك', 'With waste')}: ${fmt(i.gross)} ${unit(i.unit)}. `}${L('الصافي', 'Net')}: ${fmt(i.net)} ${unit(i.unit)}، ${L('الهالك', 'waste')} ${i.waste}%.<br>${L('الحساب', 'How')}: ${esc(L(i.how, ITEM_EN[i.k][1]))}</p></details>`; }).join('')}</details>`).join('')
    : `<p class="q-note">${L('أضف غرفة ومقاساتها لتظهر القائمة.', 'Add a room and its sizes to see the list.')}</p>`;
  if (en()) $('qList').innerHTML = $('qList').innerHTML.replaceAll('،', ',');
  const baths = rows.reduce((s, r, i) => s + (P.rooms[i].wet ? r.n : 0), 0);
  const text = L(`السلام عليكم، حسبت كميات التشطيب من الحاسبة في موقعكم وأبغى معاينة وتدقيق للكميات.\nمساحة الأرضيات: ${fmt(area, 0)} م²\nالحمامات: ${baths}\nأسمنت: ${cement} كيس، بلاط: ${fmt(tiles, 0)} م²، جبس: ${boards} لوح، دهان: ${fmt(paint, 0)} لتر\nالحي: `,
    `Hello, I used the materials calculator on your website and would like a site visit to verify the quantities.\nFloor area: ${fmt(area, 0)} m²\nBathrooms: ${baths}\nCement: ${cement} bags, tiles: ${fmt(tiles, 0)} m², gypsum: ${boards} boards, paint: ${fmt(paint, 0)} L\nDistrict: `);
  $('qWa').href = 'https://wa.me/966580714346?text=' + encodeURIComponent(text);
}

const drawAll = () => { const has = !!P; $('qBody').hidden = !has; if (!has) return; drawRooms(); drawExt(); drawRates(); drawOut(); };
const change = () => { save(); drawOut(); };

function start(key) {
  P = key === 'empty' ? {rooms: [], ext: {}, rates: {}} : plan(key);
  open = -1; pending = ''; $('qSwap').hidden = true; $('qList').innerHTML = '';
  if (key === 'empty') addRoom(); else { save(); drawAll(); }
  track('calculator_start', {plan: key});
  $('qBody').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
}
function addRoom() {
  P.rooms.push({name: 'غرفة جديدة', l: 4, w: 4, h: 3.2, n: 1, doors: 1, win: 2, floor: 'tile', wall: 'paint', ceil: 'gyp', plaster: true, screed: true, wet: false, elec: 8});
  open = P.rooms.length - 1; save(); drawAll();
}

$('qStart').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  // Replacing rooms the visitor has already edited needs a second tap.
  if (P && P.rooms.length && P.edited && pending !== b.dataset.plan) {
    pending = b.dataset.plan; $('qSwap').hidden = false;
    $('qSwap').textContent = L('سيُستبدل ما أدخلته. اضغط على النموذج مرة ثانية للتأكيد.', 'This replaces what you entered. Tap the model again to confirm.');
    return;
  }
  start(b.dataset.plan);
});
$('qRooms').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const i = +b.dataset.i, r = P.rooms[i], n = n0(r.n) || 1;
  if (b.dataset.act === 'open') open = open === i ? -1 : i;
  else { P.edited = true; if (b.dataset.act === 'more') r.n = n + 1; else if (n > 1) r.n = n - 1; else { P.rooms.splice(i, 1); open = -1; } }
  const act = b.dataset.act; drawRooms(); change();
  document.querySelector(`#qRooms [data-act="${act}"][data-i="${Math.min(i, P.rooms.length - 1)}"]`)?.focus({preventScroll: true});
});
$('qAdd').addEventListener('click', () => { P.edited = true; addRoom(); $(`q-${open}-name`).select(); });
$('view-calculator').addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (d.k) {
    const r = P.rooms[+d.r]; r[d.k] = t.type === 'checkbox' ? t.checked : t.value;
    $('qn-' + d.r).textContent = roomName(r); $('qs-' + d.r).innerHTML = sizeText(r); $('qe-' + d.r).textContent = roomNote(r);
    if (d.k === 'wall') { drawRooms(); $(t.id).focus({preventScroll: true}); }
  } else if (d.x) { P.ext[d.x] = t.value; if (d.x === 'tileF' || d.x === 'tileW') drawRates(); }
  else if (d.rate) P.rates[d.rate] = t.value;
  else return;
  P.edited = true; change();
});
$('qReset').addEventListener('click', () => { P.rates = {}; drawRates(); change(); });
let shut = [];
addEventListener('beforeprint', () => { shut = [...document.querySelectorAll('#qList > details:not([open])')]; shut.forEach(d => d.open = true); });
addEventListener('afterprint', () => { shut.forEach(d => d.open = false); });
$('qPrint').addEventListener('click', () => { track('calculator_export', {type: 'print'}); print(); });
$('qCsv').addEventListener('click', () => {
  const {items, R} = materials(P), q = v => `"${String(v).replaceAll('"', '""')}"`;
  const head = en() ? ['Stage', 'Material', 'Net', 'Unit', 'Waste %', 'With waste', 'To buy', 'Pack'] : ['المرحلة', 'المادة', 'الصافي', 'الوحدة', 'الهالك %', 'بالهالك', 'للشراء', 'العبوة'];
  const body = items.map(i => [L(i.trade, STAGE_EN[i.trade]), itemName(i, R), +i.net.toFixed(2), unit(i.unit), i.waste, +i.gross.toFixed(2), i.buy, unit(i.packName)]);
  const note = [L('كميات تقديرية للتخطيط، تحتاج قياسًا ميدانيًا قبل الشراء. أثر المدماك atharbuild.com', 'Planning estimates. Measure on site before buying. ATHAR AL-MUDMAK atharbuild.com')];
  const url = URL.createObjectURL(new Blob(['\ufeff' + [head, ...body, [], note].map(r => r.map(q).join(',')).join('\r\n')], {type: 'text/csv;charset=utf-8'}));
  const a = document.createElement('a'); a.href = url; a.download = 'athar-materials.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  $('qMsg').textContent = L('نزل الملف، افتحه في إكسل.', 'Downloaded. Open it in Excel.'); track('calculator_export', {type: 'csv'});
});

try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.rooms) && s.ext && s.rates) P = s; } catch (e) {}
drawAll();
new MutationObserver(drawAll).observe(page, {attributes: true, attributeFilter: ['dir']});
}
