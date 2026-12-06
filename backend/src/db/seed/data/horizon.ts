import { DEMO_PLAYERS, EMPTY_WALLET_KEY } from './people';
import type { ConversationScript, ScriptLine } from './messages';

type Background = 'forest' | 'ocean' | 'sunset' | 'berry' | 'midnight' | 'confetti';

/** Extra feed posts: one is placed on every day of the last six weeks that has none yet. */
export const EXTRA_POSTS: Array<{ body: string; background?: Background }> = [
  { body: 'Sáng nay thử bài tập bước chân bốn góc, 10 phút mà mồ hôi ướt hết áo. Ai có bài tập chân nào hay thì chia sẻ với mình nhé!' },
  { body: 'Tuần này mình chốt lịch: thứ 3 tập kỹ thuật, thứ 5 đánh đôi, chủ nhật giao lưu. Ai muốn ghép lịch thì nhắn mình.', background: 'ocean' },
  { body: 'Vừa thay cước mới cho cây vợt cũ, cảm giác như vợt mới luôn. Cước 0,66 mm cho cú bỏ nhỏ khá ngọt.' },
  { body: 'Cảm ơn anh chị em đã nhiệt tình giao lưu tối qua. Trình độ không quan trọng, vui và an toàn là chính!', background: 'confetti' },
  { body: 'Hỏi mọi người: đánh đôi nên đứng song song hay trước–sau khi đối thủ đập mạnh? Mình hay bị hở giữa sân.' },
  { body: 'Hôm nay lần đầu giữ được loạt cầu 30 nhịp liên tục. Nhỏ thôi nhưng vui cả buổi tối 😄', background: 'sunset' },
  { body: 'Cuối tuần trời mát, ai muốn đánh sớm 6h30 không? Mình đặt sân rồi, còn thiếu 1–2 người.' },
  { body: 'Lưu ý nhỏ: sau 21h các sân thường vắng, giá cũng mềm hơn. Hợp với người đi làm về muộn.' },
  { body: 'Mình mới tập cú đập cầu bước một, khó hơn tưởng tượng nhiều. Mọi người tập kiểu gì để không đau vai?' },
  { body: 'Tối nay giao lưu với nhóm bên Quận 10, bạn nào cũng nhiệt tình. Hẹn tuần sau rematch!', background: 'berry' },
  { body: 'Gợi ý giày: mình đang dùng đế cao su non, bám sân thảm rất tốt, giá hơn 1 triệu. Ai cần thì hỏi mình nhé.' },
  { body: 'Một mẹo nhỏ: luôn mang theo 2 đôi tất. Hết buổi thay đôi khô là hết mỏi chân ngay.', background: 'forest' },
  { body: 'Bạn bè hay hỏi mình tập bao lâu thì đánh được đôi. Mình nghĩ cứ vào sân, thua vài trận là quen ngay.' },
  { body: 'Đêm qua mất ngủ vì mê xem lại trận chung kết, đường cầu của các cao thủ đúng là nghệ thuật.', background: 'midnight' },
  { body: 'Sân Phúc Thịnh vừa thay thảm mới, bám chân hơn hẳn. Khung 19h–21h đông nên đặt trước vài ngày nhé.' },
  { body: 'Ai biết chỗ căng vợt uy tín khu Tân Bình không? Mình cần căng gấp trước cuối tuần.' },
  { body: 'Hôm nay đánh đơn 3 set với bạn trình cao hơn, thua nhưng học được rất nhiều về cách chuyển hướng cầu.' },
  { body: 'Nhắc nhẹ: khởi động kỹ 10 phút trước khi vào sân, đặc biệt mùa lạnh. Mình từng bị căng cơ vì lười bước này.', background: 'ocean' },
  { body: 'Thử đổi sang cầu nhựa tập, đánh bền hơn cầu lông vũ nhiều mà giá lại rẻ. Phù hợp để tập kỹ thuật.' },
  { body: 'Mình tìm bạn đánh đôi cố định buổi tối thứ 2 và thứ 4, trình trung bình, đúng giờ là được.' },
  { body: 'Hôm nay vợt bị gãy ngay khi đang đập cầu 😭 Chia buồn cùng mình đi mọi người.', background: 'sunset' },
  { body: 'Cả nhóm vừa đạt mốc 100 trận đánh chung trên ứng dụng. Cảm ơn mọi người vì đã đi cùng nhau!', background: 'confetti' },
  { body: 'Review ngắn: sân gỗ đánh êm chân nhưng cầu bay chậm hơn sân thảm, cần thời gian quen nhịp.' },
  { body: 'Ai thích đánh sáng sớm? Mình lập nhóm 5h30 tại Tân Bình, đánh 1 tiếng rồi đi làm, còn chỗ cho 3 bạn.' },
  { body: 'Bài tập mình hay làm: đứng giữa sân, người kia phát cầu ngẫu nhiên 4 góc, đỡ về giữa. 5 phút là đủ mệt.' },
  { body: 'Hôm nay trời mưa nên sân đông hẳn. Mọi người nhớ mang áo khoác và khăn nhỏ nhé.' },
  { body: 'Một tháng nữa là Tết dương lịch, mình định rủ cả nhóm đánh một buổi giao lưu thật vui. Ai tham gia giơ tay nào!', background: 'berry' },
  { body: 'Lần đầu thấy cú smash của mình bị đỡ sạch 😅 Đối thủ phòng thủ quá giỏi, mình phải luyện thêm đập chéo.' },
  { body: 'Chia sẻ cách mình giữ thể lực: ngủ đủ, uống nước điện giải và đi bộ nhanh 20 phút những ngày không ra sân.' },
  { body: 'Cầu thủ nào dùng grip quấn dày và grip quấn mỏng? Mình đang phân vân vì tay hay ra mồ hôi.' },
  { body: 'Cảm ơn chủ sân đã giữ giúp mình chiếc áo bỏ quên. Cộng đồng ở đây thật dễ thương! 💚', background: 'forest' },
  { body: 'Đánh đôi mà biết cách nhường cầu cho bạn đánh là cả hai đều thoải mái hơn nhiều. Mình học được hôm nay.' },
  { body: 'Hôm nay lần đầu thử đặt sân cho cả nhóm 6 người, chia tiền qua ví nhanh gọn, không ai phải ứng trước nữa.' },
  { body: 'Chủ nhật này giải phong trào khai mạc, mình sẽ đến cổ vũ. Ai đi chung cho vui?' },
  { body: 'Mình đang tập cú giao cầu cao sâu cho đánh đơn. Mọi người có video hướng dẫn nào dễ hiểu thì gợi ý với.' },
  { body: 'Tặng bạn nào cần: 3 ống cầu nhựa còn mới, mình dùng ít. Nhắn mình hẹn lấy ở Quận 7 nhé.', background: 'ocean' },
  { body: 'Mỗi tuần một lỗi: tuần này mình sửa lỗi cầm vợt quá chặt. Thả lỏng tay, cầu bay xa và nhẹ hơn hẳn.' },
  { body: 'Kỷ niệm 3 tháng chơi cầu lông: giảm 4 kg, bạn bè nhiều thêm, ngủ ngon hơn. Quá đáng giá! 🏸', background: 'sunset' },
  { body: 'Hôm nay có bạn mới vào nhóm, rất ngại nhưng đánh cực tốt. Chào mừng bạn nhé!' },
  { body: 'Xin lời khuyên chọn vợt cho người mới, ngân sách khoảng 1,5 triệu. Nên chọn nhẹ đầu hay cân bằng?' },
  { body: 'Chốt kèo đôi tối nay lúc 20h. Ai còn rảnh nhắn mình, cần thêm 1 người trình trung bình.' },
  { body: 'Bài học hôm nay: đừng cố đập mọi quả cầu. Chọn lúc và chọn góc quan trọng hơn sức mạnh.' },
  { body: 'Mình vừa thắng trận đầu tiên trong đời trước một đối thủ trình cao hơn. Vui đến mức không ngủ được!', background: 'confetti' },
  { body: 'Review nhanh sân mới ở Gò Vấp: ánh sáng đều, sàn sạch, nhưng bãi xe hơi nhỏ. Nên đi sớm.' },
  { body: 'Mùa này tay hay khô và nứt, mình dùng kem dưỡng sau mỗi buổi tập, ai cần thì hỏi nhé.' },
  { body: 'Ai từng đau gối khi đánh nhiều? Mình đang tìm bài tập tăng cơ đùi an toàn.' },
];

