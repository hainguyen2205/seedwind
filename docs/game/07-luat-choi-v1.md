# Luật chơi v1

Mọi con số ở đây là điểm xuất phát. Khi chơi thử thấy không vui thì đổi, và sửa luôn trong file này.

## Vòng lặp chính

**Trong một ngày:** thức dậy → xem thời tiết → thu hoạch → cuốc và gieo → tưới → bán và mua hạt → ngủ.

**Trong một mùa:** chọn cây hợp mùa → cân giữa cây nhanh và cây chậm → để dành tiền cho hạt mùa sau.

Mỗi ngày người chơi nên có một lựa chọn đáng nghĩ: *thể lực và tiền hôm nay dồn vào đâu?*

> Tiền, mua bán và mục tiêu 2.000 xu làm ở **bước 7**. Trước đó hạt giống có sẵn trong tay, gieo không bị trừ,
> và lựa chọn mỗi ngày chỉ xoay quanh thể lực.

## Điều khiển

| Phím | Tác dụng |
|---|---|
| WASD hoặc phím mũi tên | Di chuyển 4 hướng, đi chéo được |
| B | Xem cả map. Chỉ để xem thử |
| M | Đổi giữa Nông Trại và Làng. Chỉ để xem thử, bỏ khi bước 6 đi qua được lối ra |
| M, T (đang tạm ngắt) | Đổi mùa, đổi thời tiết. Khi nối lại phải chọn phím khác cho mùa, vì M đang dùng để đổi map |
| 1 đến 9 | Chọn ô trên thanh công cụ |
| Space | Dùng vật đang cầm lên ô trước mặt |
| E | Thu hoạch, tương tác: cửa, giường, chủ cửa hàng, thùng bán hàng |
| I | Mở túi đồ |
| Esc | Tạm dừng, đóng cửa sổ đang mở |

Ô trước mặt nhân vật luôn có viền sáng để người chơi biết sẽ tác động vào đâu.

## Hành động nhân vật

Bước 1 chỉ làm động tác. Cột cuối là bước mà động tác bắt đầu có tác dụng lên đất và cây.

| Hành động | Cách làm | Thời lượng | Hình ở giai đoạn ô màu | Có tác dụng từ bước |
|---|---|---|---|---|
| Đứng yên | Không bấm phím | | Dấu nhỏ chỉ hướng nhìn | 1 |
| Đi | WASD hoặc phím mũi tên | | Nhún nhẹ theo bước chân | 1 |
| Cuốc | Space khi cầm cuốc | 0,3 giây | Thanh nâu bổ xuống ô trước mặt | 2 |
| Tưới | Space khi cầm bình tưới | 0,4 giây | Thanh xanh nghiêng về ô trước mặt | 2 |
| Gieo | Space khi cầm hạt | 0,2 giây | Chấm xanh rơi xuống ô trước mặt | 2 |
| Nhặt | E | 0,3 giây | Nhân vật cúi thấp xuống | 3 |

- Đi được 8 hướng nhưng chỉ có 4 hướng nhìn. Khi đi chéo, giữ hướng nhìn cũ nếu phím của hướng đó vẫn đang được giữ.
- Đang làm động tác thì đứng yên và không nhận động tác mới.
- Động tác đang làm dở không ghi vào file lưu.

## Thời gian

| Khái niệm | Giá trị |
|---|---|
| Một ngày | 06:00 đến 24:00 |
| Nhịp đồng hồ | 10 phút trong game = 3 giây thật |
| Độ dài một ngày | 108 nhịp = 324 giây, khoảng 5,4 phút |
| Một mùa | 7 ngày |
| Một năm | 4 mùa = 28 ngày, khoảng 2,5 giờ chơi nếu không ngủ sớm |

- Đồng hồ dừng khi mở túi đồ, cửa hàng hoặc tạm dừng.
- Đến 24:00 mà chưa ngủ: tự về giường, sáng hôm sau chỉ hồi 50 thể lực.

## Thể lực

Tối đa 100, ngủ đúng giờ thì hồi đầy.

| Hành động | Tốn |
|---|---|
| Cuốc một ô | 3 |
| Tưới một ô | 2 |
| Gieo hạt, thu hoạch, mua bán | 0 |

Hết thể lực thì không dùng được dụng cụ, nhưng vẫn đi lại, gieo hạt, thu hoạch và mua bán bình thường.

Bình nước không giới hạn ở v1. Việc đi lấy nước để dành cho bản sau.

## Đất và cây

Một ô đất có thể là: cỏ → đã cuốc → đã gieo. Ô đã cuốc hoặc đã gieo còn có trạng thái khô hoặc ướt.

