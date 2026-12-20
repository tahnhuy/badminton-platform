#!/usr/bin/env python3
"""Sinh 5 sơ đồ use case chi tiết (mỗi sơ đồ cho một chức năng tiêu biểu).

Chạy:  python3 build_usecase_chitiet.py   -> uc-ct-<ten>.svg / .html
Mã UC theo docs/reports/SRS-badminton-platform.md.
"""
from pathlib import Path
from html import escape
import math

W = 1070
LX, RX = 343, 737
RXE, RYE = 160, 34
FONT = "Times New Roman, Liberation Serif, serif"
TOP = 95

STYLE = f'''<defs>
<marker id="open" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" orient="auto">
  <path d="M0,0 L12,6 L0,12" fill="none" stroke="#222" stroke-width="1.4"/></marker>
<marker id="gen" viewBox="0 0 16 16" refX="15" refY="8" markerWidth="16" markerHeight="16" orient="auto">
  <path d="M0,0 L15,8 L0,16 Z" fill="#fff" stroke="#222" stroke-width="1.4"/></marker>
</defs>
<style>
 text {{ font-family: {FONT}; fill:#111; }}
 .uc {{ fill:#eef4fb; stroke:#2f4f75; stroke-width:1.5; }}
 .ut {{ font-size:21px; }}
 .a {{ fill:#fff; stroke:#222; stroke-width:2; }}
 .al {{ font-size:21px; font-weight:bold; paint-order:stroke; stroke:#fff; stroke-width:6px; stroke-linejoin:round; }}
 .st {{ font-size:15px; font-style:italic; }}
 .sys {{ fill:#fdf6e3; stroke:#7a5c1e; stroke-width:1.5; }}
 .ln {{ stroke:#333; stroke-width:1.3; fill:none; }}
 .inc {{ stroke:#333; stroke-width:1.3; fill:none; stroke-dasharray:7 5; }}
 .bd {{ fill:none; stroke:#2f4f75; stroke-width:2; }}
 .bt {{ font-size:22px; font-weight:bold; fill:#2f4f75; }}
 .lb {{ font-size:17px; font-style:italic; paint-order:stroke; stroke:#fff; stroke-width:5px; }}
</style>'''

