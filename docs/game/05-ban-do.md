# Bản đồ

## 1. Sơ đồ thế giới

![Sơ đồ thế giới](images/so-do-the-gioi.svg)

| Map | Tên tiếng Anh | Mã | Cỡ (ô) | Mùa đẹp nhất | Điểm mốc | Bản |
|---|---|---|---|---|---|---|
| Nông Trại | Farm | `farm` | 68 × 48 | | Cối xay nhỏ | v1 |
| Đồi Gió | Wind Hill | `wind_hill` | 48 × 40 | | Cối xay cổ | v1 |
| Làng Hội Gió | Windmeet Village | `village` | 64 × 48 | | Cối xay lớn | v1 |
| Rừng Lá Đỏ | Red Forest | `red_forest` | 60 × 50 | Thu | Cây Sáo | v2 |
| Bờ Biển | Beach | `beach` | 88 × 36 | Hạ | Thuyền chờ gió | v2 |
| Thung Lũng Hoa | Flower Valley | `flower_valley` | 56 × 44 | Xuân | Cây Chuông | v3 |
| Núi Tuyết | Snow Mountain | `snow_mountain` | 50 × 60 | Đông | Cổng Hú | v3 |
| Phố Cũ | Old Quarter | `old_quarter` | 48 × 40 | | Hàng cối xay cụt cánh | v4 |
| Cao Nguyên Lặng | The Still | `still_plateau` | 56 × 40 | | Bốn cọc đá | v5 |

### Quy tắc chung

- Các map riêng nối nhau ở mép. Đi qua thì màn hình tối dần rồi sáng lại, không làm một thế giới liền mạch.
- **Bảy map chính đi được ngay khi có trong game**, không khoá. Phố Cũ và Cao Nguyên Lặng mở bằng câu chuyện, không bằng cấp độ hay tiền.
- **Làng là trung tâm.** Từ làng đi thẳng tới năm vùng, riêng Núi Tuyết đi qua Đồi Gió. Nông trại ở cuối đường, không phải lối đi qua.
  Từ nông trại có thêm hai đường mòn làm lối tắt sang Rừng Lá Đỏ ở phía bắc và Bờ Biển ở phía nam.
- Nhân vật đi khoảng 5 ô mỗi giây, nên băng qua map rộng nhất mất khoảng 16 giây. Map to hơn nữa chỉ thêm quãng đường trống.
- Cứ đi khoảng 3 giây phải gặp một thứ đáng dừng lại: đồ nhặt được, cảnh đẹp, hoặc một người.
- Mỗi map có một **điểm mốc** nhìn là nhận ra, và ít nhất một **góc khuất** có phần thưởng nhỏ.
- Mọi map đều có đủ bốn mùa, đến mùa của mình thì đẹp nhất và nhiều đồ hiếm nhất.

## 2. Địa lý

### Độ cao và nước

Từ cao xuống thấp: Núi Tuyết, Cao Nguyên Lặng, Đồi Gió, Rừng Lá Đỏ, Làng, Thung Lũng Hoa, Nông Trại, Bờ Biển.

| Dòng nước | Đường đi | Trên map đã vẽ |
|---|---|---|
| **Sông Lá** | Sườn tây Núi Tuyết → Rừng Lá Đỏ → phía đông Nông Trại → Bờ Biển | Sông ở cột 56 đến 62 của Nông Trại, chảy từ bắc xuống nam |
| **Suối Cối** | Sườn nam Núi Tuyết → rìa đông Đồi Gió → thác → phía đông Làng → Bờ Biển | Suối ở cột 50 đến 54 của Làng, chảy từ bắc xuống nam |
| **Suối Gương** | Sườn đông Núi Tuyết → thác → Hồ Gương → biển | Chưa vẽ |

### Gió và khí hậu