- Chỉ cuốc được các ô thuộc khu trồng trọt của nông trại.
- Cây chỉ lớn thêm một ngày nếu hôm đó ô đất **ướt**. Quên tưới thì cây đứng yên, không chết.
- Thu hoạch xong, ô đất vẫn ở trạng thái đã cuốc, gieo tiếp được ngay.
- Mỗi loại cây chỉ gieo được trong đúng mùa của nó.
- Sang mùa mới, cây trái mùa héo. Cây héo dùng cuốc để dọn.
- Trời mưa tự tưới mọi ô đã cuốc.
- Mùa đông có tuyết thay cho mưa. Tuyết chỉ để trang trí, không tưới cây.

### Bảng cây trồng

"Số ngày" là số ngày được tưới trước khi thu hoạch. Gieo ngày 1 cây 3 ngày thì ngày 4 thu hoạch.

| Mùa | Cây | Mã | Số ngày | Giá hạt | Giá bán | Số vụ mỗi mùa | Lãi mỗi ô mỗi mùa |
|---|---|---|---|---|---|---|---|
| Xuân | Cải xanh | `mustard_greens` | 3 | 10 | 20 | 2 | 20 |
| Xuân | Dâu tây | `strawberry` | 5 | 25 | 60 | 1 | 35 |
| Hạ | Rau muống | `water_spinach` | 2 | 12 | 20 | 3 | 24 |
| Hạ | Dưa hấu | `watermelon` | 6 | 45 | 110 | 1 | 65 |
| Thu | Khoai lang | `sweet_potato` | 3 | 18 | 34 | 2 | 32 |
| Thu | Bí đỏ | `pumpkin` | 6 | 55 | 130 | 1 | 75 |
| Đông | Củ cải trắng | `daikon` | 3 | 20 | 38 | 2 | 36 |
| Đông | Bắp cải | `cabbage` | 5 | 45 | 95 | 1 | 50 |

**Ý đồ:** cây nhanh ít vốn, quay vòng được nhưng phải gieo lại nhiều lần. Cây chậm lãi hơn trên mỗi ô
nhưng cần vốn và phải gieo đầu mùa. Dưa hấu và bí đỏ phải gieo đúng ngày 1.

Vì vậy cửa hàng **bán hạt mùa sau từ ngày 6 của mùa hiện tại**, và báo trước nếu cây không kịp chín.

## Kinh tế (từ bước 7)

- Tiền khởi đầu: 100 xu, có sẵn cuốc và bình tưới.
- Bán bằng thùng trước nhà, tiền vào ngay khi bỏ hàng vào thùng.
- Mua hạt ở cửa hàng trong làng, mở từ 08:00 đến 18:00.

Mô phỏng một năm, trời không mưa, có tính giới hạn thể lực, mỗi mùa chỉ theo một chiến thuật:

| Số ô tối đa | Chiến thuật | Hết xuân | Hết hạ | Hết thu | Hết đông |
|---|---|---|---|---|---|
| 12 | Chỉ cây nhanh | 320 | 608 | 992 | 1.424 |
| 12 | Chỉ cây chậm | 240 | 565 | 1.315 | 1.915 |
| 24 | Chỉ cây nhanh | 400 | 976 | 1.744 | 2.608 |
| 24 | Chỉ cây chậm | 240 | 565 | 1.315 | 2.515 |
| 40 | Chỉ cây nhanh | 400 | 1.288 | 2.568 | 4.008 |
| 40 | Chỉ cây chậm | 240 | 565 | 1.315 | 2.765 |

Đọc bảng này: ít đất thì cây chậm lợi hơn, nhiều đất thì cây nhanh lợi hơn vì đỡ kẹt vốn.
Chưa có chiến thuật nào thắng tuyệt đối, đó là điều mình muốn.

**Mục tiêu của v1:** kiếm đủ 2.000 xu trước khi hết năm đầu tiên để sửa cối xay cổ trên Đồi Gió.
Đạt được thì xem cối xay quay lại, rồi hiện màn hình tổng kết, sau đó vẫn chơi tiếp được.
Hết năm đầu mà chưa đủ thì không thua: năm hai chơi tiếp với số tiền đang có, mục tiêu giữ nguyên.

## Thời tiết

| Mùa | Xác suất mưa mỗi ngày |
|---|---|
| Xuân | 30% |
| Hạ | 25% |
| Thu | 20% |
| Đông | 30% tuyết |

Ngày đầu tiên của game luôn nắng, để người chơi học cách tưới.

## Khu vực

Bảng này chỉ gồm các map của v1. Tất cả các map và cách chúng nối nhau nằm trong [05-ban-do.md](05-ban-do.md).