# ---- đặc tả 5 sơ đồ -------------------------------------------------------
# actors: id -> (side 'L'|'R', y, nhãn, kind 'person'|'system'|'timer')
# ucs: id -> (col 'L'|'R', y, nhãn)
# links: ('a', actor, uc) | ('inc', base, included) | ('ext', extension, base) | ('gen', child, parent)
D = {
 "dat-san": dict(
  title="Đặt sân và thanh toán",
  actors={"P": ("L", 330, "Người chơi", "person"),
          "T": ("R", 600, "Tác vụ\nđịnh kỳ", "timer")},
  ucs={"L1": ("L", 170, "Tìm cơ sở và sân"),
       "L2": ("L", 250, "Xem giá và khung giờ trống"),
       "L3": ("L", 330, "Tạo lịch đặt và giữ chỗ"),
       "L4": ("L", 410, "Thanh toán lịch đặt bằng ví"),
       "L5": ("L", 490, "Hủy lịch đặt sân"),
       "L6": ("L", 570, "Xem lịch đặt của tôi"),
       "R1": ("R", 330, "Kiểm tra xung đột lịch\nvà khóa bảo trì"),
       "R2": ("R", 410, "Nạp tiền vào ví"),
       "R3": ("R", 490, "Hoàn tiền về ví"),
       "R4": ("R", 600, "Chuyển trạng thái và\nhết hạn lịch đặt")},
  links=[("a", "P", u) for u in ("L1", "L2", "L3", "L4", "L5", "L6")] + [
       ("inc", "L3", "R1"), ("ext", "R2", "L4"), ("ext", "R3", "L5"), ("a", "T", "R4")]),

 "keo": dict(
  title="Tìm kèo và tổ chức buổi chơi",
  actors={"P": ("L", 260, "Người chơi", "person"),
          "H": ("L", 600, "Chủ kèo", "person"),
          "T": ("R", 450, "Tác vụ\nđịnh kỳ", "timer")},
  ucs={"L1": ("L", 150, "Tìm và lọc kèo"),
       "L2": ("L", 225, "Xin tham gia hoặc hủy\nyêu cầu đang chờ"),
       "L3": ("L", 300, "Trả phí tham gia bằng ví"),
       "L4": ("L", 375, "Rút khỏi kèo"),
       "L5": ("L", 485, "Tạo bài tuyển người"),
       "L6": ("L", 560, "Mời người chơi, duyệt\nyêu cầu tham gia"),
       "L7": ("L", 635, "Chốt danh sách buổi chơi"),
       "L8": ("L", 710, "Quyết toán chi phí\nvà hoàn phí"),
       "R1": ("R", 300, "Nạp tiền vào ví"),
       "R2": ("R", 450, "Tự chuyển trạng thái\nbuổi chơi"),
       "R3": ("R", 635, "Mở tuyển bù và\nchốt bổ sung")},
  links=[("a", "P", u) for u in ("L1", "L2", "L3", "L4")] +
        [("a", "H", u) for u in ("L5", "L6", "L7", "L8")] + [
       ("gen", "H", "P"), ("ext", "R1", "L3"), ("ext", "R3", "L7"), ("a", "T", "R2")]),

 "giai-dau": dict(
  title="Giải đấu chuyên nghiệp",
  actors={"P": ("L", 250, "Người chơi", "person"),
          "O": ("L", 640, "Ban tổ chức\ngiải", "person"),
          "T": ("L", 850, "Tác vụ\nđịnh kỳ", "timer")},
  ucs={"L1": ("L", 140, "Đăng ký giải đơn"),
       "L2": ("L", 215, "Lập đội đôi và\nmời đồng đội"),
       "L3": ("L", 290, "Theo dõi nhánh, lịch\nvà kết quả"),
       "L4": ("L", 365, "Xem bảng xếp hạng\nvà trình độ"),
       "L5": ("L", 470, "Tạo giải chuyên nghiệp"),
       "L6": ("L", 545, "Mở và đóng đăng ký"),
       "L7": ("L", 620, "Xếp hạt giống và bốc thăm"),
       "L8": ("L", 695, "Xem và chỉnh lịch thi đấu"),
       "L9": ("L", 770, "Bắt đầu trận và nhập kết quả"),
       "L10": ("L", 845, "Hoàn tất giải"),
       "R1": ("R", 178, "Thanh toán lệ phí bằng ví"),
       "R2": ("R", 770, "Sửa kết quả"),
       "R3": ("R", 845, "Ghi thành tích, cập nhật\nphong độ và bậc")},
  links=[("a", "P", u) for u in ("L1", "L2", "L3", "L4")] +
        [("a", "O", u) for u in ("L5", "L6", "L7", "L8", "L9", "L10")] + [
       ("gen", "O", "P"), ("inc", "L1", "R1"), ("inc", "L2", "R1"),
       ("ext", "R2", "L9"), ("inc", "L10", "R3"), ("a", "T", "L10")]),

 "vi": dict(
  title="Ví và nạp tiền",
  actors={"P": ("L", 160, "Người chơi", "person"),
          "U": ("L", 380, "Người dùng", "person"),
          "C": ("L", 600, "Chủ sân", "person"),
          "S": ("R", 160, "SePay", "system"),
          "A": ("R", 440, "Quản trị\nviên", "person"),
          "T": ("R", 640, "Tác vụ\nđịnh kỳ", "timer")},
  ucs={"L2": ("L", 160, "Nạp tiền vào ví"),
       "L1": ("L", 300, "Xem ví và lịch sử giao dịch"),
       "L3": ("L", 380, "Quản lý tài khoản ngân hàng"),
       "L4": ("L", 460, "Yêu cầu rút tiền"),
       "R1": ("R", 300, "Đối soát khoản nạp\nchưa khớp"),
       "R2": ("R", 460, "Xác minh mã PIN rút tiền"),
       "R3": ("R", 545, "Duyệt và xác nhận chi\nyêu cầu rút tiền"),
       "R4": ("R", 640, "Hoàn tiền về ví")},
  links=[("a", "P", "L2"), ("a", "S", "L2")] +
        [("a", "U", u) for u in ("L1", "L3", "L4")] + [
       ("gen", "P", "U"), ("gen", "C", "U"),
       ("inc", "L4", "R2"), ("a", "A", "R1"), ("a", "A", "R3"),
       ("a", "T", "R4")]),

 "danh-gia": dict(
  title="Đánh giá sau trận giao lưu",
  actors={"P": ("L", 250, "Người chơi", "person"),
          "A": ("R", 330, "Quản trị\nviên", "person")},
  ucs={"L1": ("L", 170, "Gửi đánh giá người cùng trận"),
       "L2": ("L", 250, "Xem lịch sử đánh giá đã gửi"),
       "L3": ("L", 330, "Xem tổng hợp đánh giá\ntrên hồ sơ"),
       "R1": ("R", 170, "Xem danh sách người\nchưa đánh giá"),
       "R2": ("R", 290, "Tra cứu đánh giá đã gửi\nvà đã nhận"),
       "R3": ("R", 370, "Xem lịch sử thay đổi\ntrình độ")},
  links=[("a", "P", u) for u in ("L1", "L2", "L3")] + [
       ("inc", "L1", "R1"), ("a", "A", "R2"), ("a", "A", "R3")]),
}

AX = {"L": 80, "R": 990}
CX = {"L": LX, "R": RX}


def edge(cx, cy, tx, ty):
    dx, dy = tx - cx, ty - cy
    t = 1 / math.sqrt((dx / RXE) ** 2 + (dy / RYE) ** 2)
    return cx + dx * t, cy + dy * t


