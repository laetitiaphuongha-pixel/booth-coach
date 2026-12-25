# Booth Coach

Luyện tiếp buyer trước các salon du lịch châu Âu: FITUR, IFTM, TTG, ITB, WTM. Mỗi salon một ngôn ngữ.

- **Mở trên máy này:** bấm đúp `Mo-App.bat` (cần Node.js), hoặc `npm start` rồi vào http://localhost:4173
- **Dùng trên điện thoại:** đưa file `dist/index.html` lên một nơi có HTTPS. Micro chỉ chạy trên HTTPS hoặc localhost.
- **AI miễn phí:** nút Cài đặt > AI Gemini > dán key lấy ở https://aistudio.google.com/apikey. Key lưu trong trình duyệt, không nằm trong file app.

| Muốn sửa | File |
|---|---|
| **Tiêu chuẩn trả lời**, luật hội thoại, tiêu chí chấm | `src/prompt.js` |
| Danh sách salon, lựa chọn Setup, vật phẩm trên bàn, tên, tính cách và câu chuyện của buyer | `src/config.js` |
| Kho từ vựng gốc và cách chấm bài tập | `src/vocab.js` |
| Hồ sơ công ty (chỉ lưu trên máy người dùng, đừng ghi vào mã nguồn) | `src/company.js` |
| Tiếng ồn hội chợ | `src/noise.js` |
| Biểu đồ tiến bộ, phân loại lỗi | `src/progress.js` |
| Giọng AI (Gemini TTS), chọn giọng theo tính cách | `src/voice-ai.js` |
| Hoạ tiết Việt Nam (đồng lúa, dừa, thúng chai, nón lá, trống đồng; tránh hoạ tiết gợi Trung Quốc) | `src/art.js` |
| Nhân vật nói khớp miệng | `src/avatar.js` |
| Kịch bản và gợi ý của chế độ Demo | `src/engine-mock.js` |

Sửa xong chạy `npm install` (lần đầu) và `npm run build`.