- Bốn tinh linh ở bốn rìa, nên gió luôn thổi **từ ngoài vào trong** và gặp nhau ở Làng.
- Mùa nào thì gió của mùa ấy thổi nhiều hơn, nhưng ngày nào cũng có thể gặp hướng khác.
- Gió hướng nam mang hơi nước từ biển, gặp Đồi Gió và Núi Tuyết thì thành mưa. Mưa nuôi ba dòng nước.
- Gió hướng bắc bị núi chắn bớt, nên Làng lạnh vừa phải và Nông Trại ấm hơn.
- Rừng Lá Đỏ kéo thành vòng cung ôm rìa tây Nông Trại, nên ở nông trại gió hướng tây vẫn là gió từ rừng.
- Cao Nguyên Lặng có núi vây quanh nên khô và khuất gió.

### Khoảng cách từ cửa nhà

Tốc độ 5 ô mỗi giây, một ngày 324 giây. Đoạn trong Nông Trại và Làng đo trên map đã vẽ, các map còn lại là ước lượng. Chưa tính lúc màn hình tối khi chuyển map.

| Tới | Một chiều | Giờ trong game | Phần của một ngày |
|---|---|---|---|
| Giữa Rừng Lá Đỏ (lối tắt) | 14 giây | 50 phút | 4% |
| Quảng trường Làng | 18 giây | 1 giờ | 6% |
| Bờ Biển (lối tắt) | 18 giây | 1 giờ | 6% |
| Cao Nguyên Lặng (qua rừng) | 27 giây | 1 giờ 30 | 8% |
| Đỉnh Đồi Gió | 28 giây | 1 giờ 30 | 9% |
| Hồ Gương | 31 giây | 1 giờ 40 | 10% |
| Phố Cũ | 31 giây | 1 giờ 40 | 10% |
| Đỉnh Núi Tuyết | 49 giây | 2 giờ 40 | 15% |

Chuyến xa nhất, cả đi và về, hết khoảng một phần ba ngày.

### Chuyển tiếp giữa các vùng

Mép map báo trước vùng kế bên, trong khoảng 6 đến 8 ô cuối.

| Ranh giới | Dấu hiệu |
|---|---|
| Nông Trại → Rừng | Thông xen dần cây lá đỏ, lá trôi trên sông |
| Nông Trại, Làng → Bờ Biển | Đất lẫn cát, cây thấp lại, có vỏ sò bên đường |
| Làng → Đồi Gió | Vách đá, bậc thang, cỏ lau |
| Làng → Thung Lũng Hoa | Hoa dại dày dần, ong bay ngang |
| Đồi Gió → Núi Tuyết | Cỏ thưa, đá nhiều, thông lùn, đốm tuyết |
| Rừng → Cao Nguyên Lặng | Lá thôi lay, tiếng gió nhỏ dần rồi tắt |

## 3. Từng map

Chữ v1, v2... sau mỗi hoạt động là bản dự kiến có hoạt động đó. Vật phẩm chi tiết nằm trong [06-luat-choi.md](06-luat-choi.md).

### Nông Trại

- **Vị trí:** tây nam, vùng đất thấp bên bờ Sông Lá. Đông qua cầu gỗ tới Làng là đường chính, bắc vào Rừng Lá Đỏ và nam ra Bờ Biển là hai lối mòn.
- **Bối cảnh:** nhà của dòng họ giữ cối, dọn tới đây sau Đêm Gặt Bão.
- **Địa hình, khí hậu:** khoảng đất trống giữa rừng, đất phù sa do sông bồi. Rừng che ba mặt nên gió nhẹ, mùa đông ít lạnh hơn Làng.
  Đất thấp dần ra biển theo bốn tầng, nối nhau bằng dốc đất và bậc đất chặn gỗ: đồi có nhà và cối xay, thềm giữa có đường lớn và chuồng, tầng ruộng và ao, rồi vũng cát phía nam.
- **Công trình:** nhà mái đỏ và cối xay nhỏ ghép liền nhà kho, chung một sân đá trên đồi, khu gia cầm và gia súc dưới chân đồi, phía bắc đường lớn. Khu trồng trọt và ao nuôi ở phía nam. Trên sân có chiếc xe kéo đổi đồ chở theo mùa.
  **Điểm mốc:** cối xay nhỏ cạnh nhà. Bước ra cửa là thấy cánh quay, biết hôm nay gió hướng nào, mạnh hay nhẹ.
