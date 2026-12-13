/**
 * Dán toàn bộ file vào Code.gs tại script.google.com.
 * Chạy taoFeedbackSauCaiTien để tạo bản nháp, xem link trong Execution log.
 * Nguồn: docs/research/bo-cau-hoi-feedback-sau-trai-nghiem.md.
 * Giữ nguyên nội dung, đáp án và thứ tự; S01–S10 gộp thành bảng SUS.
 * Dùng dự án riêng hoặc thay toàn bộ Code.gs; không sửa form vòng trước.
 * Trước phát hành: kiểm tra mô tả điều kiện đặt sân/ví theo môi trường thực nghiệm.
 */
function taoFeedbackSauCaiTien() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const props = PropertiesService.getScriptProperties();
    const savedId = props.getProperty('SMASHPRO_FEEDBACK_AFTER_V2_GRID_FORM_ID');
    if (savedId) {
      const existing = FormApp.openById(savedId);
      hienThiLienKetSauCaiTien_(existing);
      if (props.getProperty('SMASHPRO_FEEDBACK_AFTER_V2_GRID_STATUS') !== 'COMPLETE') {
        throw new Error('Lần tạo trước chưa hoàn tất. Form dở dang ở link trên. Để tạo lại, dùng dự án Apps Script mới; script không tự xóa hoặc sửa form cũ.');
      }
      return existing.getEditUrl();
    }

    const form = FormApp.create('Đánh giá trải nghiệm nền tảng cầu lông — Sau cải tiến', false);
    props.setProperty('SMASHPRO_FEEDBACK_AFTER_V2_GRID_FORM_ID', form.getId());
    props.setProperty('SMASHPRO_FEEDBACK_AFTER_V2_GRID_STATUS', 'BUILDING');
    console.log('Đã tạo bản nháp: ' + form.getEditUrl());
    form.setDescription(FEEDBACK_AFTER_DESCRIPTION)
      .setCollectEmail(false)
      .setLimitOneResponsePerUser(false)
      .setProgressBar(true)
      .setShuffleQuestions(false)
      .setPublishingSummary(false)
      .setConfirmationMessage('Cảm ơn bạn đã dành thời gian! Phản hồi của bạn giúp nhóm đánh giá phiên bản sau cải tiến và xác định những vấn đề còn lại.');

    const pages = {};
    const questions = {};
    FEEDBACK_AFTER_SECTIONS.forEach(function (section, index) {
      if (index === 0) {
        form.addSectionHeaderItem().setTitle(section.title);
      } else {
        pages[index] = form.addPageBreakItem().setTitle(section.title);
        if (section.description) pages[index].setHelpText(section.description);
      }
      section.questions.forEach(function (q) {
        questions[q.id] = themCauHoiSauCaiTien_(form, q);
      });
    });

    props.setProperty('SMASHPRO_FEEDBACK_AFTER_V2_GRID_STATUS', 'COMPLETE');
    hienThiLienKetSauCaiTien_(form);
    console.log('Hoàn tất: 11 câu phản hồi và 1 bảng SUS 10 dòng, 4 phần. Mở link chỉnh sửa, xem trước và Xuất bản để nhận phản hồi.');
    return form.getEditUrl();
  } finally {
    lock.releaseLock();
  }
}

function themCauHoiSauCaiTien_(form, q) {
  const methods = {
    text: 'addTextItem', paragraph: 'addParagraphTextItem',
    choice: 'addMultipleChoiceItem', checkbox: 'addCheckboxItem',
    list: 'addListItem', grid: 'addGridItem', scale: 'addScaleItem'
  };
  if (!methods[q.type]) throw new Error('Kiểu câu hỏi không hỗ trợ: ' + q.type);
  const item = form[methods[q.type]]();
  item.setTitle(q.id + '. ' + q.title).setRequired(q.required);
  if (q.help) item.setHelpText(q.help);
  if (q.options) item.setChoiceValues(q.options);
  if (q.other) item.showOtherOption(true);
  if (q.type === 'grid') item.setRows(q.rows).setColumns(q.columns);
  if (q.type === 'scale') item.setBounds(1, 5).setLabels(q.labels[0], q.labels[1]);
  if (q.maxChoices) {
    item.setValidation(FormApp.createCheckboxValidation()
      .requireSelectAtMost(q.maxChoices)
      .setHelpText('Vui lòng chọn tối đa ' + q.maxChoices + ' đáp án.')
      .build());
  }
  return item;
}

