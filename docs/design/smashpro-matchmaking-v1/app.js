// Design review only: local fixtures, no API, persistence, wallet or database writes.
const $ = (selector, scope = document) => scope.querySelector(selector);
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="icons.svg#${name}"></use></svg>`;
const money = (amount) => `${new Intl.NumberFormat('vi-VN').format(amount)}đ`;
const badge = (text, kind = '') => `<span class="badge ${kind}">${text}</span>`;
const btn = (text, action, kind = '', attrs = '') => `<button type="button" class="btn ${kind}" data-action="${action}" ${attrs}>${text}</button>`;
const link = (text, href, kind = '') => `<a class="btn ${kind}" href="#${href}">${text}</a>`;
const note = (text, kind = '') => `<div class="info-note ${kind}">${icon(kind === 'caution' ? 'CircleAlert' : 'Info')}<span>${text}</span></div>`;
const fact = (name, text) => `<div class="fact">${icon(name)}<span>${text}</span></div>`;
const crumb = (text = 'Chi tiết kèo') => `<nav class="breadcrumb" aria-label="Đường dẫn"><a href="#kham-pha">Tìm kèo</a>${icon('ChevronRight')}<span>${text}</span></nav>`;
const title = (heading, sub, actions = '') => `<div class="page-title"><div><h1>${heading}</h1><p>${sub}</p></div><div class="actions">${actions}</div></div>`;
const initialMembers = () => [
  {id:'lan', name:'Thanh Lan', initials:'LA', tone:'mint', source:'wallet', paid:70000, active:true},
  {id:'minh', name:'Hoàng Minh', initials:'MI', tone:'peach', source:'wallet', paid:0, active:true, attempted:true},
  {id:'huyen', name:'Khánh Huyền', initials:'HU', tone:'blue', source:'direct', paid:70000, active:true},
  {id:'phuc', name:'Gia Phúc', initials:'PH', tone:'mint', source:'wallet', paid:70000, active:true},
];
const fixtures = [
  {id:'fixed', title:'Tan làm, ra sân chơi vài trận!', day:'12', weekday:'Thứ Bảy', time:'19:00 – 21:00', place:'Sân An Bình · P. Bình Thạnh', province:'TP. Hồ Chí Minh', skill:'Trung bình – Trung bình khá', level:'tb', slots:2, price:70000, author:'Bảo Lâm', initials:'BL', fee:'fixed'},
  {id:'shared', title:'Tìm bạn đánh sáng Chủ nhật', day:'13', weekday:'Chủ nhật', time:'07:00 – 09:00', place:'Chưa cập nhật sân · TP. Hồ Chí Minh', province:'TP. Hồ Chí Minh', skill:'Mới chơi – Trung bình', level:'new', slots:3, price:0, author:'Mai Anh', initials:'MA', fee:'shared'},
  {id:'practice', title:'Giao lưu nhẹ nhàng, cùng lên trình', day:'13', weekday:'Chủ nhật', time:'17:00 – 19:00', place:'Sân Vườn Xanh · P. An Khánh', province:'TP. Hồ Chí Minh', skill:'Mới chơi – Trung bình', level:'new', slots:1, price:60000, author:'Quốc Việt', initials:'QV', fee:'fixed'},
  {id:'hanoi', title:'Hẹn một buổi cầu cuối tuần', day:'12', weekday:'Thứ Bảy', time:'18:00 – 20:00', place:'Chưa cập nhật sân · Hà Nội', province:'Hà Nội', skill:'Trung bình – Trung bình khá', level:'tb', slots:2, price:0, author:'Thu Hà', initials:'TH', fee:'shared'},
];
let state;
let confirmCallback = null;
let dialogTrigger = null;
let toastTimer;
const overlay = $('#overlay');
function reset() {
  state = {time:'before', members:initialMembers(), target:5, open:false, cancelled:false, paidOut:0, myTab:'todo', peopleTab:'members', applied:[], viewState:'ready', province:'TP. Hồ Chí Minh', level:'all', day:'all', sort:'soon', detailId:'fixed', costScenario:'fixed', splitFinal:false, splitPaidOut:false, requests:[{id:'linh',name:'Hải Linh',initials:'LI',tone:'blue',source:'wallet',paid:0,active:true,attempted:false}], invited:false};
  $('#demo-time').value = 'before';
  render();
}
const active = () => state.members.filter((m) => m.active);
const walletGross = () => state.members.filter((m) => m.source === 'wallet').reduce((sum,m) => sum + m.paid,0);
const walletRefund = () => state.members.filter((m) => !m.active && m.source === 'wallet').reduce((sum,m) => sum + m.paid,0);
const directGross = () => state.members.filter((m) => m.source === 'direct').reduce((sum,m) => sum + m.paid,0);
const available = () => state.cancelled ? 0 : Math.max(0,walletGross() - walletRefund() - state.paidOut);
const route = () => location.hash.slice(1).split('?')[0] || 'kham-pha';
function toast(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').classList.add('visible');
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'),4500);
}
function showDialog(content, kind = 'form') {
  dialogTrigger = document.activeElement;
  overlay.dataset.kind = kind;
  $('#dialog-body').innerHTML = content;
  overlay.showModal();
  document.body.classList.add('dialog-open');
}
function closeDialog() { overlay.close(); }
overlay.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  confirmCallback = null;
  if (dialogTrigger?.isConnected) dialogTrigger.focus({preventScroll:true});
});
const dialogHeader = (heading, sub = '') => `<div class="dialog-header"><div><h2 id="dialog-title">${heading}</h2>${sub ? `<p class="hint">${sub}</p>` : ''}</div>${btn(icon('X'),'close','icon-btn','aria-label="Đóng hộp thoại"')}</div>`;
function confirm(heading, body, label, callback, danger = false) {
  showDialog(`${dialogHeader(heading)}<div class="confirm-content">${body}</div><div class="form-footer"><span></span><div class="actions">${btn('Quay lại','close')}${btn(label,'confirm',danger ? 'danger' : 'primary')}</div></div>`,'confirm');
  confirmCallback = callback;
}
function courtArt() {
  return `<svg class="court-art" viewBox="0 0 480 300" aria-hidden="true"><g transform="translate(46 222) matrix(.85 -.12 .38 -.4 0 0)" stroke="#c3d7c7" fill="none" stroke-width="1.6"><rect width="410" height="270" rx="2"/><path d="M0 135H410M0 25H410M0 245H410M42 0V270M368 0V270M205 0V25M205 245V270M0 75H410M0 195H410"/><path d="M-10 135H420" stroke="#d4ed8b" stroke-width="5"/><path d="M-10 135V210M420 135V210" stroke="#d4ed8b" stroke-width="4"/></g><circle cx="336" cy="128" r="5" fill="#d4ed8b"/><path d="M342 123Q375 88 419 102" fill="none" stroke="#d4ed8b" stroke-dasharray="3 8" opacity=".6"/></svg>`;
}
function card(item, i = 0, owner = false) {
  const own = owner;
  return `<article class="match-card stagger" style="--i:${i}"><div class="card-top"><div class="card-date"><span class="date-number"><strong>${item.day}</strong><small>TH 12</small></span><span class="date-copy">${item.weekday} · 2026<strong>${item.time}</strong></span></div>${badge(own ? (state.cancelled ? 'Đã hủy' : state.open ? 'Đang tuyển' : 'Đã chốt') : `Còn ${item.slots} suất`, own && !state.open ? 'neutral' : '')}</div><h2><a href="#${own ? 'quan-ly' : `chi-tiet?mau=${item.id}`}">${item.title}</a></h2><div class="card-facts">${fact('MapPin',item.place)}${fact('UsersRound',item.skill)}</div><div class="card-bottom"><div class="price">${item.fee === 'fixed' ? `<strong>${money(item.price)}</strong><small> / người / buổi</small><div class="hint">${item.id === 'fixed' ? 'Có thể thêm tối đa 5.000đ nếu hao cầu' : 'Một mức phí chung'}</div>` : `<strong>Chia thực tế</strong><div class="hint">Tiền sân, cầu được chia sau buổi</div>`}</div>${link(own ? 'Quản lý' : 'Xem kèo',own ? 'quan-ly' : `chi-tiet?mau=${item.id}`,'small')}</div><div class="card-footnote"><span class="person-inline"><span class="avatar">${item.initials}</span>${item.author}</span><span>${item.fee === 'fixed' ? 'Phí chung' : 'Chia chi phí'}</span></div></article>`;
}
function filterFields() {
  return `<div class="filter-field"><label for="filter-province">Khu vực</label><select id="filter-province" name="province"><option ${state.province==='TP. Hồ Chí Minh'?'selected':''}>TP. Hồ Chí Minh</option><option ${state.province==='Hà Nội'?'selected':''}>Hà Nội</option></select></div><div class="filter-field"><label for="filter-level">Trình độ</label><select id="filter-level" name="level"><option value="all">Tất cả trình độ</option value="new" ${state.level==='new'?'selected':''}>Mới chơi – Trung bình</option><option value="tb" ${state.level==='tb'?'selected':''}>Trung bình trở lên</option></select></div><div class="filter-field"><label for="filter-day">Ngày chơi</label><select id="filter-day" name="day"><option value="all">Tất cả ngày</option><option value="12" ${state.day==='12'?'selected':''}>12/12/2026</option><option value="13" ${state.day==='13'?'selected':''}>13/12/2026</option></select></div>`;
}
function discover() {
  let items = fixtures.filter((m) => m.province === state.province && (state.level==='all' || state.level===m.level) && (state.day==='all' || m.day===state.day));
  items.sort((a,b) => state.sort === 'slots' ? b.slots-a.slots : Number(a.day)-Number(b.day) || a.time.localeCompare(b.time));
  const empty = `<div class="empty-state">${icon('Compass')}<h2>Chưa có kèo phù hợp</h2><p>Thử đổi ngày hoặc mở rộng trình độ để tìm thêm buổi chơi.</p>${btn('Đặt lại bộ lọc','reset-filters')}</div>`;
  let content = `<div class="card-grid">${items.map((m,i) => card(m,i)).join('')}</div>`;
  if (!items.length || state.viewState==='empty') content=empty;
  if (state.viewState==='loading') content=`<div class="card-grid" role="status" aria-label="Đang tải kèo">${[0,1].map(() => '<div class="skeleton"><div class="skeleton-line short"></div><div class="skeleton-line"></div><div class="skeleton-line"></div></div>').join('')}</div>`;
  if (state.viewState==='error') content=`<div class="empty-state">${icon('WifiOff')}<h2>Chưa tải được danh sách</h2><p>Thử lại để tiếp tục tìm buổi chơi.</p>${btn('Thử lại','retry','primary')}</div>`;
  return `<section class="hero"><div class="hero-copy"><div class="eyebrow">${icon('Activity')} Cùng chơi. Cùng tiến bộ.</div><h1>Hẹn một buổi cầu.<br><em>Gặp thêm bạn mới.</em></h1><p>Tìm buổi chơi hợp trình, hợp giờ. Chuyện còn lại, cùng nhau tính.</p></div>${courtArt()}<div class="hero-action">${btn(`${icon('Plus')} Đăng kèo`,'create')}</div></section><div class="section-nav"><div class="tabs"><a class="tab active" href="#kham-pha" aria-current="page">Khám phá</a><a class="tab" href="#keo-cua-toi">Kèo của tôi</a></div><span class="hint">Giờ Việt Nam</span></div><form id="filters" class="filter-bar" role="search" aria-label="Lọc kèo">${filterFields()}<button class="btn primary" type="submit">${icon('SlidersHorizontal')} Lọc kèo</button></form><div class="mobile-filter"><div><strong>${esc(state.province)}</strong><span>${state.day==='all'?'Mọi ngày':`${state.day}/12`} · ${state.level==='all'?'Tất cả trình độ':state.level==='new'?'Mới chơi – Trung bình':'Trung bình trở lên'}</span></div>${btn(`${icon('SlidersHorizontal')} Lọc`,'filters','small')}</div><div class="result-bar"><h2 class="result-heading">${state.viewState==='ready'?`<strong>${items.length}</strong> buổi chơi phù hợp`:'Danh sách buổi chơi'}</h2><label><span class="screen-reader">Sắp xếp</span><select id="sort" class="sort-select"><option value="soon">Sắp diễn ra</option><option value="slots" ${state.sort==='slots'?'selected':''}>Nhiều suất trống</option></select></label></div>${content}<label class="screen-state">Xem trạng thái mẫu <select id="view-state">${[['ready','Có dữ liệu'],['loading','Đang tải'],['empty','Trống'],['error','Lỗi']].map(([v,l])=>`<option value="${v}" ${state.viewState===v?'selected':''}>${l}</option>`).join('')}</select></label>`;
}
function field(label, name, type = 'text', value = '', attrs = '') {
  return `<div class="field"><label for="${name}">${label}</label><input id="${name}" name="${name}" class="control" type="${type}" value="${esc(value)}" ${attrs}></div>`;
}
function dateField() {
  return `<div class="field date-field"><label for="date">Ngày chơi</label><div class="date-control"><input id="date" name="date" class="control" type="text" value="13/12/2026" required inputmode="numeric" pattern="[0-9]{2}/[0-9]{2}/[0-9]{4}" maxlength="10" placeholder="ngày/tháng/năm">${btn(icon('CalendarDays'),'date-open','icon-btn','aria-label="Chọn ngày chơi" aria-expanded="false" aria-controls="date-calendar"')}</div><div id="date-calendar" class="date-calendar" role="group" aria-label="Lịch chọn ngày chơi" hidden></div></div>`;
}
function validDate(value) {
  if(!/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return null;
  const [day,month,year]=value.split('/').map(Number);
  const date=new Date(year,month-1,day);
  return date.getFullYear()===year && date.getMonth()===month-1 && date.getDate()===day ? date : null;
}
function drawCalendar(year,month) {
  const calendar=$('#date-calendar');
  const first=new Date(year,month,1);
  const offset=(first.getDay()+6)%7;
  const days=new Date(year,month+1,0).getDate();
  const selected=validDate($('#date').value);
  calendar.dataset.year=year; calendar.dataset.month=month;
  calendar.innerHTML=`<div class="calendar-header">${btn('‹','date-month','small','data-step="-1" aria-label="Tháng trước"')}<strong aria-live="polite">Tháng ${month+1}, ${year}</strong>${btn('›','date-month','small','data-step="1" aria-label="Tháng sau"')}</div><div class="calendar-days">${['T2','T3','T4','T5','T6','CN'].map((d)=>`<span aria-hidden="true">${d}</span>`).join('')}${'<span></span>'.repeat(offset)}${Array.from({length:days},(_,i)=>{const day=i+1;const value=`${String(day).padStart(2,'0')}/${String(month+1).padStart(2,'0')}/${year}`;return `<button type="button" data-action="date-select" data-value="${value}" aria-label="Ngày ${day} tháng ${month+1} năm ${year}" aria-pressed="${selected?.getTime()===new Date(year,month,day).getTime()}">${day}</button>`;}).join('')}</div>`;
}
function hideCalendar(returnFocus=false) {
  const calendar=$('#date-calendar'); if(!calendar)return;
  calendar.hidden=true;
  $('[data-action="date-open"]').setAttribute('aria-expanded','false');
  if(returnFocus) $('[data-action="date-open"]').focus();
}
function choices(name, items, value) {
  return `<div class="choice-group">${items.map(([v,l]) => `<label class="choice"><input type="radio" name="${name}" value="${v}" ${v===value?'checked':''}>${l}</label>`).join('')}</div>`;
}
function composer() {
  showDialog(`${dialogHeader('Hẹn một buổi chơi','Điền thông tin chính trước, lời nhắn và ảnh để sau.')}<form id="composer"><div class="dialog-content composer-grid"><div>
  <section class="form-section"><h3><span>1</span> Lịch chơi và khu vực</h3><div class="field-grid three">${dateField()}${field('Bắt đầu','start','text','19:00','required inputmode="numeric" pattern="([01][0-9]|2[0-3]):[0-5][0-9]" placeholder="giờ:phút" maxlength="5"')}${field('Kết thúc','end','text','21:00','required inputmode="numeric" pattern="([01][0-9]|2[0-3]):[0-5][0-9]" placeholder="giờ:phút" maxlength="5"')}</div><p class="hint">Ngày/tháng/năm · Giờ Việt Nam, định dạng 24 giờ</p><fieldset><legend>Thông tin sân</legend>${choices('venue-source',[['booking','Lịch đặt sân của tôi'],['external','Tự nhập sân'],['later','Chưa cập nhật sân']],'later')}</fieldset><div id="venue-fields"></div><div class="field-grid"><div class="field"><label for="province">Tỉnh / thành muốn chơi</label><select id="province" name="province" class="control" required><option>TP. Hồ Chí Minh</option><option>Hà Nội</option></select></div>${field('Phường / xã (tùy chọn)','ward','text','','placeholder="Chọn khu vực gần bạn"')}</div><p class="hint">Bạn có thể đặt sân ngoài và tự hẹn nhau; cập nhật sân trên trang là tùy chọn.</p></section>
  <section class="form-section"><h3><span>2</span> Tìm thêm bạn chơi</h3><div class="field-grid">${field('Số người cần tuyển thêm','slots','number','3','min="1" step="1" required')}<div class="field"><label for="skill">Trình độ mong muốn</label><select id="skill" name="skill" class="control"><option>Mới chơi – Trung bình</option><option>Trung bình – Trung bình khá</option></select></div></div><p class="hint">Không tính chủ kèo vào số suất đang tuyển. Bạn chủ động chốt khi thấy phù hợp.</p></section>
  <section class="form-section"><h3><span>3</span> Phí và cách thu</h3><fieldset><legend>Cách tính phí</legend>${choices('fee',[['fixed','Một mức phí chung'],['shared','Chia chi phí thực tế']],'fixed')}</fieldset><div id="fee-fields"></div><fieldset><legend>Hình thức thu</legend>${choices('collection',[['wallet','Thu qua ví'],['direct','Chủ kèo tự thu']],'wallet')}</fieldset><p id="collection-hint" class="hint"></p></section>
  <section class="form-section"><h3><span>4</span> Thêm một lời hẹn <small>Không bắt buộc</small></h3>${field('Tiêu đề','headline','text','','maxlength="120" placeholder="Ví dụ: Tan làm, ra sân chơi vài trận!"')}<div class="field"><label for="description">Lời nhắn</label><textarea id="description" name="description" class="control" maxlength="2000" placeholder="Dùng cầu gì, điểm hẹn, lưu ý cho buổi chơi..."></textarea></div><div class="field"><label for="photos">Ảnh buổi chơi (tùy chọn)</label>${btn("Chọn ảnh","photos","small")}<input id="photos" hidden type="file" accept="image/jpeg,image/png,image/webp" multiple><p id="photo-hint" class="hint">Chưa chọn ảnh. Mẫu chỉ hiển thị tên ảnh, không tải lên máy chủ.</p></div></section><p id="form-error" class="form-error" role="alert"></p></div><aside class="preview" aria-label="Xem trước bài tìm kèo"><div class="section-label">Xem trước lời hẹn</div><div id="create-preview"></div><p class="preview-note">Bạn có thể mời bạn chơi trước khi công khai. Yêu cầu và lời mời đang chờ không giữ suất.</p></aside></div><div class="form-footer"><span class="hint">Bản mẫu · chỉ xem trước thông tin</span><div class="actions"><button class="btn" type="submit" name="publish" value="private">Tạo chưa công khai</button><button class="btn primary" type="submit" name="publish" value="public">Đăng tìm người ${icon('ArrowRight')}</button></div></div></form>`);
  updateVenue(); updateFee(); updatePreview();
}
function updateVenue() {
  const form = $('#composer'); if(!form) return;
  const source = new FormData(form).get('venue-source');
  $('#venue-fields').innerHTML = source==='booking' ? `<div class="field"><label for="booking">Chọn lịch đặt sân</label><select id="booking" name="booking" class="control"><option value="sample">13/12 · 19:00–21:00 · Sân An Bình (minh họa)</option></select></div>${note('Lịch, khu vực và địa chỉ được điền theo lịch đặt sân đã chọn. Tiền đặt sân và phí tham gia được theo dõi riêng.')}` : source==='external' ? `<div class="field-grid">${field('Tên sân','venue-name')}${field('Địa chỉ sân','venue-address')}</div>` : '';
  for(const name of ['date','start','end','province']) form.elements[name].disabled = source==='booking';
  $('[data-action="date-open"]').disabled=source==='booking';
  hideCalendar();
  if(source==='booking') { form.elements.date.value='13/12/2026';form.elements.start.value='19:00';form.elements.end.value='21:00';form.elements.province.value='TP. Hồ Chí Minh'; }
}
function updateFee() {
  const form = $('#composer'); if(!form) return;
  const mode = new FormData(form).get('fee');
  $('#fee-fields').innerHTML = mode==='fixed' ? `<div class="field-grid">${field('Phí chung / người / buổi (đ)','price','number','70000','min="0" step="1000" required')}</div><details class="advanced"><summary>Có thể phát sinh phụ thu?</summary><div class="field-grid">${field('Phụ thu tối đa / người (đ)','surcharge','number','5000','min="0" step="1000"')}${field('Điều kiện phát sinh','surcharge-note','text','Nếu hao cầu')}</div><p class="hint">Nêu rõ để người chơi biết trước; không thu trước phần phụ thu có điều kiện.</p></details>` : `${note('Chi phí sân, cầu được chia theo thực tế. Chưa biết giá không có nghĩa là miễn phí.')}<label class="check-label"><input type="checkbox" id="precollect" name="precollect"> Tôi muốn tính khoản thu trước</label><div id="precollect-fields" hidden><div class="field-grid three">${field('Sân dự kiến (đ)','estimate-court','number','240000','min="0" step="1000"')}${field('Cầu dự kiến (đ)','estimate-shuttle','number','80000','min="0" step="1000"')}${field('Số người để chia','estimate-count','number','4','min="1" step="1"')}</div><p id="estimate-result" class="hint"></p><p class="hint">Số chia do bạn nhập, có thể gồm bạn và người ngoài hệ thống; không tự lấy theo số suất tuyển.</p></div>`;
}
function updatePreview() {
  const form = $('#composer'); if(!form) return;
  const f = new FormData(form); const isFixed=f.get('fee')==='fixed';
  const source=f.get('venue-source'); const province=form.elements.province.value;
  const when=form.elements.date.value;
  $('#create-preview').innerHTML = `${badge(`Tuyển thêm ${esc(f.get('slots') || '…')} người`)}<h3>${esc(f.get('headline') || 'Buổi chơi cùng bạn mới')}</h3>${fact('CalendarDays',`${esc(when)} · ${esc(form.elements.start.value)}–${esc(form.elements.end.value)}`)}${fact('MapPin',source==='booking'?'Sân An Bình · TP. Hồ Chí Minh':source==='external' && f.get('venue-name')?`${esc(f.get('venue-name'))} · ${esc(province)}`:`Chưa cập nhật sân · ${esc(province)}`)}${fact('UsersRound',esc(f.get('skill')))}<div class="price"><strong>${isFixed?money(Number(f.get('price') || 0)):'Chia thực tế'}</strong>${isFixed?'<small> / người / buổi</small>':''}<div class="hint">${f.get('collection')==='wallet'?'Thu qua ví khi chốt':'Chủ kèo tự thu trực tiếp'}</div></div>`;
  $('#collection-hint').textContent = f.get('collection')==='wallet' ? 'Khi chốt, hệ thống thu từng người. Nếu thu lỗi, cả hai bên được báo để trao đổi; có thể chuyển sang thu trực tiếp từng người.' : 'Bạn tự thu tiền và xác nhận đã nhận. Xác nhận này không phải giao dịch qua ví.';
  if($('#precollect-fields')) {
    $('#precollect-fields').hidden=!f.get('precollect');
    const divisor=Number(f.get('estimate-count'));
    $('#estimate-result').textContent=divisor>0 ? `Ước tính: ${money(Math.ceil((Number(f.get('estimate-court'))+Number(f.get('estimate-shuttle')))/divisor))} / người` : 'Nhập số người để xem ước tính.';
  }
}
function detail() {
  const q=new URLSearchParams(location.hash.split('?')[1]);
  const item=fixtures.find((m)=>m.id===q.get('mau')) || fixtures[0]; state.detailId=item.id;
  const applied=state.applied.includes(item.id);
  return `${crumb()}${title(item.title,`${item.weekday}, ${item.day}/12/2026 · ${item.time}`,badge(`Còn ${item.slots} suất`))}<div class="content-grid detail-layout"><div class="stack"><section class="panel"><div class="panel-header"><h2>Thông tin buổi chơi</h2>${badge('Đang tuyển')}</div><div class="summary-facts">${summary('MapPin','Địa điểm',item.place)}${summary('UsersRound','Trình độ',item.skill)}${summary('CalendarDays','Lịch chơi',`${item.day}/12/2026 · ${item.time}`)}${summary('UserPlus','Đang tuyển thêm',`${item.slots} người`)}</div>${item.place.startsWith('Chưa')?note('Chủ kèo chưa cập nhật sân trên trang. Bạn có thể nhắn trao đổi khu vực và điểm hẹn.'):''}<hr class="divider"><h3>Lời nhắn từ chủ kèo</h3><p class="body-copy">${item.fee==='fixed'?'Tìm thêm vài bạn giao lưu vui vẻ cuối tuần. Có cầu sẵn, cùng xoay vòng để ai cũng được chơi.':'Rủ thêm bạn chơi cùng rồi thống nhất sân phù hợp. Tiền sân và cầu chia đều theo thực tế, không bắt buộc đặt sân qua hệ thống.'}</p></section><section class="panel"><div class="person-main"><span class="avatar">${item.initials}</span><div><strong>${item.author}</strong><small>Chủ kèo · ${item.skill}</small></div></div><div class="actions top-space">${btn(`${icon('MessageCircle')} Nhắn chủ kèo`,'message','small')}</div></section></div><aside class="stack"><section class="panel"><div class="section-label">Phí tham gia</div><div class="price top-space"><strong>${item.fee==='fixed'?money(item.price):'Chia thực tế'}</strong>${item.fee==='fixed'?'<small> / người / buổi</small>':''}</div><p class="body-copy">${item.id==='fixed'?'Nếu hao cầu: phụ thu tối đa 5.000đ/người. Khoản này chưa thu trước.':item.fee==='shared'?'Chưa có mức thu trước. Chủ kèo cập nhật chi phí khi đi đánh.':'Một mức phí chung cho mọi người.'}</p><hr class="divider">${fact(item.fee==='fixed'?'Wallet':'Banknote',item.fee==='fixed'?'Thu qua ví khi chủ chốt danh sách':'Chủ kèo tự thu')}<div class="full-action top-space">${applied?`${badge('Đang chờ chủ duyệt','caution')}<p class="body-copy">Yêu cầu chưa giữ suất và chưa thu tiền.</p>${btn('Hủy yêu cầu','withdraw')}`:btn(`Xin tham gia ${icon('ArrowRight')}`,'apply','primary')}</div></section>${note('Được nhận, chốt danh sách và thanh toán là các bước riêng. Kiểm tra trạng thái trong Kèo của tôi.')}</aside></div>`;
}
function summary(name, label, value) {return `<div class="summary-fact">${icon(name)}<div><span class="summary-label">${label}</span><strong>${value}</strong></div></div>`;}
function ownCard() {return {...fixtures[0],title:'Cầu tối thứ Bảy cùng nhóm mình',place:'Chưa cập nhật sân · TP. Hồ Chí Minh',author:'Bạn là chủ kèo',initials:'AN'};}
function paymentBadge(m) {return m.paid ? badge(m.source==='wallet'?'Đã trả qua ví':'Chủ xác nhận đã thu',m.source==='wallet'?'':'info') : badge(m.attempted?'Thu ví chưa thành công':'Chưa thu phí','caution');}
function rosterRow(m) {
  return `<div class="person-row"><div class="person-main"><span class="avatar ${m.tone}">${m.initials}</span><div><strong>${m.name}</strong><small>${m.paid?`${money(m.paid)} · ${m.source==='wallet'?'Qua ví':'Thu trực tiếp'}`:'Chưa trả · vẫn đang giữ suất'}</small>${paymentBadge(m)}</div></div><div class="person-actions">${!m.paid?btn('Xác nhận đã thu','receipt','small',`data-id="${m.id}"`):''}${state.time==='before'?btn(icon('UserMinus'),'remove','icon-btn small',`data-id="${m.id}" aria-label="Loại ${m.name}"`):''}</div></div>`;
}
function manage() {
  const count=active().length; const unpaid=active().filter((m)=>!m.paid).length;
  let people = active().map(rosterRow).join('');
  if(state.peopleTab==='requests') people=state.requests.length?state.requests.map((m)=>`<div class="person-row"><div class="person-main"><span class="avatar blue">LI</span><div><strong>${m.name}</strong><small>Trung bình · Yêu cầu chưa giữ suất</small></div></div>${btn('Nhận người','accept','small primary',`data-id="${m.id}" ${count>=state.target || !state.open?'disabled':''}`)}</div>`).join(''):'<p class="hint">Không có yêu cầu đang chờ.</p>';
  if(state.peopleTab==='invites') people=`<p class="hint">Lời mời đang chờ không giữ suất.</p><div class="top-space">${state.invited?badge('Đã gửi lời mời mẫu cho Mai Anh','info'):btn(`${icon('UserPlus')} Mời bạn chơi`,'invite','small')}</div>`;
  return `${crumb('Quản lý kèo')}${title('Cầu tối thứ Bảy cùng nhóm mình','Bạn là chủ kèo · 12/12/2026 · 19:00–21:00',link('Xem chi phí','chi-phi','primary'))}<div class="content-grid manage-layout"><div class="stack"><section class="panel"><div class="panel-header"><h2>Tổng quan buổi chơi</h2>${badge(state.cancelled?'Đã hủy':state.open?'Đang tuyển bù':'Đã chốt',state.cancelled?'danger':state.open?'':'neutral')}</div><div class="summary-facts">${summary('UsersRound','Đã nhận / số tuyển',`${count} / ${state.target} người`)}${summary('MapPin','Địa điểm','Chưa cập nhật sân · TP. Hồ Chí Minh')}</div><p class="hint">Không tính chủ kèo vào số tuyển. Việc cập nhật sân trên trang là tùy chọn.</p><div class="actions top-space">${!state.cancelled && state.time==='before'?`${btn(state.open?'Chốt danh sách':'Mở tuyển bù','toggle-recruit',state.open?'primary':'')}${btn('Sửa số tuyển','capacity')}`:''}${btn('Xem bài','own-preview')}</div></section><section class="panel"><div class="tabs" aria-label="Danh sách người chơi">${[['members',`Đã nhận (${count})`],['requests',`Yêu cầu (${state.requests.length})`],['invites','Lời mời']].map(([v,l])=>`<button class="tab ${state.peopleTab===v?'active':''}" data-action="people-tab" data-value="${v}" aria-pressed="${state.peopleTab===v}">${l}</button>`).join('')}</div>${state.cancelled?note('Kèo đã hủy. Lịch sử thu và các khoản phải hoàn được giữ trong Chi phí.','caution'):people}</section></div><aside class="stack"><section class="panel soft"><div class="panel-header"><h2>Cần chú ý</h2>${badge(`${unpaid} người`,'caution')}</div>${unpaid?note('Còn người chưa trả phí. Suất vẫn được giữ; bạn quyết định thu trực tiếp hay loại để tuyển thêm.','caution'):note('Không còn khoản phí chưa trả trong danh sách.')}<div class="actions top-space">${btn('Nhắn trao đổi','message','small')}</div></section><section class="panel"><h2 class="panel-heading">Phí đã chốt</h2><div class="price top-space"><strong>70.000đ</strong><small> / người / buổi</small></div><p class="body-copy">Thu qua ví. Giá và hình thức thu của bài đã khóa sau lần nhận đầu. Có thể xác nhận thu trực tiếp cho từng người.</p></section>${!state.cancelled && state.time==='before'?`<section class="panel">${btn('Hủy toàn bộ kèo','cancel-session','danger small')}<p class="body-copy">Phí tham gia đã thu được hoàn đủ theo nguồn. Tiền đặt sân xử lý riêng.</p></section>`:''}</aside></div>`;
}
function mine() {
  const unpaid=active().filter((m)=>!m.paid).length;
  const tasks = (unpaid && !state.cancelled ?1:0) + (walletRefund()>0?1:0) + state.applied.length;
  const tabs=[['todo','Cần xử lý',tasks],['recruiting','Đang tuyển',state.open&&!state.cancelled?1:0],['upcoming','Sắp chơi',!state.cancelled?1:0],['history','Lịch sử',state.cancelled?1:0]];
  let content='';
  if(state.myTab==='todo') content=`<div class="stack">${state.applied.map((id)=>{const item=fixtures.find((m)=>m.id===id);return `<div class="task">${icon('Clock3')}<div><strong>Đang chờ chủ duyệt</strong><p>${item.title} · chưa giữ suất, chưa thu phí.</p></div>${link('Xem kèo',`chi-tiet?mau=${id}`,'small')}</div>`;}).join('')}${active().some((m)=>!m.paid)&&!state.cancelled?`<div class="task">${icon('Wallet')}<div><strong>${unpaid} người chưa thanh toán</strong><p>Cầu tối thứ Bảy · trao đổi hoặc xác nhận thu trực tiếp.</p></div>${link('Xử lý','quan-ly','small')}</div>`:''}${walletRefund()>0?`<div class="task">${icon('Undo2')}<div><strong>Có khoản đang chờ hoàn</strong><p>Suất đã được trả lại; tiền hoàn được theo dõi riêng.</p></div>${link('Xem khoản','chi-phi','small')}</div>`:''}${!tasks?'<div class="empty-state"><h2>Đã xử lý xong các việc hiện tại</h2><p>Khi có yêu cầu hoặc khoản cần xử lý, bạn sẽ thấy ở đây.</p></div>':''}</div>`;
  else if(state.myTab==='upcoming'&&!state.cancelled || state.myTab==='recruiting'&&state.open&&!state.cancelled) content=`<div class="card-grid">${card(ownCard(),0,true)}</div>`;
  else if(state.myTab==='history'&&state.cancelled) content=`<div class="card-grid">${card(ownCard(),0,true)}</div>`;
  else content=`<div class="empty-state">${icon('CalendarDays')}<h2>Chưa có kèo trong mục này</h2><p>Các buổi chơi được sắp theo tiến trình của bạn. Việc cần xử lý có thể xuất hiện ở cả mục Cần xử lý.</p>${link('Khám phá kèo','kham-pha','primary')}</div>`;
  return `${title('Kèo của tôi','Mỗi buổi chơi, một nơi để theo dõi.',btn(`${icon('Plus')} Đăng kèo`,'create','primary'))}<div class="tabs">${tabs.map(([v,l,n])=>`<button class="tab ${state.myTab===v?'active':''}" data-action="my-tab" data-value="${v}" aria-pressed="${state.myTab===v}">${l}<span class="count">${n}</span></button>`).join('')}</div>${content}`;
}
function line(label, value, total=false) { return `<div class="money-line ${total?'total':''}"><span>${label}</span><strong>${value}</strong></div>`; }
function costs() {
  const split=state.costScenario==='split';
  const eligible=split ? (state.splitFinal && !state.splitPaidOut?150000:0) : available();
  const canReceive=state.time==='after' && !state.cancelled && eligible>0;
  const refunds=state.members.filter((m)=>!m.active&&m.paid);
  const fixedContent=`<section class="panel"><div class="panel-header"><h2>Phí chung của buổi</h2>${badge('70.000đ / người')}</div><div class="stats-grid"><div class="stat"><span>Thu qua ví</span><strong>${money(walletGross())}</strong></div><div class="stat"><span>Chủ đã thu ngoài</span><strong>${money(directGross())}</strong></div><div class="stat"><span>Chưa thanh toán</span><strong>${money(state.cancelled?0:active().filter((m)=>!m.paid).length*70000)}</strong></div></div>${state.members.map((m)=>`<div class="ledger-row"><div><strong>${m.name}</strong><small>${m.active?m.paid?m.source==='wallet'?'Đã trả qua ví':'Chủ xác nhận thu trực tiếp':m.attempted?'Thu ví chưa thành công; vẫn giữ suất':'Chưa thu phí; vẫn giữ suất':m.paid?'Đã loại · khoản hoàn được giữ lại':'Đã loại · không phát sinh khoản hoàn'}</small></div><span class="money-amount">${money(m.paid)}</span></div>`).join('')}</section>${refunds.length?`<section class="panel"><div class="panel-header"><h2>Các khoản phải hoàn</h2>${badge('Đang xử lý','caution')}</div>${refunds.map((m)=>`<div class="ledger-row"><div><strong>${m.name}</strong><small>${m.source==='wallet'?'Hoàn qua ví · chưa hoàn thành':'Chủ hoàn trực tiếp · chờ ghi nhận'}</small></div><strong>${money(m.paid)}</strong></div>`).join('')}${note('Người đã rời không chiếm suất. Phần tiền phải hoàn không nằm trong số chủ được nhận.','caution')}</section>`:''}`;
  const splitContent=`<section class="panel"><div class="panel-header"><h2>Chia chi phí thực tế</h2>${badge(state.splitFinal?'Đã đối chiếu thực chi':'Chưa quyết toán',state.splitFinal?'':'caution')}</div>${note('Ví dụ độc lập: chia cho 4 người, gồm chủ và 3 bạn chơi. Đã thu trước mỗi bạn 80.000đ; chủ tự chịu phần của mình.')}<form id="split-form" class="top-space"><div class="cost-inputs">${field('Sân thực tế (đ)','actual-court','number','240000','readonly')}${field('Cầu thực tế (đ)','actual-shuttle','number','60000','readonly')}${field('Số người để chia','actual-count','number','4','readonly')}</div><div class="money-list top-space">${line('Tổng ước tính đã dùng thu trước','320.000đ')}${line('Tổng thực tế','300.000đ')}${line('Mỗi người chịu','75.000đ',true)}</div><p class="body-copy">Ví dụ cố định để xem thử cách trình bày. Dữ liệu và cách làm tròn sẽ theo thiết kế kỹ thuật ở giai đoạn 3.</p><button class="btn primary" type="submit" ${state.splitFinal?'disabled':''}>${state.splitFinal?'Đã đối chiếu khoản thu':'Đối chiếu khoản đã thu'}</button></form></section><section class="panel"><h2 class="panel-heading">Chênh lệch theo người</h2>${[['Lan','80.000đ qua ví'],['Phúc','80.000đ qua ví'],['Huyền','80.000đ trực tiếp']].map(([n,s])=>`<div class="ledger-row"><div><strong>${n}</strong><small>Đã thu ${s}</small></div><span>${state.splitFinal?'Cần hoàn 5.000đ':'Chờ đối chiếu'}</span></div>`).join('')}<div class="ledger-row"><div><strong>Bạn · chủ kèo</strong><small>Tự chịu phần của mình; không tạo giao dịch thu cho bản thân.</small></div><span>75.000đ</span></div>${note('Khoản thiếu phải được người chơi chủ động trả thêm; không tự trừ ví. Khoản thừa hoàn theo đúng nguồn.')}</section>`;
  const ownerAmountLabel = split&&!state.splitFinal ? 'Chờ quyết toán' : state.time==='before'&&!state.cancelled ? 'Phần dự kiến thuộc chủ' : 'Còn có thể nhận';
  return `${crumb('Chi phí')}${title('Chi phí và thu tiền',split?'Ví dụ chia chi phí · buổi khác để xem thử':'Cầu tối thứ Bảy · Thu và hoàn được theo dõi riêng.',link('Về quản lý','quan-ly'))}<div class="review-scenario"><label for="cost-scenario">Dữ liệu mẫu để xem thử</label><select id="cost-scenario"><option value="fixed" ${!split?'selected':''}>Buổi thu phí chung</option><option value="split" ${split?'selected':''}>Ví dụ buổi chia chi phí</option></select><span class="hint">Đổi ví dụ, không đổi phí của kèo đã chốt.</span></div><div class="content-grid cost-layout"><div class="stack">${split?splitContent:fixedContent}</div><aside class="stack"><section class="panel forest"><div class="section-label">Tiền ví đang theo dõi</div><div class="big-number top-space">${money(split?state.splitPaidOut?10000:160000:Math.max(0,walletGross()-state.paidOut))}</div><p class="hint top-space">${split?'Đối chiếu thực chi để xác định phần cần hoàn. Thu trực tiếp không cộng vào ví.':'Gồm tiền đang giữ để hoàn nếu có. Khoản thu trực tiếp do chủ tự quản lý.'}</p></section><section class="panel"><h2 class="panel-heading">Khoản chủ được nhận</h2><div class="money-list top-space">${line('Qua ví đã thu',money(split?160000:walletGross()))}${line('Giữ lại để hoàn',money(split?state.splitFinal?10000:0:walletRefund()))}${line('Đã chuyển cho chủ',money(split?state.splitPaidOut?150000:0:state.paidOut))}${line(ownerAmountLabel,money(eligible),true)}</div><p class="body-copy">${state.cancelled?'Kèo đã hủy; không có khoản được nhận.':state.time==='before'?'Chưa hết giờ chơi. Sau giờ kết thúc, bạn chủ động bấm nhận khoản đủ điều kiện.':split&&!state.splitFinal?'Cần đối chiếu thực chi trước khi nhận.':'Đã qua giờ kết thúc. Không tự chuyển tiền; phần cần hoàn vẫn được giữ lại.'}</p><div class="full-action">${btn(eligible===0&&(split?state.splitPaidOut:state.paidOut>0)?'Đã nhận khoản đủ điều kiện':'Nhận tiền vào ví','payout','primary',`id="receive-money" ${canReceive?'':'disabled'}`)}</div><p class="body-copy">Khoản thu trực tiếp do bạn tự quản lý. Phần phải hoàn vẫn được giữ lại khi bạn nhận tiền.</p></section></aside></div>`;
}
function render() {
  const screens={'kham-pha':discover,'keo-cua-toi':mine,'chi-tiet':detail,'quan-ly':manage,'chi-phi':costs};
  const current=route();
  $('#main').innerHTML=(screens[current] || discover)();
  for(const a of document.querySelectorAll('.main-nav a,.mobile-nav a')) {
    const isMine=['keo-cua-toi','quan-ly','chi-phi'].includes(current);
    const selected=a.hash===(isMine?'#keo-cua-toi':'#kham-pha');
    a.classList.toggle('active',selected);
    if(selected) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  }
  document.title=`${$('#main h1')?.textContent || 'Tìm kèo'} — SmashPro · Bản mẫu`;
}
document.addEventListener('click',(event)=>{
  const control=event.target.closest('[data-action]'); if(!control || control.disabled) return;
  const action=control.dataset.action;
  if(action==='date-open') {
    const calendar=$('#date-calendar');
    if(!calendar.hidden) hideCalendar(true);
    else {const date=validDate($('#date').value)||new Date(2026,11,13);drawCalendar(date.getFullYear(),date.getMonth());calendar.hidden=false;control.setAttribute('aria-expanded','true');$('[aria-pressed="true"]',calendar)?.focus();}
  }
  if(action==='date-month') {const c=$('#date-calendar');const date=new Date(Number(c.dataset.year),Number(c.dataset.month)+Number(control.dataset.step),1);drawCalendar(date.getFullYear(),date.getMonth());$(`[data-step="${control.dataset.step}"]`,c).focus();}
  if(action==='date-select') {$('#date').value=control.dataset.value;$('#date').setCustomValidity('');hideCalendar(true);updatePreview();}
  const member=state.members.find((m)=>m.id===control.dataset.id);
  if(action==='close') closeDialog();
  if(action==='confirm') {const cb=confirmCallback; closeDialog(); cb?.();}
  if(action==='create') composer();
  if(action==='photos') $('#photos').click();
  if(action==='filters') {
    // Keep one accessible filter form/ID set while the mobile dialog is open.
    const fields=$('#filters'); const saved=fields.innerHTML; fields.innerHTML='';
    showDialog(`${dialogHeader('Tìm buổi chơi phù hợp')}<form id="mobile-filters"><div class="dialog-content mobile-filter-fields">${filterFields()}</div><div class="form-footer"><span></span><button class="btn primary" type="submit">Xem kết quả</button></div></form>`,'filter');
    overlay.addEventListener('close',()=>{if(fields.isConnected) fields.innerHTML=saved;},{once:true});
  }
  if(action==='reset-filters') {state.province='TP. Hồ Chí Minh';state.level='all';state.day='all';state.viewState='ready';render();}
  if(action==='retry') {state.viewState='ready';render();}
  if(action==='message') toast('Bản mẫu: vị trí mở cuộc trò chuyện với người liên quan. Chưa gửi tin nhắn.');
  if(action==='apply') {state.applied.push(state.detailId);render();toast('Bản mẫu: đã chuyển sang chờ duyệt, chưa giữ suất hoặc thu tiền.');}
  if(action==='withdraw') {state.applied=state.applied.filter((id)=>id!==state.detailId);render();}
  if(action==='my-tab') {state.myTab=control.dataset.value;render();}
  if(action==='people-tab') {state.peopleTab=control.dataset.value;render();}
  if(action==='own-preview') confirm('Bài kèo của bạn',`<p>12/12/2026 · 19:00–21:00 · TP. Hồ Chí Minh</p><p>Tuyển ${state.target} người, đã nhận ${active().length}. Phí chung 70.000đ/người. Chưa cập nhật sân.</p>`,'Đóng',()=>{});
  if(action==='invite') {state.invited=true;render();toast('Bản mẫu: lời mời đang chờ, không giữ suất. Chưa gửi thông báo thật.');}
  if(action==='accept') {const request=state.requests.find((m)=>m.id===control.dataset.id);if(request && state.open && active().length<state.target){state.members.push(request);state.requests=state.requests.filter((m)=>m!==request);render();toast('Bản mẫu: đã nhận người. Chưa thanh toán; chủ cần chốt danh sách.');}}
  if(action==='toggle-recruit') {
    if(state.open) confirm('Chốt danh sách hiện tại?',`<p>Hiện đã nhận ${active().length}/${state.target} người. Bạn có thể chốt dù chưa tuyển đủ. Thu qua ví được xử lý riêng từng người.</p><p>Mẫu minh họa một khoản thu ví chưa thành công; người chưa trả vẫn giữ suất.</p>`,'Chốt danh sách',()=>{state.open=false;render();toast('Bản mẫu: đã chốt; chưa chạy giao dịch hoặc gửi thông báo thật.');});
    else {state.open=true;render();toast('Bản mẫu: đã mở tuyển bù trên cùng buổi. Danh sách và khoản thu cũ được giữ.');}
  }
  if(action==='capacity') showDialog(`${dialogHeader('Sửa số người cần tuyển')}<form id="capacity-form"><div class="confirm-content">${field('Số tuyển thêm (không tính chủ)','capacity','number',state.target,`min="${Math.max(1,active().length)}" step="1" required`)}<p class="body-copy">Đã có ${active().length} người giữ suất. Việc sửa số tuyển không đổi mức phí hoặc số người để chia chi phí.</p></div><div class="form-footer"><span></span><button class="btn primary" type="submit">Lưu số tuyển</button></div></form>`,'confirm');
  if(action==='receipt'&&member) confirm('Xác nhận đã thu trực tiếp?',`<p>Bạn đã nhận tiền mặt/chuyển khoản từ <strong>${member.name}</strong>?</p><div class="confirm-amount">${money(70000)}</div><p>Đây là xác nhận của bạn. Hệ thống không tạo giao dịch trừ ví hoặc xác nhận thay ngân hàng.</p>`,'Tôi đã nhận đủ',()=>{member.source='direct';member.paid=70000;render();toast('Bản mẫu: chủ xác nhận thu trực tiếp. Không có giao dịch thật.');});
  if(action==='remove'&&member&&state.time==='before'&&!state.cancelled) confirm(`Loại ${member.name} khỏi kèo?`,member.paid?`<p>Suất được trả lại ngay. Khoản ${money(member.paid)} phải hoàn đủ qua ${member.source==='wallet'?'ví':'thu trực tiếp do chủ thực hiện'}; theo dõi riêng trong Chi phí.</p><p>Chỉ khi bạn mở tuyển bù, kèo mới tuyển tiếp.</p>`:'<p>Người này chưa trả phí. Suất được trả lại ngay; bạn chủ động quyết định mở tuyển bù.</p>','Loại khỏi kèo',()=>{member.active=false;render();toast('Bản mẫu: đã trả suất. Khoản hoàn nếu có vẫn được theo dõi, chưa hoàn tiền thật.');},true);
  if(action==='cancel-session') confirm('Hủy toàn bộ kèo?',`<p>Hoàn đủ phí tham gia đã thu theo nguồn. Không xóa lịch sử giao dịch hoặc tự coi hoàn đã thành công.</p><p>Lịch đặt sân và tiền đặt sân được xử lý theo chính sách riêng.</p>`,'Hủy kèo',()=>{state.cancelled=true;state.open=false;state.members.forEach((m)=>m.active=false);render();toast('Bản mẫu: kèo đã hủy; các khoản cần hoàn còn trong Chi phí.');},true);
  if(action==='payout') {
    const split=state.costScenario==='split'; const amount=split?150000:available();
    if(state.time!=='after'||state.cancelled||amount<=0||(split&&(!state.splitFinal||state.splitPaidOut)))return;
    confirm('Nhận khoản đủ điều kiện?',`<div class="confirm-amount">${money(amount)}</div><p>Phần phải hoàn được giữ riêng. Thu trực tiếp không được cộng vào khoản chuyển ví.</p><p>Bản mẫu chỉ minh họa trạng thái, không chuyển tiền thật.</p>`,'Xác nhận nhận tiền',()=>{if(split)state.splitPaidOut=true;else state.paidOut+=amount;render();toast('Bản mẫu: đã hiển thị trạng thái nhận tiền. Không có giao dịch thật.');});
  }
});
document.addEventListener('change',(event)=>{
  if(event.target.id==='demo-time'){state.time=event.target.value;render();}
  if(event.target.id==='view-state'){state.viewState=event.target.value;render();}
  if(event.target.id==='sort'){state.sort=event.target.value;render();}
  if(event.target.id==='cost-scenario'){state.costScenario=event.target.value;render();}
  if(event.target.closest('#composer')) {
    if(event.target.name==='venue-source') updateVenue();
    if(event.target.name==='fee') updateFee();
    if(event.target.id==='photos') $('#photo-hint').textContent=Array.from(event.target.files).map((f)=>f.name).join(', ') || 'Chưa chọn ảnh; không tải lên máy chủ.';
    updatePreview();
  }
});
document.addEventListener('input',(event)=>{event.target.setCustomValidity?.('');if(event.target.closest('#composer'))updatePreview();});
document.addEventListener('invalid',(event)=>{
  const input=event.target;
  input.setCustomValidity(input.id==='date'?'Vui lòng nhập ngày theo dạng ngày/tháng/năm.': ['start','end'].includes(input.id)?'Vui lòng nhập giờ theo dạng 24 giờ, ví dụ 19:00.':input.validity.valueMissing?'Vui lòng điền thông tin này.':'Vui lòng kiểm tra lại giá trị đã nhập.');
},true);
document.addEventListener('keydown',(event)=>{
  if(event.key==='Escape' && $('#date-calendar') && !$('#date-calendar').hidden) {event.preventDefault();hideCalendar(true);}
});
document.addEventListener('click',(event)=>{if($('#date-calendar') && !event.composedPath().some((node)=>node instanceof Element && node.matches('.date-field')))hideCalendar();});
document.addEventListener('submit',(event)=>{
  const form=event.target; event.preventDefault();
  const f=new FormData(form);
  if(['filters','mobile-filters'].includes(form.id)) {state.province=f.get('province');state.level=f.get('level');state.day=f.get('day');state.viewState='ready';if(overlay.open)closeDialog();render();}
  if(form.id==='capacity-form'){state.target=Number(f.get('capacity'));closeDialog();render();}
  if(form.id==='split-form'){state.splitFinal=true;render();toast('Bản mẫu: đối chiếu xong. Khoản hoàn được giữ lại, chưa chuyển tiền.');}
  if(form.id==='composer') {
    if(!validDate(form.elements.date.value)){$('#form-error').textContent='Ngày chơi không hợp lệ. Vui lòng nhập theo dạng ngày/tháng/năm.';form.elements.date.focus();return;}
    if(form.elements.end.value<=form.elements.start.value){$('#form-error').textContent='Giờ kết thúc cần sau giờ bắt đầu trong mẫu một ngày này.';form.elements.end.focus();return;}
    closeDialog();toast(`Bản mẫu: thông tin hợp lệ để xem luồng ${event.submitter?.value==='private'?'tạo chưa công khai':'đăng tuyển'}. Chưa tạo bài hoặc lưu dữ liệu.`);
  }
});
$('#reset-demo').addEventListener('click',()=>{if(overlay.open)closeDialog();reset();toast('Đã đặt lại dữ liệu minh họa.');});
window.addEventListener('hashchange',()=>{if(location.hash==='#main'){$('#main').focus();return;}if(overlay.open)closeDialog();render();window.scrollTo(0,0);$('#main').focus({preventScroll:true});});
reset();