- **Sinh vật, tài nguyên:** anh đào, sồi, thông, vài cây lá đỏ phía bắc, sen, lau. Gà, bò, bướm. Đất trồng, nước sông.
- **Hoạt động:** trồng trọt, trồng hạt giống lạ (v1), xem gió hôm nay, nhặt đồ gió mang tới (v2).
- **Vai trò:** nhà. Nơi an toàn và quen thuộc nhất, và là nơi thấy rõ nhất thế giới đang hồi lại.
- **Góc khuất:** **góc của gió**, một góc cỏ sát ruộng được chừa lại. Hạt giống lạ trồng ở đây.
- Toạ độ chi tiết nằm trong [07-luat-choi-v1.md](07-luat-choi-v1.md).

### Làng Hội Gió

- **Vị trí:** trung tâm, trên bậc đất dưới chân Đồi Gió. Tây nam về Nông Trại, tây bắc vào Rừng Lá Đỏ, bắc lên Đồi Gió, đông tới Thung Lũng Hoa, nam ra Bờ Biển. Suối Cối chảy ở phía đông.
- **Bối cảnh:** phần lõi còn lại của Thành Hội Gió. Bốn ngọn gió gặp nhau ở đây, nên thành phố mới được dựng ở đây.
- **Địa hình, khí hậu:** thoáng, đủ gió bốn phía, thấp dần từ bắc xuống nam theo bốn tầng. Lối lên mỗi chỗ một kiểu: bậc đất chặn gỗ lên Đồi Gió, bậc đá đẽo ở bệ cối xay, dốc đất ra biển, bậc đá cũ vỡ xuống Phố Cũ:
  triền đồi có vách đá chắn gió lạnh ở phía bắc, bệ cối xay và gò rừng phía tây, nền làng, rồi vùng thấp gồm bãi cát phía nam và lối vào Phố Cũ.
- **Công trình:** quảng trường tròn lát hoa văn bốn hướng gió, cửa hàng, bốn nhà dân, bảng tin cạnh cửa hàng, giếng cạnh nhà người đánh cá.
  Bốn trụ gió đứng đúng hướng gió của mình: cú ở bắc, cáo ở đông, cá chuồn ở nam, hươu ở tây. Giữa quảng trường để trống cho sạp hàng và khách sau này.
  Nhà mỗi người nằm trên con đường dẫn tới vùng của họ: thợ mộc phía Rừng Lá Đỏ, bà kể chuyện phía Đồi Gió, cô nuôi ong phía Thung Lũng Hoa, người đánh cá phía Bờ Biển.
  Đàn gió đứng bên đường lên đồi, đối diện nhà bà kể chuyện. Hai nền nhà cũ phủ rêu còn lại ở tây nam và đông quảng trường.
  **Điểm mốc:** cối xay lớn trên bệ đá riêng ở phía bắc quảng trường, tựa lưng vào vách đồi, cao khoảng 10 lần nhân vật, vẫn quay và xay bột cho cả làng.
- **Sinh vật, tài nguyên:** hai ruộng lúa mì, mỗi ruộng chừa một góc của gió, luống hoa, chim én. Ít đồ nhặt, nhiều người.
- **Hoạt động:** mua bán (v1), trò chuyện, tặng quà (v2), bốn lễ hội (v3).
- **Vai trò:** trung tâm của thế giới. Mọi con đường gặp nhau ở quảng trường, nên chuyến đi nào cũng gặp dân làng.
  **Làng lớn lên theo câu chuyện:** mỗi tinh linh trở về thì trụ của nó sáng lên, và quảng trường có thêm thứ gì đó, như một sạp hàng, dây cờ, khách từ xa.
