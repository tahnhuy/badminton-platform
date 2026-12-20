#!/usr/bin/env python3
"""Sinh sơ đồ use case tổng quát SmashPro (SVG + HTML để chụp PNG bằng Chrome headless).

Chạy:  python3 build_usecase.py
Xuất:  usecase-tong-quat.svg, usecase-tong-quat.html (cùng thư mục)
Mỗi ô use case gom một nhóm mã UC trong docs/reports/SRS-badminton-platform.md (xem cột ghi chú).
"""
from pathlib import Path
from html import escape

W, H = 1070, 1430
LX, RX = 345, 727          # tâm cột use case trái / phải
RXE, RYE = 162, 34         # bán trục ellipse
BOUND = (175, 120, 895, 1400)
FONT = "Times New Roman, Liberation Serif, serif"

# id: (cx, cy, nhãn, mã UC)
UC = {
    "U2": (LX, 190, "Nhận và đọc thông báo", "NTF-01"),
    "U1": (RX, 190, "Đăng nhập, quản lý phiên\nvà mật khẩu", "AUTH-02–06"),
    "K1": (LX, 280, "Xem cơ sở, sân và\nkhung giờ trống", "BK-01, BK-02"),
    "K2": (LX, 355, "Đăng ký tài khoản", "AUTH-01"),
    "K3": (LX, 430, "Gửi đề nghị hợp tác", "PAR-01"),
    "P1": (LX, 520, "Khảo sát trình độ,\nquản lý hồ sơ", "PRF-01–04, LOC-01"),
    "P2": (LX, 595, "Đăng bài, tương tác\nvà báo cáo vi phạm", "SOC-01–06, MED-01, RPT-01"),
    "P3": (LX, 670, "Nhắn tin riêng và nhóm", "MSG-01–06"),
    "P4": (LX, 745, "Tìm và tham gia kèo", "MM-02, MM-03"),
    "P5": (LX, 895, "Tạo, chốt và quản lý kèo,\nquyết toán chi phí", "MM-01, MM-04–15"),
    "P6": (LX, 970, "Đặt sân và quản lý\nlịch đặt", "BK-03, BK-05–07"),
    "P9": (LX, 1045, "Đánh giá người cùng trận", "RT-01, RT-02"),
    "P8": (LX, 1120, "Đăng ký giải, theo dõi nhánh\nvà bảng xếp hạng", "TRN-03, 04, 10, 11, 14"),
    "O1": (LX, 1250, "Tạo giải, mở đăng ký,\nbốc thăm và xếp lịch", "TRN-01, 02, 05, 06, 12, 13"),
    "O2": (LX, 1325, "Nhập kết quả và hoàn tất giải", "TRN-07–09"),
    "C1": (RX, 520, "Quản lý cơ sở, sân, ảnh\nvà bảng giá", "OWN-01, 02, 06, 07, 10–12"),
    "C2": (RX, 595, "Quản lý lịch đặt, khóa sân,\nđặt hộ khách", "OWN-03–05, OWN-09"),
    "C3": (RX, 670, "Xem doanh thu và rút tiền", "OWN-08"),
    "W1": (RX, 820, "Nạp tiền, rút tiền và\nxem lịch sử ví", "WAL-01–04"),
    "P7": (RX, 1000, "Thanh toán bằng ví", "BK-04, MM-09"),
    "A1": (RX, 1110, "Quản lý tài khoản\nngười dùng", "ADM-01, ADM-08"),
    "A2": (RX, 1185, "Duyệt cơ sở, sân và\nđề nghị hợp tác", "ADM-02, PAR-02"),
    "A3": (RX, 1260, "Xử lý vi phạm và\nhủy giải vi phạm", "ADM-03, ADM-07, RT-03"),
    "A4": (RX, 1335, "Quản lý tài chính,\ncấu hình, vận hành", "ADM-04–06"),
}

# tác nhân người: id -> (x, y_tâm, nhãn)
ACTORS = {
    "USER": (535, 52, "Người dùng"),
    "GUEST": (80, 355, "Khách"),
    "PLAYER": (80, 820, "Người chơi"),
    "ORG": (80, 1287, "Ban tổ chức\ngiải"),
    "OWNER": (985, 595, "Chủ sân"),
    "ADMIN": (985, 1222, "Quản trị\nviên"),
}
# hệ thống ngoài (hình chữ nhật)
SYSTEMS = {
    "EMAIL": (985, 300, "Dịch vụ\nemail"),
    "SEPAY": (985, 820, "SePay"),
}

