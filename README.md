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

Mặc định dữ liệu lưu trong `localStorage` (có sẵn dữ liệu mẫu). Đặt `VITE_API_URL` trong `.env` để chuyển sang REST API thật — không phải sửa dòng UI nào, chỉ đổi DataSource:

```
GET  /vocab      GET /vocab/:id      PUT /vocab/:id
GET  /lessons    GET /lessons/:id    PUT /lessons/:id
```

**Đăng nhập:** mọi trang quản trị đều cần đăng nhập. Ở chế độ cục bộ dùng tài khoản thử `admin@tingting.vn` / `tingting123` (sai 5 lần sẽ bị khoá 15 phút). Với API thật:

```
POST /auth/login   {email, password} → {access_token, user: {id, full_name, email}}   (401 sai, 423 bị khoá)
POST /auth/logout
GET  /auth/me      → user của token
```

Token được gắn tự động vào mọi request (axios interceptor); gặp 401 thì xoá token và quay về `/login`. "Ghi nhớ đăng nhập" lưu token ở `localStorage`, không thì `sessionStorage`.

**Bài nghe từ YouTube:** trong *Bài nghe → Thêm bài nghe → Video* chọn "Dán link YouTube" (hoặc vẫn tải tệp lên như cũ). Luồng: dán link → chọn đoạn (≤ 3 phút, nút *Lấy mốc hiện tại*) → nhập câu (dán bản chép lời YouTube, tệp `.srt`/`.vtt`, hoặc JSON) → *Nghe câu này* trên từng dòng → lưu nháp. Trình phát dùng YouTube IFrame Player API; bài lưu ID video và mốc đầu/cuối đoạn, mốc câu tính từ đầu đoạn (câu ở 04:27 trong đoạn bắt đầu 04:20 hiển thị 00:07). API lưu thêm `video_source` và `youtube: {url, video_id, title, video_duration, clip_start, clip_end}`.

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