function hienThiLienKetSauCaiTien_(form) {
  console.log('Link chỉnh sửa: ' + form.getEditUrl());
  console.log('Link trả lời (dùng sau khi xuất bản): ' + form.getPublishedUrl());
}

const FEEDBACK_AFTER_DESCRIPTION = "Link trải nghiệm nền tảng: https://smashpro.cloud/\n\nVui lòng truy cập và trực tiếp trải nghiệm nền tảng trước khi trả lời khảo sát.\n\nCảm ơn bạn đã trải nghiệm nền tảng cầu lông của nhóm. Đây là khảo sát sau cải tiến, ghi nhận mức độ dễ sử dụng, khó khăn và đề xuất của bạn đối với phiên bản hiện tại sau trải nghiệm vừa thực hiện. Vui lòng trả lời theo cảm nhận thực tế; phản hồi chưa hài lòng cũng rất hữu ích. Việc tham gia là tự nguyện và bạn có thể dừng trước khi gửi. Nhóm sử dụng câu trả lời để cải tiến sản phẩm và tổng hợp trong báo cáo đồ án, không công bố danh tính. Vui lòng không ghi mật khẩu, thông tin ngân hàng hoặc dữ liệu cá nhân trong phần góp ý. Thời gian trả lời dự kiến 5–7 phút; nhóm sẽ kiểm tra lại thời lượng khi chạy thử.\n\nHiện trạng chức năng đặt sân: Thông tin sân và lịch đặt hiện tại là dữ liệu mẫu (seed) phục vụ trải nghiệm, chưa phải dữ liệu đặt sân thực tế. Bạn chưa thể thao tác nạp/rút ví. Nếu muốn trải nghiệm đầy đủ luồng đặt sân và thanh toán, bạn có thể liên hệ admin để được cấp số dư ví dùng thử. Khi trả lời khảo sát, vui lòng chỉ đánh giá những bước bạn đã trực tiếp trải nghiệm.";