| Khu | Kích thước (ô) | Có gì | Từ bước |
|---|---|---|---|
| Nông trại | 80 × 60 | Nhà có giường, sân cối xay gió, sáu luống trồng, khu gia cầm, khu gia súc, ao nuôi, sông có cầu, rừng bao quanh, ba lối ra (Làng, Rừng Lá Đỏ, Bờ Biển), thùng bán hàng (bước 7) | 1 |
| Đồi Gió | 48 × 40 | Cối xay cổ, lối về làng phía nam | 6 |
| Làng | 64 × 48 | Trung tâm của thế giới: quảng trường tròn có cối xay gió lớn, cửa hàng, bốn nhà dân, bảng tin, bốn trụ gió, suối có cầu, năm lối ra. Vị trí ghi trong `src/data/areas/village.ts` | 6 |

### Bối cảnh nông trại

Toạ độ tính bằng ô, góc trên bên trái là (0, 0). Đây là bản phác để bắt đầu, đi thử thấy chật hay trống thì dời.

| Thành phần | Cột x | Hàng y | Đi qua được | Ghi chú |
|---|---|---|---|---|
| Cỏ | 0–79 | 0–59 | Có | Nền của mọi ô không có gì khác |
| Rừng | Dải bắc, tây, nam và bờ đông | | Chỉ chặn ở gốc | Bao quanh thay cho hàng rào. Cây tự mọc theo `woods`, tự chừa đường, nước và nhà |
| Nhà | 13–20 | 12–15 | Không | Cửa nhìn xuống phía nam, phần mái che được nhân vật |
| Sân cối xay gió | 23–31 | 11–17 | Có | 9 × 7 ô lát đá. Cối xay đứng ở ô (27, 15), chỉ chặn ở chân |
| Đường lớn | 17–79 | 20–25 | Có | Uốn cong từ nhà qua cầu, rộng 2,5 ô |
| Khu trồng trọt | 7–32 | 27–41 | Có | Có rào, hai cổng: bắc (15–16, 27) và đông (32, 34–35) |
| Ô đất | Bắt đầu ở cột 9, 17, 25 | Bắt đầu ở hàng 30, 36 | Có | Sáu luống, mỗi luống 6 × 4, tổng 144 ô. Lối đi giữa các luống rộng 2 ô |
| Khu gia cầm | 37–46 | 9–18 | Có | Có rào, cổng nam (41–42, 18). Chuồng gà ở 38–42, 11–13 |
| Khu gia súc | 49–61 | 7–20 | Có | Có rào, cổng nam (55–56, 20). Chuồng lớn ở 50–57, 9–12 |
| Góc của gió | Chưa đặt | | Có | Góc cỏ sát ruộng để trồng hạt giống lạ. Cần chọn chỗ và vẽ thêm, không cuốc được |
| Ao nuôi | 41–54 | 31–41 | Không | 14 × 11 ô, bo góc |
| Sông | Quanh cột 63–69 | 0–59 | Không | Chảy từ bắc xuống nam, rộng 4 ô |
| Cầu | 63–69 | 24–26 | Có | Chỗ duy nhất qua sông |
| Lối ra Làng | 79 | 24 | Có | Lối chính. Trước bước 6 mọi lối ra đều bị mép bản đồ chặn lại |
| Lối ra Rừng Lá Đỏ | 34 | 0 | Có | Đường mòn xuyên rừng thông |
| Lối ra Bờ Biển | 50 | 59 | Có | Đường mòn đi dọc sông |
| Đồ trang trí, vật nuôi | | | Chỉ chặn ở chân | Vị trí ghi trong `props` của `src/data/areas/farm.ts`. Tán cây che nhân vật thì mờ đi. Vật nuôi mới đứng yên để đối chiếu tỷ lệ |
| Rau mẫu | Ba luống | | Có | Chỉ để trang trí, đổi theo mùa, bước 2 thay bằng cây trồng thật |

Khi vào game, nhân vật đứng ở ô (16, 17) trước cửa nhà, nhìn xuống dưới. Màu từng loại ô nằm trong `src/render/tokens/ground.ts`.

## Giao diện

- Góc trên trái: mùa, ngày, giờ, thời tiết.
- Góc trên phải: tiền và mục tiêu 2.000 xu (từ bước 7).
- Cạnh phải: thanh thể lực dọc.
- Giữa dưới: thanh công cụ 9 ô.
- Cửa sổ: túi đồ 27 ô (gồm cả 9 ô công cụ), cửa hàng (từ bước 7), tổng kết cuối ngày, tạm dừng.

## Phản hồi khi chơi

Những thứ nhỏ này làm game dễ chịu hơn nhiều, nên làm ngay trong mỗi bước chứ không để cuối:

- Cuốc trúng đất: vài hạt đất bắn lên.
- Tưới: ô đất sẫm màu ngay.
- Thu hoạch: nông sản nảy lên rồi bay vào người.
- Không làm được: rung nhẹ và một dòng lý do ngắn, ví dụ "Hết thể lực rồi".
