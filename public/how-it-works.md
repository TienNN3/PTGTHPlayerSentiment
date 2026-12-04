# PTG TH Player Feedback · Cách hoạt động

Tài liệu này mô tả mục tiêu, nguồn dữ liệu, quy tắc và cách cập nhật dashboard. Người hoặc AI tiếp tục dự án nên đọc hết trước khi sửa dữ liệu hay giao diện.

- Dashboard: https://tiennn3.github.io/PTGTHPlayerSentiment/
- Tài liệu này (bản thô cho AI đọc): https://tiennn3.github.io/PTGTHPlayerSentiment/how-it-works.md
- Repository: https://github.com/TienNN3/PTGTHPlayerSentiment (branch `main`, deploy tự động bằng GitHub Actions → GitHub Pages)

## 1. Mục tiêu

Giúp người vận hành Play Together VNG Thái Lan mỗi ngày nắm nhanh:

- Hôm qua, 7 ngày hoặc 30 ngày qua có bao nhiêu phản hồi, xu hướng chung ra sao.
- Người chơi đang làm gì (hỏi, chia sẻ, tham gia sự kiện, báo lỗi, mua bán…) và nhắc tới từ khoá nào nhiều nhất, theo từng ngày.
- Người chơi thích gì, chưa hài lòng gì, có lỗi / crash / vấn đề tài khoản nào cần xử lý.
- Mỗi group, fanpage, kênh YouTube, store đóng góp bao nhiêu phản hồi.
- Đọc bản dịch tiếng Việt trước, nguyên văn tiếng Thái sau, luôn có link nguồn.

Ngôn ngữ giao diện: tiếng Việt trực tiếp, không hàn lâm, không dùng chỉ số tổng hợp khó hiểu (chỉ nói "chủ yếu tích cực / tiêu cực / trung tính", "điểm cần chú ý").

## 2. Nguồn dữ liệu và phạm vi

Danh sách nguồn và trạng thái thu thập nằm ở `public/data/sources.json`. Tab **Theo nguồn** luôn hiện đủ các nguồn này, kể cả nguồn chưa có dữ liệu, để phân biệt "0 phản hồi" với "chưa thu thập".

| Nguồn | Lấy gì |
|---|---|
| Facebook Group (Thái) | Cả bài đăng và bình luận hiển thị sẵn dưới bài: thảo luận, khoe ảnh, tham gia sự kiện, rao bán, trao đổi. Không mở hết từng chuỗi bình luận. |
| Facebook Fanpage Thái (`playtogetherthailandofficial`) | Chỉ bình luận của người dùng. Không tính bài đăng chính thức. Không dùng fanpage global `PlayTogetherGame`. |
| YouTube | Chỉ video tiếng Thái (tiêu đề hoặc mô tả có chữ Thái). Mỗi video của creator/người chơi tính là 1 phản hồi, cộng bình luận của người xem. Video của kênh chính thức `Play Together VNG TH` chỉ lấy bình luận. Bỏ bình luận của chủ kênh, bình luận chỉ có link/lời chào/quảng bá. |
| TikTok | Video tiếng Thái của creator nói về Play Together (tìm bằng từ khoá tiếng Thái + quét kênh creator và `@playtogetherth.official`), mỗi video là 1 phản hồi, cộng bình luận **tiếng Thái** của người xem. Video kênh chính thức chỉ lấy bình luận. Bỏ bình luận của chủ kênh, bình luận chỉ có emoji/lời chào, và **bình luận của người xem Việt Nam** (TikTok đẩy video kênh Thái cho người Việt; 94/112 bình luận ngày 14/10 là tiếng Việt). Trang tìm kiếm TikTok có CAPTCHA: người dùng tự giải, AI không giải. Ngày đăng lấy từ ID video/bình luận. |
| Google Play, App Store | Review có nội dung (Sensor Tower export), chỉ lấy review quốc gia **TH**. Review cũ (đến 09/2026) là app Global (HAEGIN); từ 14/10/2026 nhập thêm review app **Play Together VNG** (Google Play từ 06/2026, App Store từ 07/2026). Mỗi review ghi rõ app (`app_name` hoặc link store) và được dịch đầy đủ. |
| LINE OpenChat Play Together Thailand | Tin nhắn người chơi trong nhóm LINE OpenChat. Người dùng xuất file `.txt` và gửi vài ngày một lần, nhập bằng `scripts/parse-line.mjs`. Bỏ tin hệ thống, sticker, ảnh, lời chào; tên đã che; không có link tới từng tin. |
| Rating Sensor Tower | Snapshot điểm tích lũy và điểm lượt mới, **tách riêng app Play Together VNG và app Global (HAEGIN)**, không gộp. App VNG có snapshot **theo ngày** (`granularity: "day"`; Google Play từ 13/04/2026, App Store từ 04/07/2026, cập nhật đến 17/10/2026); app Global và dữ liệu VNG cũ hơn là snapshot **tuần** (`granularity: "week"`, ghi vào thứ Hai, cộng dồn cả tuần). Biểu đồ gộp thành tuần; kỳ chưa có số liệu thì dùng 7 ngày gần nhất. Ngày theo ngày lịch trong export Sensor Tower. Rating không tính vào số phản hồi. |

