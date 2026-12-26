# THẬP PHƯƠNG SWARM MOBILE 0.2

## Cấu hình mục tiêu
- Android 14 hoặc mới hơn (Android 15 nếu có sẵn).
- RAM 8 GB trở lên.
- Bộ nhớ trong 128 GB là đủ; nên còn khoảng 10 GB trống khi cài và tải model.
- Chrome Android mới nhất và GPU hỗ trợ WebGPU.

Đây là cấu hình khuyến nghị, không phải cam kết tương thích. GPU, driver, giới hạn bộ nhớ của trình duyệt và nhiệt độ thiết bị đều ảnh hưởng.

## Cách chạy
PWA cần được phục vụ qua HTTPS hoặc localhost. Có thể dùng GitHub Pages:
1. Giải nén ZIP.
2. Tạo repository GitHub và tải toàn bộ nội dung thư mục này lên nhánh `main`.
3. Vào Settings → Pages → Deploy from a branch → `main` → `/(root)` → Save.
4. Mở URL Pages bằng Chrome trên Android.
5. Chọn menu Chrome → Install app / Add to Home screen.

## AI và dữ liệu
- Model được tải từ hạ tầng phân phối của WebLLM trong lần đầu.
- Prompt được xử lý trên thiết bị sau khi model đã tải và khởi động.
- Ứng dụng lưu tối đa 10 kết quả gần nhất trong localStorage.
- PWA cache phần giao diện, nhưng không đảm bảo thư viện/model AI có thể khởi động hoàn toàn offline.
- Không có API key.

## Giới hạn
- Đây là PWA, không phải APK Android gốc.
- Không chạy tác vụ nền sau khi đóng ứng dụng.
- Nếu `navigator.gpu` không có hoặc model không khởi tạo được, Swarm không thể chạy.
- Bốn tác nhân chạy tuần tự trên cùng một model nhỏ. Đây là mô phỏng phối hợp đa tác nhân ở mức MVP, không phải bốn AI độc lập.
- Model nhỏ có thể trả lời thiếu chính xác; hãy kiểm tra lại thông tin quan trọng.