ASSOC = [
    ("USER", "U1"), ("USER", "U2"),
    ("GUEST", "K1"), ("GUEST", "K2"), ("GUEST", "K3"),
    ("PLAYER", "P1"), ("PLAYER", "P2"), ("PLAYER", "P3"), ("PLAYER", "P4"),
    ("PLAYER", "W1"), ("PLAYER", "P5"), ("PLAYER", "P6"), ("PLAYER", "P9"), ("PLAYER", "P8"),
    ("ORG", "O1"), ("ORG", "O2"),
    ("OWNER", "C1"), ("OWNER", "C2"), ("OWNER", "C3"),
    ("ADMIN", "A1"), ("ADMIN", "A2"), ("ADMIN", "A3"), ("ADMIN", "A4"),
    ("EMAIL", "U1"), ("EMAIL", "K2"),
    ("SEPAY", "W1"),
]
INCLUDE = [("P6", "P7"), ("P8", "P7")]


def ellipse_edge(cx, cy, tx, ty):
    """Điểm trên biên ellipse theo hướng tới (tx, ty)."""
    import math
    dx, dy = tx - cx, ty - cy
    if dx == 0 and dy == 0:
        return cx, cy
    t = 1 / math.sqrt((dx / RXE) ** 2 + (dy / RYE) ** 2)
    return cx + dx * t, cy + dy * t


def actor_anchor(aid, tx, ty):
    if aid in ACTORS:
        x, y, _ = ACTORS[aid]
        if aid == "USER":
            return x + (14 if tx > x else -14), y + 22
        return x + (22 if tx > x else -22), y
    x, y, _ = SYSTEMS[aid]
    return x - 75, y


def wrap(label, maxc=27):
    """Giữ xuống dòng thủ công; dòng nào dài hơn maxc thì gộp lại và chia đôi cân bằng."""
    lines = label.split("\n")
    if all(len(l) <= maxc for l in lines):
        return lines
    words = " ".join(lines).split()
    best = None
    for i in range(1, len(words)):
        a, b = " ".join(words[:i]), " ".join(words[i:])
        sc = max(len(a), len(b))
        if best is None or sc < best[0]:
            best = (sc, [a, b])
    return best[1]


def stick(x, y, label):
    s = [f'<circle cx="{x}" cy="{y-30}" r="11" class="a"/>',
         f'<line x1="{x}" y1="{y-19}" x2="{x}" y2="{y+10}" class="a"/>',
         f'<line x1="{x-18}" y1="{y-8}" x2="{x+18}" y2="{y-8}" class="a"/>',
         f'<line x1="{x}" y1="{y+10}" x2="{x-14}" y2="{y+32}" class="a"/>',
         f'<line x1="{x}" y1="{y+10}" x2="{x+14}" y2="{y+32}" class="a"/>']
    if label == "Người dùng":
        s.append(f'<text x="{x+58}" y="{y-20}" text-anchor="start" class="al">{escape(label)}</text>')
    else:
        for i, ln in enumerate(label.split("\n")):
            s.append(f'<text x="{x}" y="{y+56+i*23}" text-anchor="middle" class="al">{escape(ln)}</text>')
    return "\n".join(s)


def box(x, y, label):
    lines = label.split("\n")
    h = 40 + 24 * len(lines)
    top = y - h / 2
    s = [f'<rect x="{x-75}" y="{top}" width="150" height="{h}" class="sys"/>',
         f'<text x="{x}" y="{top+22}" text-anchor="middle" class="st">«hệ thống ngoài»</text>']
    for i, ln in enumerate(lines):
        s.append(f'<text x="{x}" y="{top+48+i*24}" text-anchor="middle" class="al">{escape(ln)}</text>')
    return "".join(s)


def uc(cx, cy, label):
    lines = wrap(label)
    s = [f'<ellipse cx="{cx}" cy="{cy}" rx="{RXE}" ry="{RYE}" class="uc"/>']
    y0 = cy + 8 - (len(lines) - 1) * 12
    for i, ln in enumerate(lines):
        s.append(f'<text x="{cx}" y="{y0 + i*24}" text-anchor="middle" class="ut">{escape(ln)}</text>')
    return "\n".join(s)