Trạng thái nguồn: `full` (đủ 30 ngày), `partial` (một phần), `pending` (group riêng tư chờ duyệt), `not_collected`, `inactive` (không có bài mới), `youtube`, `tiktok`, `store`.

## 3. Quy tắc dữ liệu (bắt buộc)

1. Không ghi đè hoặc xoá phản hồi đã có. Mọi lần import phải đối chiếu số mục trước/sau; id cũ phải còn đủ và bản dịch cũ giữ nguyên.
2. Che tên tác giả/kênh dạng `X***`. Xoá số điện thoại, LINE ID, email, tên người được tag. Không lưu cookie, token, dữ liệu cá nhân vào repo.
3. Nội dung không xác định được ngày đăng (`date_basis=observed_at`) được tách riêng, **không** cộng vào thống kê theo ngày; chỉ xem được trong Danh sách phản hồi khi bật tùy chọn.
4. Mọi số liệu, nhận định tính lại theo đúng khoảng thời gian đang chọn và so với kỳ liền trước cùng số ngày. Khi xem 1 ngày, biểu đồ vẫn hiện 30 ngày trước đó làm bối cảnh.
5. Kỳ trước dưới 10 phản hồi → so sánh bằng số tuyệt đối. Chênh lệch ≥ 5 lần → ghi chú "có thể do phạm vi thu thập khác nhau".
6. `ค้างคาว` là **con dơi**, không phải lỗi treo game (có regression test).
7. Ngày giờ quy về Asia/Bangkok (UTC+7). Bình luận YouTube cũ chỉ có ngày gần đúng (`date_precision=approximate`).

## 4. Phân loại mỗi phản hồi

Mỗi mục có các trường:

- `sentiment`: `Positive` (tích cực), `Negative` (tiêu cực), `Neutral` (trung tính), `Mixed` (đan xen). Rao bán, hỏi thông thường = trung tính.
- `intent` (loại nội dung, người chơi đang làm gì): `question` Hỏi / cần hỗ trợ · `answer` Trả lời / hướng dẫn · `share` Chia sẻ / khoe thành quả · `event_entry` Tham gia sự kiện · `bug` Báo lỗi / bug · `performance` Crash / lag / hiệu năng · `account` Tài khoản / đăng nhập · `complaint` Phàn nàn · `suggestion` Góp ý / đề xuất · `praise` Khen / thích · `trade` Mua bán / trao đổi · `social` Tìm bạn / giao lưu · `chat` Trò chuyện chung.
- `keywords`: 1–4 từ khoá tiếng Việt, viết thường, ưu tiên bộ từ khoá chuẩn (câu cá, cá hiếm, trồng trọt, rau khổng lồ, nhân sâm, thú cưng, trang phục, bộ sưu tập thẻ, sự kiện, halloween, đảo kaia, cập nhật mới, code quà tặng, vvip pass, gacha, kim cương, nạp tiền, giá vật phẩm, chuyển tài khoản vng, đăng nhập, mất dữ liệu, văng game, lag, kẹt nhân vật, mua bán vật phẩm, cày thuê, đổi thời tiết, tìm bạn, quảng cáo…). Các cách viết khác nhau được gộp trong `scripts/apply-labels.mjs`.
- `summary_vn`: 1 câu ngắn mô tả người chơi nói/làm gì.
- `label_method=ai_review`, `needs_review=true`: nhãn do AI gán theo hướng dẫn cố định, cần rà soát. Cảm xúc trước khi rà lại giữ ở `sentiment_rule`.
- Trường cũ vẫn giữ: `theme`, `topic`, `activity_type` (nhãn theo luật từ khoá), `content_kind` (post/comment/review/video).

