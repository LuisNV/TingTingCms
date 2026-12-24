# TingTing CMS

Trang quản trị nội dung cho app học tiếng Trung **TingTing**: quản lý **Từ vựng** và **Bài nghe** (video chia câu để nghe chép), có khung iPhone xem trước trực tiếp.

## Công nghệ

| Mục đích | Thư viện |
| --- | --- |
| UI | React 19 + TypeScript, Vite 7 |
| Điều hướng | React Router 7 (lazy route theo feature) |
| Dữ liệu server / cache | TanStack Query 5 |
| State UI dùng chung (bộ lọc) | Zustand 5 |
| Form | React Hook Form 7 (`useFieldArray` cho danh sách câu, ví dụ, bộ phận chữ) |
| Validation | Zod (quy tắc domain + kiểm tra DTO từ API) |
| HTTP | Axios |
| Toast | Sonner |
| Test | Vitest |

## Chạy

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit test tầng domain
npm run build
```

Mặc định CMS dùng dữ liệu mẫu trong `localStorage`. Để kết nối Workhub, tạo `.env.local` và đặt:

```dotenv
VITE_API_URL=http://localhost:8081/api/v1
```

Khởi động lại Vite rồi đăng nhập bằng email hoặc số điện thoại của tài khoản Workhub. Tài khoản cần quyền `ADMIN` hoặc `EDITOR` trong `cms_user_roles`. Nếu CMS chạy trên domain riêng, thêm origin đó vào `CORS_ALLOWED_ORIGIN_PATTERNS` của backend. Chế độ cục bộ dùng tài khoản thử `admin@tingting.vn` / `tingting123`.

CMS gọi `/auth/login`, `/auth/me`, `/auth/refresh`, `/auth/logout`, `/admin/vocab`, `/admin/lessons` và `/admin/audio/transcripts`. Từ vựng và bài nghe tải danh sách theo trang (100 mục/trang); tạo mới dùng POST (máy chủ cấp id và `revision: 1`), sửa và đăng dùng PUT kèm `revision` của lần đọc gần nhất; `409` nghĩa là người khác đã lưu trước, CMS báo mở lại trang. Cấp HSK của từ đã lưu được khóa. Trường phát âm nhận URL HTTPS hoặc đường dẫn `/audio/…`. Đặc tả API bài nghe: `workhub-backend/docs/listening-lesson-api.md`.

**Từ chưa có trong kho** (bảng xem trước khi nhập câu từ transcript / phụ đề): câu được tách thành từ, từ chưa có trong kho Từ vựng (so cả bản nháp) gạch chân cam; bấm để mở hộp *Thêm từ vào kho* (pinyin, nghĩa, từ loại, HSK, chiết tự, câu ví dụ lấy từ bài) và lưu thành bản nháp. Số và trợ từ không liệt kê; *Bỏ qua* chỉ áp dụng cho bài đang soạn. Với API Workhub (`translate: true`), CMS dùng `cues[].words` của máy chủ: từ có `hsk: null` và chưa có trong kho là từ mới; `vocabulary[]` (AI) điền sẵn nghĩa, Hán Việt, từ loại, cấp HSK (1–6; 7–9 chỉ hiện ghi chú), chiết tự (`decomposition`) và câu ví dụ gợi ý. Không có `words` (tệp phụ đề, `translate: false`) thì CMS tự tách từ trên trình duyệt (`Intl.Segmenter` + từ điển là kho từ vựng và danh sách từ thông dụng).

**Xóa bài nghe** (menu ⋯ trên thẻ bài, hoặc mục *Xóa bài nghe* cuối trang sửa): bản nháp xác nhận một bước; bài đã đăng phải tích "Tôi hiểu…" và chỉ ADMIN được xóa (đọc từ `roles` của `/auth/me` nếu có, không có thì để máy chủ trả 403). Sau khi xóa có 10 giây để *Hoàn tác*. API này **chưa có trong đặc tả Workhub**, CMS đang gọi theo đề xuất:

```
DELETE /admin/lessons/{id}?revision=N        xóa mềm → 200 · 409 bài đã bị sửa · 403 thiếu quyền · 404 (CMS coi như đã xóa)
POST   /admin/lessons/{id}/restore           hoàn tác → {code: 0, data: <bài đầy đủ>}
GET    /auth/me                              nên trả thêm "roles": ["ADMIN" | "EDITOR"]
```

**Soạn bài nghe:** trong *Bài nghe → Thêm bài nghe → Video* tải lên video MP4 hoặc âm thanh MP3, M4A (tối đa 3 phút). Luồng: chọn tệp → nhập câu (transcript tự tạo, tệp `.srt`/`.vtt`, hoặc JSON) → *Nghe câu này* trên từng dòng → lưu nháp. Mốc câu tính từ đầu tệp.

**Tạo transcript từ tệp:** chọn tệp M4A, MP3 hoặc MP4 có âm thanh (≤ 24 MB, ≤ 5 phút) rồi bấm *Tạo transcript* ngay dưới ô chọn tệp. CMS gửi máy chủ, xem trước và chọn câu rồi đưa vào danh sách câu (mốc tính từ đầu tệp). Mở lại bài thì phải chọn lại tệp mới tạo được transcript. WAV/AAC tải lên được nhưng không tạo transcript được. Ở chế độ dữ liệu cục bộ nút bị tắt và có lời nhắc tải tệp phụ đề thay.

```
POST /admin/audio/transcripts   multipart: file (M4A/MP3/MP4 ≤ 24 MB, ≤ 300 giây), translate=true
→ {code: 0, data: {source: "captions" | "auto_captions" | "speech", language, cues: [{start, end|null, text, pinyin?, vi?, words?}], vocabulary?}}
Lỗi {code, message}: 400 tệp sai · 403 không có quyền · 404 không nhận dạng được · 413 quá dài / quá lớn · 502/503 lỗi nhà cung cấp
CMS chờ 180 giây và hiện nguyên `message` của máy chủ (trừ 403).
```

Bài lưu `video_source: "file"`. Bài YouTube cũ trên máy chủ vẫn mở được; muốn đăng lại thì tải tệp lên thay.

**Điền bằng AI** (hộp *Thêm từ vào kho*, chỉ khi có `VITE_API_URL`): CMS gửi `POST /admin/vocab/ai-suggest` với body `{hanzi, context: {zh, vi}}`, trong đó ngữ cảnh là câu trong bài nghe. Response cùng định dạng `vocabulary[]` của transcript.

CMS điền các mục nghĩa, từ loại, Hán Việt, HSK, chiết tự và câu ví dụ:
- Pinyin chỉ được điền khi đang trống.
- Ô AI điền có nhãn **AI**. Khi người dùng sửa ô đó, nhãn đổi thành **Đã sửa**.
- *Tạo lại* không ghi đè ô đã sửa; có nút *Dùng bản AI* nếu muốn ghi đè.
- *Tạo lại phần này* (chiết tự) và *Tạo câu khác* (ví dụ) chỉ tạo lại phần đó.
- HSK 7–9 hoặc từ ngoài HSK không đổi cấp, chỉ hiện ghi chú.

Lỗi:
- 429: hết lượt AI.
- 503: AI không dùng được; vẫn nhập tay được.
- 403: ẩn dải AI.

Đường dẫn: `/login`, `/vocab`, `/vocab/new`, `/vocab/:id`, `/lessons`, `/lessons/new`, `/lessons/:id`. Link kiểu bản mẫu cũ (`#lesson-new`, `#vocab-<id>`…) tự chuyển sang đường dẫn mới.