/** Event posts about what is coming up, one per tournament/game, dated in the last days. */
export interface EventPost { author: string; daysAgo: number; hhmm: string; body: string; background?: Background }
export function eventPosts(dates: Record<'xmas' | 'eve' | 'jan8' | 'friends' | 'jan16' | 'jan28', string>): EventPost[] {
  return [
    { author: 'nhathuy', daysAgo: 4, hhmm: '20:10', body: `Mình đã đăng ký Giải đôi Giáng sinh 2026 (${dates.xmas}) cùng một bạn đánh đôi quen. Ai còn tìm cặp thì nhắn mình, còn vài suất!` },
    { author: 'main', daysAgo: 3, hhmm: '21:30', body: `Tất niên ${dates.eve} sẽ có giải đơn ở Phúc Thịnh. Mình đã đăng ký, mong gặp nhiều bạn mới để giao lưu. 🏸`, background: 'confetti' },
    { author: 'player21', daysAgo: 3, hhmm: '09:15', body: `Giải đôi Giáng sinh ${dates.xmas} còn mở đăng ký đến hết tuần sau. Lệ phí 200.000đ/đội, có giải cho Vô địch và Á quân. Mong mọi người ủng hộ!` },
    { author: 'player23', daysAgo: 2, hhmm: '19:40', body: `Giải đơn miễn phí mở đầu năm 2027 diễn ra ngày ${dates.jan8}. Ai muốn khởi động năm mới bằng vài trận đẹp thì vào đăng ký nhé!`, background: 'forest' },
    { author: 'nhathuy', daysAgo: 2, hhmm: '22:05', body: `Mình tổ chức giải đơn bạn bè ngày ${dates.friends}, lệ phí 50.000đ, tối đa 8 người. Chơi vui là chính, ai quan tâm vào đăng ký giúp mình.` },
    { author: 'player24', daysAgo: 1, hhmm: '10:20', body: `Giải đôi giao hữu đầu năm ở Tân Bình (${dates.jan16}) dành cho trình Trung bình đến Khá. Bạn nào vừa tầm thì ghép đôi tham gia nhé.` },
    { author: 'player05', daysAgo: 1, hhmm: '20:45', body: 'Có ai muốn lập nhóm đánh cố định mỗi tối thứ 5 ở Phúc Thịnh suốt tháng 1 không? Mình tính chia sân đều cho nhẹ ví.', background: 'ocean' },
    { author: 'player26', daysAgo: 0, hhmm: '08:30', body: `Giải đôi chào xuân 2027 khép lại tháng 1 vào ${dates.jan28}. Đăng ký sớm để chọn bạn đánh đôi hợp ý nhé!`, background: 'sunset' },
    { author: 'main', daysAgo: 0, hhmm: '09:10', body: 'Mọi người nhớ đặt sân sớm cho dịp cuối năm, các khung giờ tối hay kín trước vài ngày.' },
  ];
}