"Người chơi thích gì / chưa hài lòng" xếp hạng theo từ khoá và không tính `trade` (mua bán). "Cần xử lý" gồm cảnh báo P0/P1 trong dữ liệu và các nhóm `bug`, `performance`, `account`, `complaint`, kèm gợi ý từ `public/data/facebook-insights.json`.

## 4b. Quy tắc dịch Thái → Việt

Bản dịch phải đọc một lần là hiểu, đúng ngữ cảnh game. Không dịch từng chữ kiểu Google Translate. Hướng dẫn đầy đủ và bảng thuật ngữ: `docs/translation-guide.md` trong repository.

- Dịch theo ý, câu tự nhiên như người chơi Việt nói chuyện trong group game; giữ giọng điệu (than, đùa, hỏi gấp), không thêm thông tin.
- Dựa vào ngữ cảnh: nguồn (group mua bán thì đa số là rao bán), loại nội dung, câu tóm tắt để hiểu đúng câu ngắn, câu cụt.
- Bỏ từ đệm lịch sự (ครับ/ค่ะ/นะ/งับ) hoặc đổi thành "ạ/nhé/nha"; `555` = "haha".
- Giữ nguyên `[redacted]`, giá ghi "10 baht", số lượng, tên riêng tiếng Anh (Golden Chain, VVIP Pass, Halloween, Kaia). Danh sách rao bán giữ dạng liệt kê gọn.
- Không chắc nghĩa từ lóng: dịch theo cách hiểu hợp lý nhất trong game; thật sự không rõ thì thêm "(?)".
- Review store dịch đầy đủ (không tóm tắt).
- Thuật ngữ hay gặp: โสม = nhân sâm (น้ำค้าง sương, แสงจันทร์ ánh trăng, ออโรร่า cực quang); ติดสถานะ = có hiệu ứng đặc biệt; รับฟาร์ม / รับขุด = nhận cày thuê; คิวว่าง = còn nhận đơn; ทัก = nhắn tin; บริการกดสภาพอากาศ = dịch vụ đổi thời tiết; เงินฟาร์ม = tiền nông trại; ทอง = vàng; เพชร = kim cương; กาชา / สุ่ม = gacha / quay; ย้ายข้อมูล / ย้ายไอดี = chuyển dữ liệu / tài khoản sang VNG; บัค = lỗi; หลุด / เด้ง = văng game; แลค = lag; ค้าง = đơ (chỉ khi nói về game) — **ค้างคาว = con dơi**; เวล = level; ไอดี = tài khoản.
- Bản dịch theo ngữ cảnh có `translation_method=ai_contextual`; bản dịch máy cũ được giữ ở `text_vn_machine` để đối chiếu. Áp bản dịch mới bằng `node scripts/apply-translations.mjs <file.json>`.

## 4c. Đa ngôn ngữ VI / EN / TH

- Nút **VI | EN | TH** ở góc trên (cạnh nút ?) đổi toàn bộ dashboard giữa tiếng Việt, tiếng Anh và tiếng Thái; lựa chọn được nhớ trong trình duyệt, có thể mở thẳng bằng `?lang=en`.
- Tiếng Việt luôn là bản gốc, không bị ghi đè. Bản tiếng Anh của phản hồi nằm ở trường riêng `text_en` / `summary_en`; thiếu thì giao diện EN hiển thị tiếng Việt. Nguyên văn tiếng Thái giữ nguyên ở cả hai chế độ.
- Chữ giao diện tiếng Anh nằm trong `public/i18n/en.json`: `ui` là chuỗi giao diện (số được thay bằng `{0}`, `{1}`…; thuật ngữ dữ liệu bằng `{t0}`…), `terms` là từ khoá, chủ đề, tên nguồn. Chuỗi chưa có bản dịch sẽ hiện tiếng Việt; khi đang ở chế độ EN có thể xem danh sách thiếu bằng `window.__i18n.miss` trong console.
- Phong cách tiếng Anh: dễ hiểu, không hàn lâm. Hướng dẫn này có bản tiếng Anh ở `public/how-it-works.en.md`.
- Khi thêm phản hồi mới: dịch thêm sang tiếng Anh và áp bằng `node scripts/apply-english.mjs <file.json>` (định dạng `{ "<id>": { "text": "...", "summary": "..." } }`); từ khoá mới thì bổ sung vào `terms` trong `en.json`.

