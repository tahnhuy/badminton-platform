import type { ConfigDomain, ConfigItem } from './types/config';

export interface ConfigUiMeta {
  label: string;
  description: string;
  unit?: string;
  booleanLabels?: { true: string; false: string };
  optionLabels?: Record<string, string>;
}

export const DOMAIN_DESCRIPTIONS: Record<ConfigDomain, string> = {
  booking: 'Cấu hình đặt sân, huỷ lượt đặt, thời gian thanh toán và số ảnh cơ sở.',
  tournament: 'Cấu hình tổ chức giải đấu, đăng ký và xử lý trận.',
  team: 'Cấu hình đội thi đấu đôi và lời mời thành viên.',
  matchmaking: 'Cấu hình tìm kèo, ghép trận và giới hạn bài đăng.',
  social: 'Cấu hình bảng tin, bài đăng và bình luận cộng đồng.',
  messaging: 'Cấu hình trò chuyện, nhóm trò chuyện và giới hạn tin nhắn.',
  auth: 'Cấu hình đăng nhập, khoá tài khoản và thời hạn phiên.',
  refund: 'Cấu hình xử lý hoàn tiền.',
  finance: 'Cấu hình thời hạn nạp/rút ví, tự động duyệt và quyết toán doanh thu chủ sân.',
  report: 'Cấu hình tiếp nhận báo cáo vi phạm.',
  'player-skill-adjustment': 'Cấu hình điểm và cấp trình độ từ kết quả giải chuyên nghiệp.',
};