- **Bí ẩn:** thân bốn trụ gió có vết dây hằn sâu vào đá, giống các cột gãy ở lối vào Phố Cũ, vì ngày xưa trụ dùng để buộc gió chứ không phải để chào.
- **Góc khuất:** khoảng trống đông nam bên kia suối. Dưới cỏ có mép đá lát và ba cột gãy, là đường vào Phố Cũ.
- Vị trí chi tiết nằm trong `src/data/areas/village.ts`.

### Đồi Gió

- **Vị trí:** ngay phía bắc và cao hơn Làng, là bậc thềm lên Núi Tuyết. Nam về Làng, bắc lên núi.
- **Bối cảnh:** nơi người và gió hứa với nhau. Đây là đền thờ Người Gieo: không mái, không tượng, chỉ có cối xay và vòng đá.
- **Địa hình, khí hậu:** đồng cỏ dốc thoải, lộng gió nhất vùng, cỏ lau nghiêng theo hướng gió. Mây từ biển gặp đồi thì hay mưa rào.
  Suối Cối chảy ở rìa đông rồi đổ thành thác nhỏ xuống Làng.
- **Công trình:** cối xay cổ bằng đá thô, thiếu một cánh. **Điểm mốc:** cối xay cổ ở đỉnh đồi.
- **Sinh vật, tài nguyên:** cỏ lau, cỏ báo gió, lông chim, hạt gió. Chim sơn ca, thỏ.
- **Hoạt động:** sửa cối xay (v1), xem gió ngày mai, đặt lễ vật (v2), dự lễ hội gió (v3).
- **Vai trò:** nút thắt của câu chuyện. Đây là nơi duy nhất gió cả bốn hướng đều thổi tới mà không bị gì che.
- **Bí ẩn:** cần phanh trong cối xay đang gài. Người thợ mộc nhận ra: "Có người khoá nó lại, chứ nó không hỏng".
- **Góc khuất:** vòng đá có bốn bệ thờ, chỗ đặt lễ vật.

### Rừng Lá Đỏ

- **Vị trí:** tây và tây bắc. Nam về Nông Trại, đông về Làng. Lối bắc bị cây đổ chắn, sau này mở lên Cao Nguyên Lặng.
- **Bối cảnh:** rừng linh thú, nơi Xào Xạc giữ những cái tên. Người Miền Gieo không khắc bia mộ, họ trồng một cây ở đây.
- **Địa hình, khí hậu:** đồi thấp, ẩm, cây cao che khuất tầm nhìn, đường mòn chia nhánh. Sông Lá chảy từ bắc xuống nam ở nửa đông:
  đầu nguồn là suối nhỏ, tới mép nam thì thành sông. Người đi từ Làng qua sông bằng **cầu thân cây**.
- **Công trình:** gần như không có. Lán của thợ mộc, vài cột mốc đá có vòng gạc hươu. **Điểm mốc:** Cây Sáo, cây già rỗng ruột nhiều lỗ.
- **Sinh vật, tài nguyên:** phong, sồi, thông. Gỗ, quả rừng, nấm, hạt dẻ, lá đỏ ngàn năm. Hươu, sóc, nhím.
- **Hoạt động:** tìm nấm sau mưa, nhặt gỗ, lần theo dấu hươu, mời Xào Xạc (v2).
- **Vai trò:** vùng của tìm kiếm và ký ức. Gần nhà nhất nên là chuyến đi đầu tiên của nhiều người chơi.
- **Góc khuất:** khoảng trống giữa rừng nơi lá không bao giờ rơi hết. Có một cây non mang tên ông bà.

### Bờ Biển

- **Vị trí:** toàn bộ rìa nam, nơi thấp nhất. Mép bắc từ tây sang đông có: lối mòn Nông Trại, Sông Lá, đường về Làng, Suối Cối, đường cũ về Phố Cũ (sau này).
  Cần **một cầu gỗ** qua cửa Sông Lá và **một dãy đá** qua cửa Suối Cối.