- **Chế độ TH**: giao diện lấy từ `public/i18n/th.json` (thiếu chuỗi nào thì dùng bản tiếng Anh). Nội dung phản hồi hiện **nguyên văn tiếng Thái lấy từ nguồn thu thập** (`text_th`, không dịch ngược), có dòng ghi chú "ข้อความต้นฉบับจาก <nguồn> · ไม่ได้แปล"; không hiện câu tóm tắt tiếng Việt. Hướng dẫn này có bản tiếng Thái `public/how-it-works.th.md`. Khi thêm chuỗi giao diện mới, thêm bản dịch vào cả `en.json` và `th.json`.

## 4d. Bối cảnh game và phạm vi hỗ trợ

- AI phân loại theo `docs/game-context.md`. Đây là nơi ghi các sự thật về game do đội vận hành bổ sung dần để kết quả ngày càng sát với game.
- **Game không phát hành APK** (chỉ có trên Google Play và App Store). Bài báo lỗi khi cài APK hoặc bản tải từ trang không chính thống vẫn được lưu, nhưng có `out_of_scope: "unofficial_apk"`. Dashboard gắn nhãn "Ngoài phạm vi: APK không chính thống" và **không tính** các bài này vào "Cần xử lý" / "Phản hồi cần xem".
- Đánh dấu hoặc bỏ đánh dấu tay: `node scripts/set-scope.mjs unofficial_apk <id>` / `node scripts/set-scope.mjs clear <id>`. Quy tắc mới thì thêm vào `docs/game-context.md` và `RULES` trong `scripts/set-scope.mjs`.

## 5. Giao diện

- **Tổng quan** (chỉ số chính trên cùng, xu hướng ở giữa, chi tiết ở dưới): hàng 5 KPI (Tổng phản hồi, Tích cực %, Tiêu cực %, Cần xử lý = báo lỗi + crash/lag + tài khoản + phàn nàn, Điểm store VNG), mỗi thẻ có mức thay đổi và sparkline, bấm để đi tới chi tiết; 3 dòng nổi bật + tóm tắt đầy đủ thu gọn + nút Sao chép báo cáo; Diễn biến theo ngày (cảm xúc hoặc loại nội dung, ngày/tuần, số/%; bấm cột để mở danh sách ngày đó) và biểu đồ tròn tỷ lệ cảm xúc; Người chơi đang làm gì và Từ khoá được nhắc nhiều (thanh xếp hạng, màu là tỷ lệ cảm xúc); Người chơi thích gì / chưa hài lòng / Cần xử lý (dạng gọn, bấm để đọc); heatmap Từ khoá theo ngày (bấm ô để lọc đúng ngày + từ khoá). Chú thích chi tiết nằm trong biểu tượng ⓘ.
- **Từ khoá theo nguồn** (Tổng quan và Theo nguồn): mỗi loại nguồn (group Facebook, fanpage, YouTube, TikTok, LINE OpenChat, store) một cột với các từ khoá nhắc nhiều nhất trong kỳ; bấm để lọc danh sách theo đúng loại nguồn + từ khoá (bộ lọc Nguồn có nhóm "Theo loại nguồn").
- **Theo nguồn**: hàng KPI (số nguồn có phản hồi, nguồn lớn nhất, tỷ lệ Facebook/YouTube/Store, nguồn tiêu cực cao nhất), biểu đồ tròn thị phần thảo luận, tỷ lệ cảm xúc theo nguồn, thẻ từng nguồn, danh sách nguồn chưa có dữ liệu (thu gọn), bảng theo nguồn và theo ngày.
- **Đánh giá store**: hàng KPI điểm app VNG (Google Play, App Store, lượt đánh giá mới), biểu đồ điểm theo tuần, bảng theo app, KPI review trong kỳ, phân bố sao, review khen / chê / lệch số sao.
- **Mạng & độ trễ**: phản hồi than lag, độ trễ thao tác, rớt mạng / bị đá ra, vào game chậm hoặc tốn dữ liệu (kể cả 4G / 5G / wifi, nhà mạng), mặc định xem **toàn thời gian** (đổi sang "Kỳ đang chọn" được): KPI, biểu đồ theo tháng chia theo triệu chứng, phân bố theo loại mạng / triệu chứng / nguồn / nhà mạng, **nhật ký theo ngày** (bấm ngày để lọc) và danh sách phản hồi kèm link. Dữ liệu từ `public/data/network-issues.json`, tạo bằng `scripts/build-network-index.mjs` từ các mục có trường `network_issue`.
- **Danh sách phản hồi**: dạng thẻ, mới nhất trước; mỗi thẻ có cảm xúc, loại nội dung, nguồn, câu tóm tắt, bản dịch, nguyên văn (bấm để mở), từ khoá (bấm để lọc), link; chip lọc nhanh theo cảm xúc; lọc theo ngày, nguồn, cảm xúc, loại nội dung, từ khoá, tìm chữ; tải CSV.
- Mọi chip/thẻ/bảng bấm được đều lọc sang Danh sách phản hồi. Link chia sẻ theo tab: `#overview`, `#sources`, `#store`, `#network`, `#feedback`.

