# FITUR Booth Coach

Luyện tiếp buyer Tây Ban Nha / LATAM trước hội chợ FITUR.

- **Mở trên máy này:** bấm đúp `Mo-App.bat` (cần Node.js), hoặc `npm start` rồi vào http://localhost:4173
- **Dùng trên điện thoại:** đưa file `dist/index.html` lên một nơi có HTTPS. Micro chỉ chạy trên HTTPS hoặc localhost.
- **AI miễn phí:** nút Cài đặt > AI Gemini > dán key lấy ở https://aistudio.google.com/apikey. Key lưu trong trình duyệt, không nằm trong file app.

| Muốn sửa | File |
|---|---|
| Tính cách buyer, luật hội thoại, tiêu chí chấm | `src/prompt.js` |
| Lựa chọn Setup, vật phẩm trên bàn, tên, tính cách và câu chuyện của buyer | `src/config.js` |
| Kịch bản và gợi ý của chế độ Demo | `src/engine-mock.js` |

Sửa xong chạy `npm install` (lần đầu) và `npm run build`.