- **Bối cảnh:** cảng của Thành Hội Gió từng ở đây. Khi gió mất thì thuyền lớn không ra khơi được nữa.
- **Ba khu từ tây sang đông:** cửa mỏ dưới chân vách đá và cửa Sông Lá chia hai nhánh; bãi làng chài có cầu gỗ và con thuyền; vịnh của Lồng Lộng.
- **Địa hình, khí hậu:** bãi cát dài, ghềnh đá, hai cửa sông nước lợ. Ban ngày gió từ biển vào, ban đêm gió từ đất ra, nên thuyền cá đi lúc rạng sáng.
- **Công trình:** cầu gỗ câu cá, giàn phơi cá, trụ buộc thuyền bằng đá đẽo quá to so với bến nhỏ. **Điểm mốc:** thuyền chờ gió, nổi trên mặt nước, ba sợi dây giữ vào trụ đá trên bãi.
- **Vịnh của Lồng Lộng:** bến đá tròn khắc hình cá chuồn, đôi vây đá khổng lồ bị dây quấn đứng dưới nước, hai giàn chuông vỏ sò và vỏ ốc lớn. Thỉnh thoảng con cá bằng nắng nhảy qua giữa đôi vây.
- **Mỏ Biển:** mới có cửa hầm ở góc tây. Bên trong sẽ là một map nhỏ riêng, làm sau.
- **Sinh vật, tài nguyên:** vỏ sò, muối, gỗ dạt, ngọc trai, rong biển. Cua, hải âu, rùa biển vào mùa hạ.
- **Hoạt động:** nhặt đồ dạt (đổi theo gió và sóng, nhiều hơn sau mưa lớn), câu cá, mời Lồng Lộng (v2).
- **Vai trò:** cửa ra thế giới bên ngoài. Thứ lạ tới từ biển.
- **Góc khuất:** hang nhỏ sau ghềnh đá, có cuộn dây ba nút chưa gỡ.

### Thung Lũng Hoa

- **Vị trí:** phía đông, một lòng chảo giữa các đồi. Lối duy nhất là phía tây về Làng.
- **Bối cảnh:** nơi hạt đầu tiên của Người Gieo nảy mầm. Vì kín gió nên hạt rơi xuống đây là ở lại, và hoa của mọi vùng đều có mặt.
- **Địa hình, khí hậu:** ấm sớm nhất vùng, sáng có sương, thảm hoa đổi màu theo mùa. Thác nước từ sườn đông Núi Tuyết đổ xuống **Hồ Gương**,
  rồi Suối Gương chảy ra biển ở ngoài khung map Bờ Biển.
- **Công trình:** dãy tổ ong, chòi của cô nuôi ong, cầu ván ven hồ. **Điểm mốc:** Cây Chuông bên hồ.
- **Sinh vật, tài nguyên:** hoa dại, mật ong, hoa sớm, phấn hoa sáng. Ong, bướm, chuồn chuồn, cáo.
- **Hoạt động:** hái hoa, lấy mật, dậy sớm tìm hoa hiếm, chơi trốn tìm để mời Lất Phất (v3).
- **Vai trò:** vùng của sự nảy nở, và là map hồ nước chính.
- **Góc khuất:** bụi hoa chỉ nở lúc sáng sớm. Mặt hồ phản chiếu một con cáo không có ở trên bờ.

### Núi Tuyết

- **Vị trí:** cực bắc, cao nhất. Nam xuống Đồi Gió. Đường tây sang Cao Nguyên Lặng bị tuyết lấp, sau này mở.
- **Bối cảnh:** nơi mùa đông nghỉ ngơi. Hun Hút ở lại trên đỉnh vì sợ làm hại người khác lần nữa.
- **Địa hình, khí hậu:** đường lên quanh co qua ba tầng: rừng thông, sườn đá, đỉnh tuyết quanh năm. Mây biển trút hết hơi nước ở sườn nam, nên đây là nguồn của cả ba dòng nước.
- **Công trình:** bậc đá, chòi trú tuyết, tường chắn gió cũ. **Điểm mốc:** Cổng Hú, cổng đá trên đỉnh.
- **Sinh vật, tài nguyên:** đá, quặng, băng vụn, hoa băng. Dê núi, thỏ tuyết, cú.
- **Hoạt động:** leo núi, đập đá, ngâm suối nước nóng để hồi thể lực, mời Hun Hút (v3).
- **Vai trò:** chuyến đi dài nhất, dành cho ngày rảnh việc vườn.
- **Góc khuất:** động băng phát sáng, trong băng có những hạt giống từ thời Gió Hoang.

