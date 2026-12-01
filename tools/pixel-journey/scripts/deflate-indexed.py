"""Optimize the DEFLATE stream while retaining the original 8-bit palette."""
import struct
import sys
import zlib

from zopfli.zlib import compress


def paeth(left, above, corner):
    estimate = left + above - corner
    a, b, c = abs(estimate - left), abs(estimate - above), abs(estimate - corner)
    if a <= b and a <= c:
        return left
    return above if b <= c else corner


def read_chunks(png):
    offset = 8
    while offset < len(png):
        length = struct.unpack_from(">I", png, offset)[0]
        end = offset + length + 8
        yield png[offset + 4 : offset + 8], png[offset + 8 : end]
        offset = end + 4


def filter_rows(lines, width):
    previous = bytes(width)
    sub, up, average, diagonal, adaptive = [], [], [], [], []
    for row in lines:
        left = b"\x00" + row[:-1]
        corner = b"\x00" + previous[:-1]
        candidates = [
            b"\x00" + row,
            b"\x01" + bytes((value - a) & 255 for value, a in zip(row, left)),
            b"\x02" + bytes((value - b) & 255 for value, b in zip(row, previous)),
            b"\x03" + bytes((value - ((a + b) // 2)) & 255 for value, a, b in zip(row, left, previous)),
            b"\x04" + bytes((value - paeth(a, b, c)) & 255 for value, a, b, c in zip(row, left, previous, corner)),
        ]
        for group, line in zip((sub, up, average, diagonal), candidates[1:]):
            group.append(line)
        adaptive.append(min(candidates, key=lambda line: sum(min(x, 256 - x) for x in line[1:])))
        previous = row
    yield from map(b"".join, (sub, up, average, diagonal, adaptive))
    for step in (2, 4, 8):
        yield b"".join(up[i] if i % step == 0 else b"\x00" + row for i, row in enumerate(lines))


def repack(png):
    width, height, depth, color = struct.unpack_from(">IIBB", png, 16)
    assert (depth, color) == (8, 3), "Expected 8-bit indexed PNG"
    chunks = list(read_chunks(png))
    original = zlib.decompress(b"".join(data for kind, data in chunks if kind == b"IDAT"))
    stride = width + 1
    assert len(original) == stride * height and not any(original[::stride]), "Expected unfiltered scanlines"
    lines = [original[pos + 1 : pos + stride] for pos in range(0, len(original), stride)]
    candidate = min(filter_rows(lines, width), key=lambda raw: len(zlib.compress(raw, 9)))
    data = min(
        (compress(raw, numiterations=15, blocksplittingmax=30) for raw in (original, candidate)),
        key=len,
    )
    output = []
    wrote_idat = False
    for kind, payload in chunks:
        if kind == b"IDAT":
            if wrote_idat:
                continue
            wrote_idat = True
            payload = data
        elif kind == b"tRNS":
            payload = payload.rstrip(b"\xff")
            if not payload:
                continue
        elif kind not in (b"IHDR", b"PLTE", b"IEND"):
            continue
        output.append(struct.pack(">I", len(payload)) + kind + payload + struct.pack(">I", zlib.crc32(kind + payload)))
    return png[:8] + b"".join(output)


sys.stdout.buffer.write(repack(sys.stdin.buffer.read()))