def build():
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
           f'''<defs>
<marker id="open" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" orient="auto-start-reverse">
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
 .bt {{ font-size:23px; font-weight:bold; fill:#2f4f75; }}
 .lb {{ font-size:17px; font-style:italic; paint-order:stroke; stroke:#fff; stroke-width:5px; }}
</style>
<rect width="{W}" height="{H}" fill="#fff"/>''']
    x0, y0, x1, y1 = BOUND
    out.append(f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" rx="6" class="bd"/>')
    out.append(f'<text x="{x0+14}" y="{y1-14}" class="bt">Hệ thống SmashPro</text>')

    # liên kết tác nhân - use case
    for a, u in ASSOC:
        cx, cy, *_ = UC[u]
        ax, ay = actor_anchor(a, cx, cy)
        if a == "USER":
            ex, ey = ellipse_edge(cx, cy, ax, ay)
        else:  # nối vào đầu mút ellipse để đường không cắt các ô khác
            ex, ey = (cx - RXE, cy) if ax < cx else (cx + RXE, cy)
        out.append(f'<line x1="{ax:.1f}" y1="{ay:.1f}" x2="{ex:.1f}" y2="{ey:.1f}" class="ln"/>')

    # include
    for s, t in INCLUDE:
        sx, sy, *_ = UC[s]
        tx, ty, *_ = UC[t]
        ax, ay = ellipse_edge(sx, sy, tx, ty)
        bx, by = ellipse_edge(tx, ty, sx, sy)
        out.append(f'<line x1="{ax:.1f}" y1="{ay:.1f}" x2="{bx:.1f}" y2="{by:.1f}" class="inc" marker-end="url(#open)"/>')
        mx, my = (ax + bx) / 2, (ay + by) / 2
        out.append(f'<text x="{mx:.1f}" y="{my-6:.1f}" text-anchor="middle" class="lb">«include»</text>')

    # tổng quát hóa: Người chơi, Chủ sân, Quản trị viên -> Người dùng; Ban tổ chức -> Người chơi
    ux, uy, _ = ACTORS["USER"]
    px, py, _ = ACTORS["PLAYER"]
    out.append(f'<polyline points="{px-24},{py} 12,{py} 12,{uy-8} {ux-28},{uy-8}" class="ln" marker-end="url(#gen)"/>')
    ox, oy, _ = ACTORS["OWNER"]
    dx, dy, _ = ACTORS["ADMIN"]
    out.append(f'<polyline points="{dx+24},{dy} 1060,{dy} 1060,{uy-8} {ux+28},{uy-8}" class="ln" marker-end="url(#gen)"/>')
    out.append(f'<line x1="{ox+24}" y1="{oy}" x2="1060" y2="{oy}" class="ln"/>')
    gx, gy, _ = ACTORS["ORG"]
    out.append(f'<line x1="{gx}" y1="{gy-44}" x2="{px}" y2="{py+66}" class="ln" marker-end="url(#gen)"/>')

    for u, (cx, cy, label, _) in UC.items():
        out.append(uc(cx, cy, label))
    for a, (x, y, label) in ACTORS.items():
        out.append(stick(x, y, label))
    for s, (x, y, label) in SYSTEMS.items():
        out.append(box(x, y, label))
    out.append("</svg>")
    return "\n".join(out)


if __name__ == "__main__":
    here = Path(__file__).parent
    svg = build()
    (here / "usecase-tong-quat.svg").write_text(svg, encoding="utf-8")
    (here / "usecase-tong-quat.html").write_text(
        f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{{margin:0;background:#fff}}</style></head><body>{svg}</body></html>',
        encoding="utf-8")
    # bảng truy vết ô -> mã UC
    rows = "\n".join(f"| {label.replace(chr(10), ' ')} | {codes} |" for _, (_, _, label, codes) in UC.items())
    (here / "usecase-truy-vet.md").write_text("| Use case tổng quát | Mã UC chi tiết (SRS) |\n|---|---|\n" + rows + "\n", encoding="utf-8")
    print("ok")