## Kiến trúc: Clean Architecture theo từng feature + MVVM

```
src/
├── app/                      # Composition root: providers, router, layout, DI container
├── shared/                   # Dùng chung, không biết feature nào
│   ├── domain/               # Kiểu chung: HskLevel, PublishStatus, SaveResult…
│   ├── data/                 # httpClient (axios), LocalCollection (localStorage)
│   ├── lib/                  # pinyin, chữ Hán, thời gian, media…
│   ├── ui/                   # Component thuần hiển thị (ChipGroup, Field, PhonePreview…)
│   └── styles/               # Design tokens + CSS
└── features/
    ├── auth/                 # Đăng nhập / đăng xuất, chặn route, menu tài khoản
    ├── vocab/                # Từ vựng
    └── lessons/              # Bài nghe
        ├── domain/           # ① Thuần TypeScript, không React, không axios
        │   ├── entities/         Lesson, Sentence
        │   ├── repositories/     LessonRepository (interface — "port")
        │   ├── services/         quy tắc nghiệp vụ: kiểm tra thời điểm câu, nhập/xuất JSON, validation (zod)
        │   └── usecases/         GetLessonList, GetLessonById, CreateLessonDraft, SaveLesson
        ├── data/             # ② Cài đặt port
        │   ├── models/           DTO + schema zod của API
        │   ├── mappers/          DTO ⇄ entity
        │   ├── datasources/      Local (localStorage) / Remote (axios)
        │   └── repositories/     LessonRepositoryImpl
        ├── di/               # Ghép datasource → repository → use case; Context cung cấp module
        ├── presentation/     # ③ MVVM
        │   ├── viewmodels/       useLessonEditorViewModel, useLessonListViewModel  (ViewModel)
        │   ├── views/            LessonEditorPage, LessonListPage                  (View)
        │   ├── components/       mảnh giao diện của feature (SentencesSection, LessonPhonePreview…)
        │   ├── queries/          hook TanStack Query gọi use case
        │   └── store/            Zustand: bộ lọc danh sách
        ├── routes.tsx
        └── index.ts          # API công khai duy nhất của feature
```

**Chiều phụ thuộc:** `presentation → domain ← data`. Domain không import gì từ data/presentation; data chỉ cài đặt interface của domain; `app/` là nơi duy nhất ghép mọi thứ lại.

**MVVM:**
- **Model** = entity + use case ở `domain/`.
- **ViewModel** = custom hook (`use…ViewModel`) giữ state form, gọi use case qua TanStack Query, đổ lỗi domain về form, điều hướng, toast.
- **View** = component chỉ render những gì ViewModel trả về và gọi hành động của nó; không chứa logic nghiệp vụ.

### Thêm một feature mới

1. Tạo `src/features/<ten>/` với 4 thư mục `domain`, `data`, `di`, `presentation` như trên.
2. Xuất `create<Ten>Module`, `<Ten>ModuleProvider`, `<ten>Routes` qua `index.ts`.
3. Đăng ký module trong `app/di/container.ts`, provider trong `app/providers.tsx`, route trong `app/router.tsx`.