### Bố cục PC và mobile

- Tổng quan mở bằng nhận định và khối **Cần xem trước**. Cảnh báo P0/P1 được đếm riêng với phản hồi thuộc nhóm báo lỗi, crash/lag, tài khoản và phàn nàn; số phản hồi cần xem không đồng nghĩa với số lỗi đã xác minh.
- Nút **Đọc phản hồi cần xem** mở danh sách đã lọc bốn nhóm trên. **Xem cảnh báo** mở phần Cần xử lý. KPI tỷ lệ tích cực/tiêu cực so kỳ trước bằng **điểm phần trăm**; kỳ trước dưới 10 phản hồi vẫn dùng chênh lệch số lượng.
- Mobile giữ đủ bốn tab với tên ngắn, card nguồn một cột và phần phạm vi thu thập có thể mở riêng. Danh sách giữ tìm kiếm trực tiếp, các bộ lọc khác nằm trong **Bộ lọc**; điều kiện đã chọn vẫn có hiệu lực khi thu gọn và luôn hiện bên ngoài.
- Mobile ban đầu hiện Top 5 hoạt động/từ khoá, có **Xem tất cả**; bảng từ khoá theo ngày được mở khi cần. Mọi dữ liệu và bộ lọc vẫn được giữ, không đổi số liệu theo kích thước màn hình.
- Nút ⓘ mở giải thích bằng chạm hoặc bàn phím. KPI hỗ trợ Enter/Space; các điều khiển chính trên mobile có vùng chạm tối thiểu 44px.

## 6. Cấu trúc file

- `public/index.html`: toàn bộ giao diện và logic (vanilla JS + Chart.js 4.4.1).
- `public/data/index.json`: danh sách ngày có dữ liệu. `public/data/daily/YYYY-MM-DD.json`: phản hồi, rating, cảnh báo, metrics của từng ngày.
- `public/data/sources.json`: danh sách nguồn, tên hiển thị, trạng thái. `public/data/themes.json`: từ điển theme cũ. `public/data/facebook-insights.json`: gợi ý xử lý.
- `scripts/import-facebook.mjs`: nhập staging Facebook (**thay toàn bộ mục Facebook bằng staging** → luôn gộp staging cũ + mới trước khi chạy; giữ bản dịch và nhãn cũ theo khoá link+nội dung+tác giả).
- `scripts/translate-facebook-vietnamese.mjs`: dịch mục Facebook còn thiếu tiếng Việt (bộ nhớ đệm `.staging/translations-vi.json`).
- `scripts/import-youtube.mjs`, `scripts/import-tiktok.mjs`: thêm/cập nhật mục `source=YouTube` / `source=TikTok` theo id, không đụng nguồn khác.
- `scripts/import-sensortower-vng.mjs`: **dùng script này** cho export Sensor Tower mới (rating theo ngày + review app VNG đã dịch/gắn nhãn). Gộp an toàn: chỉ thay snapshot tuần khi tổng lượt mới khớp dữ liệu ngày, review thêm/cập nhật theo id.
- `scripts/import-sensortower-ratings.mjs`, `import-sensortower-android.mjs`, `import-sensortower-ios.mjs`: importer cũ, **xoá toàn bộ rating/review cùng loại rồi ghi lại**, không chạy lại với file chỉ phủ một khoảng ngày.
- `scripts/apply-labels.mjs`: áp nhãn intent/keywords/summary từ file JSON.
- `scripts/apply-translations.mjs`: áp bản dịch theo ngữ cảnh (giữ bản cũ ở `text_vn_machine`). `docs/translation-guide.md`: quy tắc dịch và thuật ngữ.
- `scripts/validate-data.mjs` + `test/*.mjs`: kiểm tra dữ liệu và giao diện. `.staging/` được git ignore.

