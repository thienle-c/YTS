from pathlib import Path
s=Path('script.txt')
p=Path('work/FACT_CHECK.md')
f=p.read_text(encoding='utf8').replace("Liechtenstein’s","Liechtenstein's")
script="""In eighteen sixty-six, Liechtenstein sent soldiers into the Alps. On the way home, they had company.
During the Austro-Prussian War, Italy sided with Prussia. Austria needed its border with Italy guarded.
On July twenty-sixth, a contingent from Liechtenstein set out for the Stelvio Pass. Their job was to stand guard.
Weeks went by. The soldiers saw no combat. On September fourth, they returned home without losing a single man.
And who was marching with them? An Austrian lieutenant named Radinger. His job was to escort them home.
That mountain assignment turned out to be Liechtenstein's last military campaign. Two years later, in eighteen sixty-eight, the country disbanded its army."""
assert script=='\n'.join(l[2:] for l in f.splitlines() if l.startswith('> '))
def replace(prefix,line):
 global f
 old,=[l for l in f.splitlines() if l.startswith(prefix)]
 f=f.replace(old,line)
replace("Kiểm tra ngày","20/12/2026 · [script.txt](../script.txt) đã đối chiếu · **Stage 0 PASS** · **HARD GATE 1 đã duyệt**")
replace("Giữ nguyên bản","Bảng lưu vết các mệnh đề đã loại của bản nháp. Phạm vi duyệt là sáu dòng chốt bên dưới và quy chuẩn hình ảnh. Không suy quân số từ tên thư mục.")
f=f.replace('| 2 · Áo và Phổ', '''| 2 · “Italy sided with Prussia” | Đã xác minh | [S1], đoạn 1 | S1 xác nhận Ý liên minh với Phổ, giữ nguyên. |
| 2 · Áo và Phổ''').replace('| 9 · Hai năm sau',"""| 9 · “Liechtenstein's last military campaign” | Đã xác minh | [S1], [S2] mục Deutscher Bund, [S3] tr. 12 và [S12] | S1–S3 ghi chiến dịch 1866 rồi giải thể năm 1868. S12 gọi trực tiếp là chiến dịch cuối cùng. Không hàm ý đã giao chiến. |
| 9 · Hai năm sau""")
meta=next(l for l in Path('../sergeant-stubby/work/FACT_CHECK.md').read_text(encoding='utf8').splitlines() if '· Facebook |' in l).split('|')[3]
assert meta.count('https://')==5
replace('| Facebook |',f'| Facebook · 20/12/2026 | Đã đối chiếu các trang đọc bằng Chrome trong [hồ sơ Tập 7](../../sergeant-stubby/work/FACT_CHECK.md) và áp dụng riêng cho Tập 5. {meta} | Bối cảnh lịch sử rõ, không giao tranh, không thương tích, không hạ nhục dân tộc hoặc ca ngợi tổ chức bạo lực. Hình gốc, không biểu tượng hoặc tư liệu bên thứ ba. Rà lại trước phát hành. |')
replace('## Phương án lời','## Lời kể đã duyệt')
replace('Bản đề xuất dưới','Nội dung sau khớp script.txt, dấu nháy ASCII. Giữ các mốc 1866, JULY 26, SEP 4, 1868 riêng biệt. Radinger chỉ là bóng xa đi hộ tống lúc về.')
replace('**Điều kiện mở','Đã hoàn tất ba mục đồng bộ theo phê duyệt của ngài. Nếu thay đổi nội dung, đối chiếu lại trước khi dùng.')
f+='\n[S12]: https://www.lie-zeit.li/2024/05/der-letzte-krieger-starb-im-bett-andreas-kieber-1844-1939/\n'
assert 'Chưa hoàn tất' not in f and 'BLOCKED' not in f and 'PASS' in f
s.write_bytes(script.encode())
p.write_bytes(f.encode())
assert s.read_bytes().decode()=='\n'.join(l[2:] for l in p.read_text(encoding='utf8').splitlines() if l.startswith('> '))
print('PASS',len(script.split()))