export const EXTRA_COMMENTS = [
  'Mình cũng đăng ký rồi, hẹn gặp mọi người!', 'Quá tuyệt, cho mình xin một suất nhé.', 'Chia sẻ rất hữu ích, cảm ơn bạn.',
  'Nghe hấp dẫn đó, mình nhắn bạn nhé.', 'Đúng rồi, mình cũng thấy vậy.', 'Hay quá, lần sau cho mình đi cùng với!',
  'Khung giờ đó mình rảnh, tính mình vào nhé.', 'Chúc mừng bạn, cố lên nhé! 💪', 'Mình cũng đang tìm cặp đánh đôi nè.',
  'Cảm ơn tip, tối nay mình thử luôn.', 'Nghe vui quá, cho mình tham gia với.', 'Haha giống mình quá 😂',
  'Thông tin hữu ích, mình lưu lại rồi.', 'Mình ủng hộ nhé, chúc giải thành công!', 'Cho mình hỏi thêm về trình độ yêu cầu với.',
];

// -------------------------------------------------------------------------------- conversations

const DAILY_LINES: Array<[string, string]> = [
  ['Chào cả nhóm, tối nay có ai ra sân không?', ''],
  ['Mình đi, khoảng 19h nhé.', ''],
  ['Mình trễ 15 phút, mọi người cứ khởi động trước.', ''],
  ['Hôm nay sân bên trái có đèn hơi tối, nhớ chọn sân giữa.', ''],
  ['Ai mang giúp mình một ống cầu với, mình quên ở nhà.', ''],
  ['Có mình, mang giúp bạn luôn.', ''],
  ['Tối qua đánh vui quá, cảm ơn cả nhóm!', ''],
  ['Mai mưa đó, ai ngại ra sân thì báo trước nhé.', ''],
  ['Mình đã đặt sân 20h thứ 6, còn 2 suất.', ''],
  ['Cho mình 1 suất nhé!', ''],
  ['Nhóm mình tuần sau có thêm bạn mới trình trung bình, mọi người đón nhé.', ''],
  ['Chào mừng bạn mới! Cứ thoải mái nhé.', ''],
  ['Cuối tuần này ai rảnh đánh sớm không?', ''],
  ['Mình 6h30 được, đặt giúp mình luôn.', ''],
  ['Nhắc cả nhóm chuyển tiền sân qua ví sau buổi chơi nhé.', ''],
  ['Đã chuyển rồi nha.', ''],
  ['Cảm ơn bạn, mình nhận được rồi.', ''],
  ['Ai có cây vợt dự phòng không? Vợt mình đứt dây rồi.', ''],
  ['Mình có một cây, mang cho bạn mượn tối nay.', ''],
  ['Mọi người chuẩn bị cho giải đôi cuối năm chưa? Mình đang tìm bạn đánh cặp.', ''],
  ['Mình đang phân vân, để mình hỏi bạn đánh chung đã.', ''],
  ['Đợt này mình tập thêm cú bỏ nhỏ, mong được ra mắt ở giải.', ''],
  ['Nghe nói sân mới vừa thay thảm, tối nay thử xem sao?', ''],
  ['Ok, 19h30 tại đó nhé.', ''],
  ['Hôm nay trời lạnh, nhớ khởi động kỹ nha cả nhóm.', ''],
  ['Cảm ơn nhắc nhở, mình đã xoay khớp xong rồi.', ''],
  ['Ảnh hôm trước mình gửi vào nhóm rồi nhé, ai muốn lấy thì tải.', ''],
  ['Đẹp quá, cảm ơn bạn.', ''],
  ['Chủ nhật này chốt kèo giao lưu nhé, ai chưa báo thì báo sớm giúp mình.', ''],
  ['Báo danh! Mình tham gia.', ''],
];