const FEEDBACK_AFTER_SECTIONS = [
  {
    "title": "Phần A — Bối cảnh sử dụng",
    "questions": [
      {
        "id": "C01",
        "title": "Bạn vừa trải nghiệm chủ yếu dưới góc nhìn nào?",
        "required": true,
        "type": "choice",
        "options": [
          "Người chơi cầu lông.",
          "Người trực tiếp quản lý hoặc kinh doanh sân cầu lông.",
          "Người tổ chức giải cầu lông.",
          "Quản trị viên nền tảng."
        ],
        "help": "Chọn góc nhìn chính của phiên vừa thực hiện. Người tổ chức giải là người chơi có quyền tổ chức trong giải của mình."
      },
      {
        "id": "C02",
        "title": "Trong thực tế, bạn có trải nghiệm nào sau đây?",
        "required": true,
        "type": "checkbox",
        "options": [
          "Chơi cầu lông trong 3 tháng gần đây.",
          "Trực tiếp quản lý hoặc kinh doanh sân cầu lông.",
          "Đã tổ chức hoặc tham gia ban tổ chức giải cầu lông.",
          "Có công việc quản trị hoặc vận hành nền tảng này.",
          "Chưa có các trải nghiệm trên. Chỉ chọn mục này nếu không chọn mục khác."
        ]
      },
      {
        "id": "C03",
        "title": "Bạn sử dụng thiết bị nào trong phiên vừa rồi?",
        "required": true,
        "type": "choice",
        "options": [
          "Điện thoại.",
          "Máy tính bảng.",
          "Máy tính xách tay hoặc máy tính để bàn.",
          "Nhiều loại thiết bị."
        ]
      },
      {
        "id": "C04",
        "title": "Bạn đã trực tiếp thao tác những nhóm chức năng nào trong phiên vừa rồi?",
        "required": true,
        "type": "checkbox",
        "options": [
          "Đăng ký, đăng nhập hoặc cập nhật hồ sơ/trình độ ban đầu.",
          "Tìm sân, xem giá và lịch trống.",
          "Đặt sân, thanh toán hoặc xem lịch sử/hủy đặt sân.",
          "Tìm kèo, xin tham gia, tạo hoặc quản lý kèo.",
          "Nhắn tin, xem thông báo hoặc sử dụng bảng tin cộng đồng.",
          "Tìm giải, đăng ký hoặc theo dõi lịch/kết quả giải.",
          "Tạo và quản lý giải, sơ đồ đấu hoặc lịch thi đấu.",
          "Quản lý sân, giá, lịch sân hoặc doanh thu.",
          "Quản trị người dùng, nội dung, tài chính hoặc cấu hình.",
          "Tôi chỉ xem người khác thao tác, chưa trực tiếp sử dụng. Chỉ chọn mục này nếu không chọn mục khác."
        ],
        "help": "Chỉ chọn chức năng bạn đã tự thao tác; không cần đã hoàn thành thành công. Nếu chỉ xem demo, bạn có thể dừng khảo sát; nhóm không đưa phản hồi này vào mẫu đánh giá sau sử dụng."
      }
    ]
  },
  {
    "title": "Phần B — Kết quả tác vụ và khó khăn",
    "questions": [
      {
        "id": "C05",
        "title": "Với từng tác vụ được giao, kết quả của bạn là gì?",
        "required": true,
        "type": "grid",
        "rows": [
          "T01 — Tìm sân theo điều kiện, xác định giờ trống và giá.",
          "T02 — Đặt sân và kiểm tra xác nhận trong lịch sử.",
          "T03 — Tìm kèo và gửi yêu cầu tham gia.",
          "T04 — Tạo kèo, xử lý yêu cầu và chốt danh sách.",
          "T05 — Gửi tin nhắn và tìm lại thông tin trao đổi.",
          "T06 — Tìm giải và hoàn tất đăng ký theo kịch bản.",
          "T07 — Xem lịch, sơ đồ đấu và kết quả giải.",
          "T08 — Tạo giải, sinh sơ đồ và xếp lịch thi đấu.",
          "T09 — Cập nhật giá hoặc lịch sân và kiểm tra kết quả.",
          "T10 — Tra cứu lượt đặt hoặc doanh thu của sân."
        ],
        "columns": [
          "Hoàn thành không cần hỗ trợ",
          "Hoàn thành có hỗ trợ",
          "Không hoàn thành",
          "Không được giao tác vụ này"
        ],
        "help": "Chọn “Không được giao tác vụ này” cho các dòng ngoài phiên của bạn, kể cả các tác vụ quản lý sân hoặc tổ chức giải mà bạn không được giao. Không chọn hoàn thành cho tác vụ bạn chỉ xem người khác thực hiện. “Có hỗ trợ” nghĩa là cần người điều phối chỉ vị trí hoặc hướng dẫn cách làm."
      },
      {
        "id": "C06",
        "title": "Trong phiên vừa rồi, bạn gặp những khó khăn nào?",
        "required": true,
        "type": "checkbox",
        "options": [
          "Không biết bắt đầu từ đâu hoặc tìm chức năng ở đâu.",
          "Không hiểu một số từ ngữ, biểu tượng hoặc thông báo.",
          "Khó nhập thông tin hoặc sửa dữ liệu đã nhập.",
          "Chưa rõ trạng thái thao tác đã thành công hay chưa.",
          "Chưa rõ giá, số tiền thanh toán hoặc chính sách liên quan.",
          "Phải chờ lâu hoặc thao tác bị gián đoạn.",
          "Giao diện khó nhìn hoặc khó thao tác trên thiết bị đang dùng.",
          "Gặp lỗi khiến không thể tiếp tục.",
          "Không gặp khó khăn đáng kể. Chỉ chọn mục này nếu không chọn mục khác."
        ],
        "other": true
      },
      {
        "id": "C07",
        "title": "Nếu gặp khó khăn hoặc lỗi, hãy mô tả tình huống cụ thể.",
        "required": false,
        "type": "paragraph",
        "help": "Bạn đang làm gì? Tại bước nào? Bạn mong điều gì xảy ra và thực tế đã xảy ra điều gì? Nếu nhớ, ghi mã tác vụ ở C05. Không ghi thông tin cá nhân."
      }
    ]
  },
  {
    "title": "Phần C — Mức độ dễ sử dụng (SUS)",
    "questions": [
      {
        "id": "SUS",
        "title": "Mức độ đồng ý với các nhận định sau",
        "required": true,
        "type": "grid",
        "rows": [
          "S01. Tôi nghĩ mình muốn sử dụng nền tảng này thường xuyên.",
          "S02. Tôi thấy nền tảng này phức tạp một cách không cần thiết.",
          "S03. Tôi nghĩ nền tảng này dễ sử dụng.",
          "S04. Tôi nghĩ mình cần sự hỗ trợ của người có chuyên môn kỹ thuật để sử dụng nền tảng này.",
          "S05. Tôi thấy các chức năng khác nhau của nền tảng này được tích hợp tốt với nhau.",
          "S06. Tôi nghĩ nền tảng này có quá nhiều điểm thiếu nhất quán.",
          "S07. Tôi hình dung rằng phần lớn mọi người sẽ học cách sử dụng nền tảng này rất nhanh.",
          "S08. Tôi thấy nền tảng này rất rườm rà khi sử dụng.",
          "S09. Tôi cảm thấy rất tự tin khi sử dụng nền tảng này.",
          "S10. Tôi cần học nhiều thứ trước khi có thể bắt đầu sử dụng nền tảng này."
        ],
        "columns": [
          "1 — Hoàn toàn không đồng ý.",
          "2 — Không đồng ý.",
          "3 — Trung lập.",
          "4 — Đồng ý.",
          "5 — Hoàn toàn đồng ý."
        ],
        "help": "Chọn một mức cho mỗi dòng. Có thể chọn cùng một mức ở nhiều dòng. Đọc từng nhận định và trả lời theo trải nghiệm thực tế."
      }
    ],
    "description": "Hãy đánh giá toàn bộ nền tảng dựa trên phiên bạn vừa trực tiếp sử dụng. Chọn một mức cho mỗi nhận định, kể cả khi bạn chưa hoàn thành tất cả tác vụ. Đọc riêng từng nhận định vì có cả nhận định tích cực và tiêu cực; trả lời theo trải nghiệm thực tế của bạn."
  },
  {
    "title": "Phần D — Đánh giá phiên bản hiện tại và ưu tiên cải tiến",
    "questions": [
      {
        "id": "C08",
        "title": "Nhìn chung, bạn hài lòng thế nào với trải nghiệm vừa rồi?",
        "required": true,
        "type": "choice",
        "options": [
          "1 — Rất không hài lòng.",
          "2 — Không hài lòng.",
          "3 — Bình thường.",
          "4 — Hài lòng.",
          "5 — Rất hài lòng."
        ]
      },
      {
        "id": "C09",
        "title": "Điều gì trong trải nghiệm vừa rồi hữu ích nhất với bạn?",
        "required": false,
        "type": "paragraph",
        "help": "Bạn có thể ghi một chức năng, một bước thao tác hoặc “Chưa thấy điểm hữu ích”."
      },
      {
        "id": "C10",
        "title": "Với phiên bản vừa trải nghiệm, điều gì cần được cải tiến trước tiên để bạn sử dụng thuận tiện hơn?",
        "required": true,
        "type": "paragraph",
        "help": "Nêu vấn đề và thay đổi bạn mong muốn. Có thể ghi “Chưa có đề xuất” nếu bạn chưa nghĩ ra."
      },
      {
        "id": "C11",
        "title": "Với tình trạng hiện tại, bạn có muốn tiếp tục sử dụng nền tảng khi có nhu cầu phù hợp không?",
        "required": true,
        "type": "choice",
        "options": [
          "Chắc chắn không.",
          "Có lẽ không.",
          "Chưa quyết định.",
          "Có lẽ có.",
          "Chắc chắn có."
        ]
      }
    ]
  }
];