## 7. Quy trình cập nhật

1. Thu thập (Facebook group qua trình duyệt đã đăng nhập; YouTube qua tìm kiếm vùng TH và RSS kênh; Sensor Tower export).
2. Làm sạch → staging JSON trong `.staging/` (tác giả đã che, không PII).
3. Import bằng script tương ứng; đối chiếu số mục trước/sau (không mất id, không đổi bản dịch cũ).
4. Dịch phần còn thiếu theo `docs/translation-guide.md` (không dùng bản dịch từng chữ); gán nhãn `intent`, `keywords`, `summary_vn`, rà `sentiment` cho mục mới rồi chạy `apply-labels.mjs`.
5. Dịch mục mới sang tiếng Anh (`apply-english.mjs`) và bổ sung từ khoá mới vào `public/i18n/en.json`.
6. Cập nhật `sources.json` nếu phạm vi thu thập thay đổi.
7. `npm run check` (validator + test) phải pass; mọi mục phải có nhãn.
8. Commit và push `main`; GitHub Actions tự deploy.

### Lượt chạy tự động hằng ngày

- Mỗi ngày **6:00 sáng** (giờ máy, có thể trễ vài phút), task `ptg-th-daily-feedback` trong Claude desktop thu thập phản hồi của **ngày hôm trước** (Facebook group, fanpage Thái, YouTube, TikTok) từ trình duyệt Chrome người dùng để sẵn và đã đăng nhập, rồi cập nhật dữ liệu, chạy kiểm tra, commit và push.
- **Chạy bù ngày thiếu**: đầu mỗi lượt chạy `node scripts/check-gaps.mjs` và xem biểu đồ 30 ngày; ngày nào trong 14 ngày gần nhất chưa có lượt thu thập hoặc không có phản hồi cộng đồng thì được thu thập bù đủ cả ngày trước khi làm ngày hôm qua.
- **Không** đụng Sensor Tower: rating/review store do người dùng nhập tay bằng `import-sensortower-vng.mjs`.
- **Danh sách creator của đội marketing** (Play Together Creators 2026-2027, nhóm `creator_list_2026`) nằm trong `docs/collection-targets.json`, chỉ gồm handle/link/game chính, không lưu email hay giá. Lượt chạy quét luân phiên nhóm này và mỗi ngày tìm thêm creator **look-alike** (tài khoản tương tự, kênh đề xuất, collab, hashtag game chính + Play Together).
- **Tự tìm nguồn mới** mỗi lượt: group Facebook, kênh YouTube, creator TikTok mới nói về Play Together bằng tiếng Thái và có hoạt động trong 30 ngày được thêm bằng `scripts/add-source.mjs` (group vào `public/data/sources.json`, kênh/creator vào `docs/collection-targets.json`). Group riêng tư được ghi trạng thái **Mới phát hiện · cần tham gia** để người dùng tự bấm tham gia; nguồn không phù hợp được ghi vào `rejected` để không kiểm tra lại.
- Các bước chi tiết: `docs/daily-collection.md`. Nhập bằng `scripts/import-daily.mjs` (chỉ thêm, trùng thì bỏ qua, sai định dạng thì từ chối cả lượt); `scripts/receive-staging.mjs` nhận dữ liệu từ trang Facebook qua form POST.
- Gặp đăng nhập / 2FA / CAPTCHA thì nguồn đó được ghi `blocked`, không tự xử lý. Kết quả từng lượt nằm ở `public/data/collection-runs/<ngày>.json`.
- Ứng dụng Claude phải đang mở lúc 6:00; nếu đóng, task chạy khi mở lại.

## 8. Lưu ý cho AI tiếp tục dự án

- Đọc tài liệu này, README.md và `test/dashboard-default.test.mjs` trước khi sửa.
- Không tự suy đoán ngày đăng; không gộp app VNG với app Global; không tính bài đăng chính thức của fanpage/kênh là phản hồi người chơi.
- Khi thêm nguồn mới: thêm vào `sources.json` (test bắt buộc mọi nguồn trong dữ liệu có trong danh sách), ghi rõ quy tắc vào tài liệu này và README.
- Khi đổi giao diện: giữ tiếng Việt trực tiếp, kiểm tra desktop, mobile (375px), dark mode và không tràn ngang.