def draw_actor(x, y, label, kind):
    lines = label.split("\n")
    if kind == "person":
        out = [f'<circle cx="{x}" cy="{y-30}" r="11" class="a"/>',
               f'<line x1="{x}" y1="{y-19}" x2="{x}" y2="{y+10}" class="a"/>',
               f'<line x1="{x-18}" y1="{y-8}" x2="{x+18}" y2="{y-8}" class="a"/>',
               f'<line x1="{x}" y1="{y+10}" x2="{x-14}" y2="{y+32}" class="a"/>',
               f'<line x1="{x}" y1="{y+10}" x2="{x+14}" y2="{y+32}" class="a"/>']
        out += [f'<text x="{x}" y="{y+56+i*23}" text-anchor="middle" class="al">{escape(t)}</text>' for i, t in enumerate(lines)]
        return "\n".join(out)
    st = "«hệ thống ngoài»" if kind == "system" else "«hệ thống»"
    h = 40 + 24 * len(lines); top = y - h / 2
    out = [f'<rect x="{x-75}" y="{top}" width="150" height="{h}" class="sys"/>',
           f'<text x="{x}" y="{top+22}" text-anchor="middle" class="st">{st}</text>']
    out += [f'<text x="{x}" y="{top+48+i*24}" text-anchor="middle" class="al">{escape(t)}</text>' for i, t in enumerate(lines)]
    return "".join(out)


def draw_uc(cx, cy, label):
    lines = label.split("\n")
    s = [f'<ellipse cx="{cx}" cy="{cy}" rx="{RXE}" ry="{RYE}" class="uc"/>']
    y0 = cy + 8 - (len(lines) - 1) * 12
    s += [f'<text x="{cx}" y="{y0+i*24}" text-anchor="middle" class="ut">{escape(t)}</text>'
          for i, t in enumerate(lines)]
    return "\n".join(s)


def dashed(a, b, label):
    (ax, ay), (bx, by) = a, b
    sa = edge(ax, ay, bx, by)
    sb = edge(bx, by, ax, ay)
    mx, my = (sa[0] + sb[0]) / 2, (sa[1] + sb[1]) / 2
    return (f'<line x1="{sa[0]:.1f}" y1="{sa[1]:.1f}" x2="{sb[0]:.1f}" y2="{sb[1]:.1f}" class="inc" marker-end="url(#open)"/>'
            f'<text x="{mx:.1f}" y="{my-7:.1f}" text-anchor="middle" class="lb">{label}</text>')


def build(d):
    pos = {k: (CX[c], y) for k, (c, y, _) in d["ucs"].items()}
    apos = {k: (AX[s], y) for k, (s, y, _, _) in d["actors"].items()}
    ymax = max([y for _, y in pos.values()] + [y + 60 for _, y in apos.values()])
    H = ymax + 75
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
           STYLE, f'<rect width="{W}" height="{H}" fill="#fff"/>',
           f'<rect x="170" y="{TOP-45}" width="740" height="{H-TOP+45-25}" rx="6" class="bd"/>',
           f'<text x="184" y="{TOP-16}" class="bt">Hệ thống SmashPro – {escape(d["title"])}</text>']
    for kind, a, b in d["links"]:
        if kind == "a":
            ax, ay = apos[a]
            cx, cy = pos[b]
            side = d["actors"][a][0]
            kindA = d["actors"][a][3]
            off = 22 if kindA == "person" else 75
            sx = ax + off if side == "L" else ax - off
            ex = cx - RXE if side == "L" else cx + RXE
            out.append(f'<line x1="{sx}" y1="{ay}" x2="{ex}" y2="{cy}" class="ln"/>')
        elif kind == "inc":
            out.append(dashed(pos[a], pos[b], "«include»"))
        elif kind == "ext":
            out.append(dashed(pos[a], pos[b], "«extend»"))
        elif kind == "gen":
            cx_, cy_ = apos[a]
            px, py = apos[b]
            if cy_ > py:   # con nằm dưới cha
                out.append(f'<line x1="{cx_}" y1="{cy_-44}" x2="{px}" y2="{py+66+23*(len(d["actors"][b][2].split(chr(10)))-1)}" class="ln" marker-end="url(#gen)"/>')
            else:          # con nằm trên cha
                out.append(f'<line x1="{cx_}" y1="{cy_+62}" x2="{px}" y2="{py-44}" class="ln" marker-end="url(#gen)"/>')
    for k, (c, y, label) in d["ucs"].items():
        out.append(draw_uc(CX[c], y, label))
    for k, (s, y, label, kind) in d["actors"].items():
        out.append(draw_actor(AX[s], y, label, kind))
    out.append("</svg>")
    return "\n".join(out), H


if __name__ == "__main__":
    here = Path(__file__).parent
    for name, d in D.items():
        svg, H = build(d)
        (here / f"uc-ct-{name}.svg").write_text(svg, encoding="utf-8")
        (here / f"uc-ct-{name}.html").write_text(
            f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{{margin:0;background:#fff}}</style></head><body>{svg}</body></html>',
            encoding="utf-8")
        print(name, H)