### Phố Cũ

- **Vị trí:** đông nam Làng, bên kia Suối Cối. Tây bắc về Làng, tây nam ra Bờ Biển theo đường cảng cũ, tạo thêm một vòng đi khép kín.
- **Bối cảnh:** khu xay bột của Thành Hội Gió. Nhiều nhà ra đi vội trong đêm, tưởng chỉ vài hôm, nên chén bát vẫn xếp trên kệ đá.
- **Địa hình, khí hậu:** nền đá lát bị rễ cây và cỏ phủ, mương nước cạn dẫn từ suối. Rất ít gió.
- **Công trình:** nhà đá không mái, kho lúa lớn, bể nước. **Điểm mốc:** hàng cối xay cụt cánh.
- **Sinh vật, tài nguyên:** lúa mì mọc hoang, dây leo, đá đẽo, giống cây cổ. Én làm tổ, mèo hoang.
- **Hoạt động:** tìm giống cây cũ, đọc hoa văn trên tường, dựng lại từng góc phố cùng dân làng (v4).
- **Vai trò:** kể phần thật của lịch sử, và là chỗ để Làng lớn thành thị trấn.
- **Cách mở:** khi ít nhất hai tinh linh đã trở về, cậu bé thả diều tìm thấy mép đá lát.

### Cao Nguyên Lặng

- **Vị trí:** tây bắc, giữa Rừng Lá Đỏ ở phía nam và Núi Tuyết ở phía đông. Nối hai vùng này thành một vòng.
- **Bối cảnh:** nơi buộc bốn sợi dây gió. Từ Đêm Gặt Bão, không ngọn gió nào chịu quay lại.
- **Địa hình, khí hậu:** cao, phẳng, khuất gió và khô. Cỏ đứng im, tuyết rơi thẳng, khói bay thẳng lên.
  Trong một game mà mọi thứ đều lay động, **sự đứng yên chính là điều lạ**.
- **Công trình:** chòi canh, bốn cọc đá còn vướng dây. **Điểm mốc:** bốn cọc đá.
- **Sinh vật, tài nguyên:** cỏ bạc, hoa khô không rụng, hạt nằm im trên mặt đất. Gần như không có con vật nào.
- **Hoạt động:** đi trong im lặng, gỡ nút dây cuối cùng, gieo cây đầu tiên và chờ cơn gió đầu tiên (v5).
- **Vai trò:** đoạn kết của lịch sử. Không có kẻ thù ở đây, chỉ có một việc chưa ai làm.
- **Cách mở:** sau lễ hội gió ở chương 4.

## 4. Nông trại và thế giới xung quanh

Nông trại vừa là nơi nhận, vừa là nơi cho đi.

| Vùng | Cho nông trại | Nhận từ nông trại |
|---|---|---|
| Rừng Lá Đỏ | Đất mùn, gỗ, nước Sông Lá | Cây non trồng lại |
| Bờ Biển | Rong biển, vỏ sò nghiền cho đất | Rau cho người đi biển |
| Thung Lũng Hoa | Ong thụ phấn, hạt giống hoa | Hoa trồng thêm cho ong |
| Núi Tuyết | Nước băng tan, đá, quặng | Lương thực mùa đông |
| Đồi Gió | Hạt gió, tin thời tiết | Lễ vật từ nông sản |
| Làng | Hạt giống, bột, bạn bè | Nông sản cho chợ và lễ hội |

**Nông trại là tấm gương của thế giới.** Mỗi tinh linh trở về để lại một dấu nhỏ trong vườn, và hạt giống lạ lớn thêm một nấc.
Dấu của từng tinh linh nằm trong [03-than-gio-va-tinh-linh.md](03-than-gio-va-tinh-linh.md).