/** Active, ordinary players that signed up at least `days` days ago (stable order). */
function veterans(days: number, count: number): string[] {
  return DEMO_PLAYERS
    .filter(p => p.key.startsWith('player') && p.key !== EMPTY_WALLET_KEY && p.status !== 'SUSPENDED' && !['player36', 'player38'].includes(p.key) && p.joinedDaysAgo >= days)
    .slice(0, count)
    .map(p => p.key);
}

/** One line per day from the start, senders in rotation; whatever falls after "now" is skipped by the seed. */
function dailyLines(members: string[], days: number, offset: number): ScriptLine[] {
  const lines: ScriptLine[] = [];
  for (let day = 0; day <= days; day += 1) {
    const count = day % 3 === 0 ? 2 : 1;
    for (let k = 0; k < count; k += 1) {
      const [text] = DAILY_LINES[(day * 2 + k + offset) % DAILY_LINES.length];
      lines.push({ from: members[(day + k * 3 + offset) % members.length], text, min: day * 1440 + k * 37 + ((day * 53 + offset * 17) % 240) });
    }
  }
  return lines;
}

/** Conversations for the second featured account and two group chats that talk every day of the last weeks. */
export function horizonConversations(): ConversationScript[] {
  const groupA = ['player01', 'player04', 'player08', 'player15'];
  const old = veterans(48, 7);
  return [
    {
      kind: 'DIRECT', members: ['main', 'nhathuy'], startedDaysAgo: 20, startHour: '20:40', unreadFor: { nhathuy: 2 },
      lines: [
        { from: 'main', text: 'Chào Huy, nghe nói bạn mới vào nhóm đánh tối thứ 5 phải không?', min: 0 },
        { from: 'nhathuy', text: 'Đúng rồi, mình vừa tham gia tuần trước. Nhóm vui lắm!', min: 12, react: { by: 'main', type: 'LIKE' } },
        { from: 'main', text: 'Cuối tháng có giải đôi, bạn ghép cặp với mình thử không?', min: 60 * 50 },
        { from: 'nhathuy', text: 'Ý hay đó, để mình xem lịch rồi báo bạn.', min: 60 * 50 + 9 },
        { from: 'main', text: 'Ok, mình cũng đang xem giải đôi chào xuân cuối tháng 1.', min: 60 * 24 * 12 },
        { from: 'main', text: 'Nếu ổn thì mình đăng ký luôn nhé, báo mình sớm.', min: 60 * 24 * 12 + 5 },
      ],
    },
    {
      kind: 'DIRECT', members: ['nhathuy', 'player05'], startedDaysAgo: 14, startHour: '19:20',
      lines: [
        { from: 'player05', text: 'Bạn ơi, kèo đôi chia tiền sân tuần sau còn thiếu 1 người không?', min: 0 },
        { from: 'nhathuy', text: 'Mình đang tạo kèo đó, còn 1 suất nè. Bạn vào nhé!', min: 7, react: { by: 'player05', type: 'LOVE' } },
        { from: 'player05', text: 'Chốt luôn, tiền sân chia đều qua ví đúng không?', min: 10 },
        { from: 'nhathuy', text: 'Đúng rồi, ví tự trừ phần của mỗi người khi chốt.', min: 14 },
      ],
    },
    {
      kind: 'DIRECT', members: ['nhathuy', 'player12'], startedDaysAgo: 6, startHour: '21:15',
      lines: [
        { from: 'player12', text: 'Hôm qua bạn đánh cú bỏ nhỏ đẹp quá, tập sao vậy?', min: 0 },
        { from: 'nhathuy', text: 'Mình tập giữ cổ tay mềm và đẩy bằng ngón, mỗi buổi 15 phút.', min: 18 },
        { from: 'player12', text: 'Cảm ơn nha, để mình thử tối nay.', min: 22, react: { by: 'nhathuy', type: 'LIKE' } },
      ],
    },
    {
      kind: 'DIRECT', members: ['nhathuy', 'player21'], startedDaysAgo: 3, startHour: '10:30', unreadFor: { nhathuy: 1 },
      lines: [
        { from: 'nhathuy', text: 'Chào anh, em hỏi giải đôi Giáng sinh còn nhận đăng ký không ạ?', min: 0 },
        { from: 'player21', text: 'Còn nhé, mở đến hết tuần sau. Em và bạn đánh cặp cứ đăng ký trong ứng dụng là được.', min: 25 },
        { from: 'nhathuy', text: 'Dạ em đã đăng ký rồi, cảm ơn anh.', min: 40 },
        { from: 'player21', text: 'Ok em, mong gặp em ở sân. Nhớ đến sớm 15 phút nhé.', min: 60 * 20 },
      ],
    },
    {
      kind: 'GROUP', title: 'Hội đánh cầu tối thứ 5', members: ['main', 'nhathuy', ...groupA], startedDaysAgo: 26, startHour: '07:40',
      lines: dailyLines(['player01', 'main', 'nhathuy', 'player04', 'player08', 'player15'], 26, 0),
    },
    {
      kind: 'GROUP', title: 'Cộng đồng cầu lông Tân Bình', members: old, startedDaysAgo: 44, startHour: '07:20',
      lines: dailyLines(old, 44, 7),
    },
    {
      kind: 'GROUP', title: 'Team giải đôi Giáng sinh', members: ['nhathuy', 'player09', 'player13'], startedDaysAgo: 5, startHour: '20:00',
      lines: [
        { from: 'nhathuy', text: 'Mình lập nhóm để chốt đội hình giải đôi Giáng sinh nhé.', min: 0 },
        { from: 'player09', text: 'Ok bạn, mình và Hà đánh cặp, bạn và Đăng cặp còn lại.', min: 9 },
        { from: 'player13', text: 'Chuẩn, tuần sau mình rảnh để tập cặp một buổi.', min: 15, react: { by: 'nhathuy', type: 'LIKE' } },
        { from: 'nhathuy', text: 'Thứ 6 tuần này 19h tại Phúc Thịnh được không?', min: 60 * 30 },
        { from: 'player09', text: 'Được, mình đặt sân 2 tiếng.', min: 60 * 30 + 6 },
      ],
    },
  ];
}