const CONFIG_UI_META: Record<string, ConfigUiMeta> = {
  MEDIA_VIDEO_UPLOAD_ENABLED: { label: 'Cho phép gửi video', description: 'Bật/tắt gửi video ở bài viết, tin nhắn và đăng kèo; video đã gửi vẫn xem được.', booleanLabels: { true: 'Cho phép gửi video', false: 'Tạm tắt gửi video' } },
  MEDIA_VIDEO_MAX_MB: { label: 'Dung lượng mỗi video', description: 'Giới hạn mỗi video, tính theo MiB (1 MB trên giao diện = 1.048.576 byte).', unit: 'MB' },
  MEDIA_VIDEO_MAX_COUNT: { label: 'Số video mỗi lần gửi', description: 'Áp dụng cho mỗi bài viết, kèo hoặc tin nhắn.', unit: 'video' },
  MEDIA_VIDEO_MAX_MINUTES: { label: 'Thời lượng mỗi video', description: 'Thời lượng tối đa của từng video.', unit: 'phút' },
  FACILITY_IMAGE_UPLOAD_ENABLED: {
    label: 'Cho phép thêm và thay đổi ảnh cơ sở',
    description: 'Khi tắt, cơ sở mới có thể tạo không ảnh. Ảnh hiện tại vẫn xem được và hồ sơ đã gửi vẫn duyệt được.',
    booleanLabels: { true: 'Cho phép thêm ảnh', false: 'Tạm tắt thêm ảnh' },
  },
  FACILITY_IMAGE_MIN_COUNT: { label: 'Số ảnh cơ sở tối thiểu', description: 'Số ảnh ít nhất khi tạo cơ sở hoặc gửi bộ ảnh thay thế.', unit: 'ảnh' },
  FACILITY_IMAGE_MAX_COUNT: { label: 'Số ảnh cơ sở tối đa', description: 'Tổng số ảnh nhiều nhất trong bộ ảnh gửi mới, kể cả ảnh giữ lại. Giới hạn kỹ thuật là 10 ảnh.', unit: 'ảnh' },
  BOOKING_ENABLED: {
    label: 'Cho phép đặt sân',
    description: 'Bật hoặc tạm tắt toàn bộ chức năng đặt sân của người chơi.',
    booleanLabels: { true: 'Cho phép đặt sân', false: 'Tạm tắt đặt sân' },
  },
  BOOKING_MIN_DURATION_MINUTES: {
    label: 'Thời lượng đặt sân tối thiểu',
    description: 'Mỗi lượt đặt sân phải dài ít nhất số phút này.',
    unit: 'phút',
  },
  BOOKING_MAX_DURATION_MINUTES: {
    label: 'Thời lượng đặt sân tối đa',
    description: 'Mỗi lượt đặt sân không được dài quá số phút này.',
    unit: 'phút',
  },
  BOOKING_ADVANCE_WINDOW_DAYS: {
    label: 'Số ngày được đặt trước',
    description: 'Người chơi chỉ được đặt sân trong khoảng số ngày này tính từ hôm nay.',
    unit: 'ngày',
  },
  BOOKING_SLOT_STEP_MINUTES: {
    label: 'Bước giờ đặt sân',
    description: 'Đơn vị thời lượng mỗi lượt đặt sân. Thời lượng tối thiểu, tối đa và lượt đặt phải là bội số của bước này. Giờ bắt đầu gợi ý hôm nay cũng được làm tròn theo bước.',
    optionLabels: {
      '5': '5 phút',
      '10': '10 phút',
      '15': '15 phút',
      '20': '20 phút',
      '30': '30 phút',
      '60': '60 phút',
    },
  },
  MAINTENANCE_ADVANCE_WINDOW_DAYS: {
    label: 'Số ngày lên lịch bảo trì trước',
    description: 'Chủ sân được tạo lịch bảo trì trong khoảng số ngày này tính từ hôm nay.',
    unit: 'ngày',
  },
  BOOKING_ACTIVE_LIMIT_MODE: {
    label: 'Cách giới hạn lượt đặt sân',
    description: 'Chọn cách hệ thống giới hạn số lượt đặt sân đang hoạt động của mỗi người.',
    optionLabels: {
      LIMITED: 'Giới hạn theo số lượt',
      UNLIMITED: 'Không giới hạn',
    },
  },
  BOOKING_MAX_ACTIVE_PER_PLAYER: {
    label: 'Số lượt đặt sân tối đa mỗi người',
    description: 'Áp dụng khi chọn cách giới hạn theo số lượt.',
    unit: 'lượt',
  },
  PLAYER_CAN_CANCEL_BOOKING: {
    label: 'Người chơi được tự huỷ đặt sân',
    description: 'Cho phép người chơi tự huỷ lượt đặt sân trước giờ bắt đầu.',
    booleanLabels: { true: 'Cho phép tự huỷ', false: 'Không cho tự huỷ' },
  },
  PLAYER_CANCELLATION_DEADLINE_MINUTES: {
    label: 'Hạn huỷ của người chơi',
    description: 'Người chơi phải huỷ trước giờ bắt đầu ít nhất số phút này. 0 nghĩa là được huỷ bất kỳ lúc nào trước giờ bắt đầu.',
    unit: 'phút',
  },
  OWNER_CAN_CANCEL_BOOKING: {
    label: 'Chủ sân được huỷ đặt sân',
    description: 'Cho phép chủ sân huỷ lượt đặt sân của người chơi.',
    booleanLabels: { true: 'Cho phép chủ sân huỷ', false: 'Không cho chủ sân huỷ' },
  },
  OWNER_CANCELLATION_DEADLINE_MINUTES: {
    label: 'Hạn huỷ của chủ sân',
    description: 'Chủ sân phải huỷ trước giờ bắt đầu ít nhất số phút này.',
    unit: 'phút',
  },
  BOOKING_PAYMENT_TIMEOUT_MINUTES: {
    label: 'Thời gian giữ sân chờ thanh toán',
    description: 'Lượt đặt sân chưa thanh toán sẽ hết hạn sau số phút này.',
    unit: 'phút',
  },
  REFUND_ENABLED: {
    label: 'Bật hoàn tiền',
    description: 'Bật hoặc tắt quy trình hoàn tiền tự động.',
    booleanLabels: { true: 'Bật hoàn tiền', false: 'Tắt hoàn tiền' },
  },
  REFUND_PROCESSING_TIMEOUT_MINUTES: {
    label: 'Thời gian xử lý hoàn tiền tối đa',
    description: 'Quá thời gian này, yêu cầu hoàn tiền được đưa sang xử lý lại hoặc xử lý tay.',
    unit: 'phút',
  },
  OWNER_EARNING_AUTO_CREDIT_ENABLED: {
    label: 'Tự động cộng ví chủ sân',
    description: 'Bật để cộng doanh thu vào ví chủ sân ngay khi người chơi thanh toán thành công. Tắt để khoản thu vào hàng chờ quản trị viên duyệt trước khi cộng ví.',
    booleanLabels: { true: 'Tự động cộng ví', false: 'Chờ quản trị viên duyệt' },
  },
  WALLET_REQUEST_TIMEOUT_MINUTES: {
    label: 'Thời hạn yêu cầu nạp/rút ví',
    description: 'Tính từ lúc tạo yêu cầu. Hết hạn sẽ chặn thanh toán/xác nhận và giải phóng tiền giữ cho lệnh rút chưa hoàn tất. Chỉ áp dụng giá trị mới cho yêu cầu tạo sau khi lưu.',
    unit: 'phút',
  },
  WALLET_AUTO_APPROVE_PAYOUTS: {
    label: 'Tự động duyệt yêu cầu rút ví',
    description: 'Bật để yêu cầu rút tiền được duyệt tự động (môi trường thử nghiệm hoặc trình diễn). Quản trị viên vẫn phải bấm Đã chi sau khi chuyển khoản. Tắt để mọi yêu cầu chờ quản trị viên duyệt.',
    booleanLabels: { true: 'Tự động duyệt', false: 'Chờ quản trị viên duyệt' },
  },
  TOURNAMENT_ENABLED: {
    label: 'Bật giải đấu',
    description: 'Bật hoặc tạm tắt chức năng tổ chức giải đấu.',
    booleanLabels: { true: 'Cho phép tổ chức giải', false: 'Tạm tắt giải đấu' },
  },
  TOURNAMENT_DEFAULT_PARTICIPANT_LIMIT: {
    label: 'Số người tham gia mặc định',
    description: 'Giới hạn người tham gia mặc định khi tạo giải mới.',
    unit: 'người/đội',
  },
  TOURNAMENT_REGISTRATION_PAYMENT_TIMEOUT_MINUTES: {
    label: 'Thời gian giữ chỗ đăng ký chờ thanh toán',
    description: 'Đăng ký chưa thanh toán sẽ hết hạn và giải phóng chỗ sau số phút này.',
    unit: 'phút',
  },
  TOURNAMENT_RATING_ENABLED: {
    label: 'Cho phép đánh giá trận giải đấu',
    description: 'Bật hoặc tắt việc người chơi đánh giá trận đấu thuộc giải.',
    booleanLabels: { true: 'Có đánh giá trận giải', false: 'Không đánh giá trận giải' },
  },
  TOURNAMENT_NO_SHOW_GRACE_PERIOD_MINUTES: {
    label: 'Thời gian chờ trước khi xử thua do vắng mặt',
    description: 'Thời gian chờ trước khi trận đấu được xử thắng do đối thủ vắng mặt.',
    unit: 'phút',
  },
  TOURNAMENT_RANKING_BEST_N: {
    label: 'Số kết quả tốt nhất để tính xếp hạng',
    description: 'Chỉ cộng điểm từ số kết quả giải đấu tốt nhất của mỗi người trong khoảng thời gian tính xếp hạng. Ví dụ: 4 nghĩa là cộng điểm của 4 kết quả tốt nhất.',
    unit: 'kết quả',
  },
  TOURNAMENT_RANKING_WINDOW_MONTHS: {
    label: 'Khoảng thời gian tính xếp hạng',
    description: 'Chỉ xét kết quả giải đấu trong số tháng gần nhất này. Ví dụ: 12 nghĩa là xét kết quả trong 12 tháng gần nhất, rồi chọn các kết quả tốt nhất để cộng điểm.',
    unit: 'tháng',
  },
  OWNER_PARTNERSHIP_ENABLED: {
    label: 'Tiếp nhận đăng ký hợp tác chủ sân',
    description: 'Bật để nhận yêu cầu mới từ biểu mẫu đăng ký hợp tác chủ sân công khai. Tắt để tạm ngừng tiếp nhận yêu cầu mới.',
    booleanLabels: { true: 'Nhận đăng ký hợp tác', false: 'Tạm ngừng nhận đăng ký' },
  },
  TEAM_INVITATION_TIMEOUT_MINUTES: {
    label: 'Hạn lời mời vào đội',
    description: 'Lời mời vào đội hết hạn sau số phút này nếu chưa được phản hồi.',
    unit: 'phút',
  },
  REPORT_ENABLED: {
    label: 'Bật báo cáo vi phạm',
    description: 'Bật hoặc tắt việc người dùng gửi báo cáo vi phạm.',
    booleanLabels: { true: 'Cho phép gửi báo cáo', false: 'Tắt báo cáo' },
  },
  REPORT_HIGH_RISK_THRESHOLD: {
    label: 'Ngưỡng báo cáo rủi ro cao',
    description: 'Số người báo cáo khác nhau trên cùng một nội dung trước khi cảnh báo quản trị viên.',
    unit: 'người',
  },
  REPORT_HIGH_RISK_WINDOW_HOURS: {
    label: 'Cửa sổ báo cáo rủi ro',
    description: 'Khoảng thời gian dùng để đếm số người báo cáo cùng một nội dung.',
    unit: 'giờ',
  },
  AUTH_FAILED_LOGIN_LOCKOUT_THRESHOLD: {
    label: 'Số lần đăng nhập sai trước khi khoá',
    description: 'Tài khoản bị khoá tạm sau số lần đăng nhập sai liên tiếp này.',
    unit: 'lần',
  },
  AUTH_FAILED_LOGIN_LOCKOUT_MINUTES: {
    label: 'Thời gian khoá tài khoản',
    description: 'Tài khoản tự mở khoá sau số phút này.',
    unit: 'phút',
  },
  AUTH_SESSION_IDLE_TIMEOUT_MINUTES_PLAYER: {
    label: 'Thời gian chờ tối đa của phiên người chơi',
    description: 'Phiên người chơi hết hạn nếu không hoạt động trong số phút này.',
    unit: 'phút',
  },
  AUTH_SESSION_ABSOLUTE_TIMEOUT_MINUTES_PLAYER: {
    label: 'Thời hạn tối đa phiên người chơi',
    description: 'Phiên người chơi luôn hết hạn sau số phút này, kể cả khi đang hoạt động.',
    unit: 'phút',
  },
  AUTH_SESSION_IDLE_TIMEOUT_MINUTES_COURT_OWNER: {
    label: 'Thời gian chờ tối đa của phiên chủ sân',
    description: 'Phiên chủ sân hết hạn nếu không hoạt động trong số phút này.',
    unit: 'phút',
  },
  AUTH_SESSION_ABSOLUTE_TIMEOUT_MINUTES_COURT_OWNER: {
    label: 'Thời hạn tối đa phiên chủ sân',
    description: 'Phiên chủ sân luôn hết hạn sau số phút này, kể cả khi đang hoạt động.',
    unit: 'phút',
  },
  AUTH_SESSION_IDLE_TIMEOUT_MINUTES_ADMIN: {
    label: 'Thời gian chờ tối đa của phiên quản trị viên',
    description: 'Phiên quản trị viên hết hạn nếu không hoạt động trong số phút này.',
    unit: 'phút',
  },
  AUTH_SESSION_ABSOLUTE_TIMEOUT_MINUTES_ADMIN: {
    label: 'Thời hạn tối đa phiên quản trị viên',
    description: 'Phiên quản trị viên luôn hết hạn sau số phút này, kể cả khi đang hoạt động.',
    unit: 'phút',
  },
  OTP_TTL_MINUTES: {
    label: 'Thời hạn mã OTP email',
    description: 'Mỗi mã OTP hết hạn sau số phút này, tính từ lần gửi gần nhất (gửi lại là tính lại từ đầu).',
    unit: 'phút',
  },
  OTP_MAX_ATTEMPTS: {
    label: 'Số lần nhập sai OTP tối đa',
    description: 'Một lượt xác thực bằng mã OTP bị khóa sau số lần nhập sai này.',
    unit: 'lần',
  },
  OTP_RESEND_SECONDS: {
    label: 'Thời gian chờ gửi lại OTP',
    description: 'Người dùng phải chờ số giây này trước khi được gửi lại mã.',
    unit: 'giây',
  },
  OTP_MAX_SENDS_PER_HOUR: {
    label: 'Số lần gửi OTP tối đa mỗi giờ',
    description: 'Giới hạn số lượt xác thực/lần gửi mã OTP cho mỗi email và mục đích trong một giờ.',
    unit: 'lần/giờ',
  },
  PENDING_REGISTRATION_TTL_MINUTES: {
    label: 'Thời hạn đăng ký tạm',
    description: 'Thời gian tối đa của một phiên đăng ký, tính từ lúc bấm "Tạo tài khoản". Trong thời gian này người dùng vẫn gửi lại mã được khi mã đã hết hạn; quá thời gian này phải nhập lại thông tin. Nên lớn hơn thời hạn mã OTP.',
    unit: 'phút',
  },
  RESET_TOKEN_TTL_MINUTES: {
    label: 'Thời hạn quyền đặt lại',
    description: 'Quyền đặt lại mật khẩu hoặc PIN rút tiền hết hạn sau số phút này.',
    unit: 'phút',
  },
  EMAIL_OUTBOX_MAX_ATTEMPTS: {
    label: 'Số lần gửi email tối đa',
    description: 'Một email giao dịch được thử gửi tối đa số lần này trước khi đánh dấu thất bại.',
    unit: 'lần',
  },
  EMAIL_OUTBOX_TICK_MS: {
    label: 'Chu kỳ xử lý hàng đợi email',
    description: 'Khoảng thời gian giữa hai lần tiến trình kiểm tra hàng đợi email.',
    unit: 'mili giây',
  },
  SKILL_RATING_ENABLED: {
    label: 'Cập nhật trình độ từ kết quả giải',
    description: 'Tự động tính điểm và xét cấp trình độ từ kết quả các giải chuyên nghiệp đã hoàn tất.',
    booleanLabels: { true: 'Bật cập nhật trình độ', false: 'Tắt cập nhật trình độ' },
  },
  SKILL_RATING_K: {
    label: 'Hệ số thay đổi điểm sau xác nhận',
    description: 'Mức độ tăng hoặc giảm điểm sau mỗi trận khi đã đủ số trận xác nhận. Hệ số càng lớn, điểm thay đổi càng mạnh.',
  },
  SKILL_RATING_K_TENTATIVE: {
    label: 'Hệ số thay đổi điểm khi còn tạm thời',
    description: 'Mức độ tăng hoặc giảm điểm trong những trận đầu, khi người chơi chưa đủ số trận xác nhận trình độ.',
  },
  SKILL_RATING_TENTATIVE_MATCHES: {
    label: 'Số trận để xác nhận trình độ',
    description: 'Số trận được tính điểm cần có để hết giai đoạn trình độ tạm thời. Trạng thái được xét ở cuối giải.',
    unit: 'trận',
  },
  SKILL_RATING_SCALE_D: {
    label: 'Thang chênh lệch điểm dự đoán',
    description: 'Dùng chênh lệch điểm hai bên để dự đoán khả năng thắng. Giá trị càng nhỏ, chênh lệch điểm càng ảnh hưởng mạnh đến dự đoán.',
    unit: 'điểm',
  },
  SKILL_RATING_HYSTERESIS: {
    label: 'Khoảng đệm lên và xuống cấp',
    description: 'Khoảng điểm vượt qua ranh giới để lên hoặc xuống cấp, tránh đổi cấp liên tục khi điểm gần ranh giới.',
    unit: 'điểm',
  },
  SKILL_RATING_DOUBLES_FACTOR_PERCENT: {
    label: 'Hệ số thay đổi điểm đánh đôi',
    description: 'Tỷ lệ thay đổi điểm đánh đôi so với đánh đơn trong cùng điều kiện. Ví dụ: 80% nghĩa là mức tăng hoặc giảm bằng 80% đánh đơn.',
    unit: '%',
  },
  PLAYER_SKILL_ADJUSTMENT_ENABLED: {
    label: 'Tự động điều chỉnh trình độ',
    description: 'Bật hoặc tắt việc tự động điều chỉnh trình độ từ các đánh giá gần đây.',
    booleanLabels: { true: 'Bật tự động điều chỉnh', false: 'Tắt tự động điều chỉnh' },
  },
  PLAYER_SKILL_ADJUSTMENT_MIN_RATINGS: {
    label: 'Số đánh giá tối thiểu (cũ)',
    description: 'Số đánh giá gần đây tối thiểu trước khi xét điều chỉnh trình độ.',
    unit: 'đánh giá',
  },
  PLAYER_SKILL_ADJUSTMENT_MIN_MATCHES: {
    label: 'Số trận tối thiểu để xét điều chỉnh',
    description: 'Số trận gần đây tối thiểu trước khi xét điều chỉnh trình độ.',
    unit: 'trận',
  },
  PLAYER_SKILL_ADJUSTMENT_THRESHOLD: {
    label: 'Khoảng cách trình độ tối thiểu',
    description: 'Chênh lệch trình độ tối thiểu để kích hoạt điều chỉnh.',
    unit: 'bậc',
  },
  PLAYER_SKILL_ADJUSTMENT_COOLDOWN_DAYS: {
    label: 'Thời gian chờ giữa 2 lần điều chỉnh',
    description: 'Số ngày tối thiểu giữa hai lần điều chỉnh trình độ của cùng người chơi.',
    unit: 'ngày',
  },
  MATCHMAKING_ENABLED: {
    label: 'Bật tìm kèo',
    description: 'Bật hoặc tắt chức năng tìm kèo, ghép trận.',
    booleanLabels: { true: 'Cho phép tìm kèo', false: 'Tắt tìm kèo' },
  },
  MATCHMAKING_REQUEST_EXPIRATION_MINUTES: {
    label: 'Hạn bài tìm kèo (cũ)',
    description: 'Bài tìm kèo hết hạn sau số phút này. Cấu hình cũ, sẽ được thay thế.',
    unit: 'phút',
  },
  MATCHMAKING_MIN_LEAD_TIME_MINUTES: {
    label: 'Thời gian tối thiểu trước giờ bắt đầu',
    description: 'Bài tìm kèo phải được tạo trước giờ bắt đầu ít nhất số phút này.',
    unit: 'phút',
  },
  MATCHMAKING_MATCH_DURATION_MINUTES: {
    label: 'Thời lượng trận mặc định',
    description: 'Thời lượng mặc định khi tạo trận từ kèo.',
    unit: 'phút',
  },
  MATCHMAKING_APPLICATION_TIMEOUT_MINUTES: {
    label: 'Hạn xử lý đơn tham gia',
    description: 'Đơn xin tham gia kèo hết hạn sau số phút này.',
    unit: 'phút',
  },
  MATCHMAKING_INVITATION_TIMEOUT_MINUTES: {
    label: 'Hạn phản hồi lời mời',
    description: 'Lời mời tham gia kèo hết hạn sau số phút này.',
    unit: 'phút',
  },
  MATCHMAKING_GROUP_MIN_SLOTS: {
    label: 'Số chỗ tối thiểu của kèo nhóm',
    description: 'Kèo nhóm phải có ít nhất số chỗ này.',
    unit: 'chỗ',
  },
  MATCHMAKING_GROUP_MAX_SLOTS: {
    label: 'Số chỗ tối đa của kèo nhóm',
    description: 'Kèo nhóm không được vượt quá số chỗ này.',
    unit: 'chỗ',
  },
  MATCHMAKING_MAX_OPEN_POSTS_PER_PLAYER: {
    label: 'Số kèo mở tối đa mỗi người',
    description: 'Mỗi người chỉ được mở tối đa số kèo này cùng lúc.',
    unit: 'kèo',
  },
  SOCIAL_COMMENT_PREVIEW_LIMIT: {
    label: 'Số bình luận tối đa hiển thị dưới bài viết',
    description: 'Chỉ tính bình luận gốc trên bảng tin, không bao gồm các phản hồi. Mặc định 3.',
    unit: 'bình luận',
  },
  SOCIAL_COMMENT_REPLIES_EXPANDED: {
    label: 'Các phản hồi bình luận',
    description: 'Trạng thái mặc định của các phản hồi trong danh sách tất cả bình luận.',
    booleanLabels: { true: 'Hiện phản hồi', false: 'Ẩn phản hồi' },
  },
  SOCIAL_FEED_ENABLED: {
    label: 'Bật bảng tin cộng đồng',
    description: 'Bật hoặc tắt bài đăng, cảm xúc và bình luận trên bảng tin.',
    booleanLabels: { true: 'Cho phép đăng bài', false: 'Tắt bảng tin' },
  },
  SOCIAL_FREE_POSTS_PER_DAY: {
    label: 'Số bài miễn phí mỗi ngày',
    description: 'Số bài mỗi người chơi được đăng miễn phí trong một ngày.',
    unit: 'bài/ngày',
  },
  SOCIAL_COMMENTS_PER_MINUTE: {
    label: 'Số bình luận mỗi phút',
    description: 'Giới hạn số bình luận mỗi người chơi gửi trong một phút.',
    unit: 'bình luận/phút',
  },
  MESSAGING_ENABLED: {
    label: 'Bật tin nhắn',
    description: 'Bật hoặc tắt chức năng trò chuyện.',
    booleanLabels: { true: 'Cho phép nhắn tin', false: 'Tắt tin nhắn' },
  },
  MESSAGING_GROUP_MAX_MEMBERS: {
    label: 'Số thành viên tối đa của nhóm',
    description: 'Một nhóm trò chuyện không được vượt quá số thành viên này.',
    unit: 'thành viên',
  },
  MESSAGING_NEW_DIRECT_CONVERSATIONS_PER_DAY: {
    label: 'Số cuộc trò chuyện mới mỗi ngày',
    description: 'Số cuộc trò chuyện 1-1 mới mỗi người được tạo trong một ngày.',
    unit: 'cuộc/ngày',
  },
  MESSAGING_MESSAGES_PER_MINUTE: {
    label: 'Số tin nhắn mỗi phút',
    description: 'Giới hạn số tin nhắn mỗi người gửi trong một phút.',
    unit: 'tin/phút',
  },
};

function humanizeKey(key: string): string {
  return key
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .join(' ');
}

export function getConfigUiMeta(item: ConfigItem): ConfigUiMeta {
  const meta = CONFIG_UI_META[item.configKey];
  if (meta) return meta;
  return {
    label: humanizeKey(item.configKey),
    description: item.description,
    booleanLabels: { true: 'Bật', false: 'Tắt' },
  };
}
