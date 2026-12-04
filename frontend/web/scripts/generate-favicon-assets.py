"""Genera el favicon ICO y el icono Apple PNG a partir del diseño del icono de reproducción."""

from pathlib import Path
import struct
import zlib


OUTPUT_DIR = Path("public")
ICON_SIZES = {
    "favicon.ico": 64,
    "apple-touch-icon.png": 180,
}
SUPERSAMPLING = 4

BLACK = (0x12, 0x12, 0x12)
YELLOW = (0xFF, 0xED, 0x25)

# Coordenadas del círculo y del triángulo de nav-bar-play.svg,
# cuyo viewBox original mide 45 × 45.
TRIANGLE = (
    (34.08, 22.31),
    (16.42, 32.50),
    (16.42, 12.11),
)


def edge(a: tuple[float, float], b: tuple[float, float], point: tuple[float, float]) -> float:
    return (point[0] - a[0]) * (b[1] - a[1]) - (point[1] - a[1]) * (b[0] - a[0])


def inside_triangle(point: tuple[float, float]) -> bool:
    a, b, c = TRIANGLE
    values = (edge(a, b, point), edge(b, c, point), edge(c, a, point))
    has_negative = any(value < 0 for value in values)
    has_positive = any(value > 0 for value in values)
    return not (has_negative and has_positive)


def render_icon(size: int) -> bytes:
    """Rasteriza un círculo negro con el símbolo amarillo en el centro."""
    pixels = bytearray()
    sample_count = SUPERSAMPLING * SUPERSAMPLING
    scale = size / 45
    center = size / 2
    radius = size * 22 / 45

    triangle = tuple((x * scale, y * scale) for x, y in TRIANGLE)

    for y in range(size):
        for x in range(size):
            red = green = blue = opaque_samples = 0

            for sub_y in range(SUPERSAMPLING):
                sample_y = y + (sub_y + 0.5) / SUPERSAMPLING

                for sub_x in range(SUPERSAMPLING):
                    sample_x = x + (sub_x + 0.5) / SUPERSAMPLING
                    dx = sample_x - center
                    dy = sample_y - center

                    if dx * dx + dy * dy > radius * radius:
                        continue

                    color = (
                        YELLOW
                        if inside_triangle((sample_x, sample_y))
                        else BLACK
                    )
                    red += color[0]
                    green += color[1]
                    blue += color[2]
                    opaque_samples += 1

            if opaque_samples == 0:
                pixels.extend((0, 0, 0, 0))
            else:
                alpha = round(255 * opaque_samples / sample_count)
                pixels.extend(
                    (
                        round(red / opaque_samples),
                        round(green / opaque_samples),
                        round(blue / opaque_samples),
                        alpha,
                    )
                )

    rows = bytearray()
    stride = size * 4
    for y in range(size):
        rows.append(0)  # Filtro PNG: None.
        start = y * stride
        rows.extend(pixels[start : start + stride])

    return encode_png(size, bytes(rows))


def png_chunk(chunk_type: bytes, data: bytes) -> bytes:
    checksum = zlib.crc32(chunk_type + data) & 0xFFFFFFFF
    return struct.pack(">I", len(data)) + chunk_type + data + struct.pack(">I", checksum)


def encode_png(size: int, image_data: bytes) -> bytes:
    signature = b"\x89PNG\r\n\x1a\n"
    header = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    compressed = zlib.compress(image_data, level=9)

    return (
        signature
        + png_chunk(b"IHDR", header)
        + png_chunk(b"IDAT", compressed)
        + png_chunk(b"IEND", b"")
    )


def encode_ico(png_data: bytes, size: int) -> bytes:
    """Guarda una imagen PNG dentro de un contenedor ICO."""
    header = struct.pack("<HHH", 0, 1, 1)
    directory_entry = struct.pack(
        "<BBBBHHII",
        size if size < 256 else 0,
        size if size < 256 else 0,
        0,
        0,
        1,
        32,
        len(png_data),
        22,
    )
    return header + directory_entry + png_data


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    favicon_size = ICON_SIZES["favicon.ico"]
    favicon_png = render_icon(favicon_size)
    (OUTPUT_DIR / "favicon.ico").write_bytes(encode_ico(favicon_png, favicon_size))
    print(f"✓ public/favicon.ico generado ({favicon_size}×{favicon_size})")

    apple_size = ICON_SIZES["apple-touch-icon.png"]
    apple_png = render_icon(apple_size)
    (OUTPUT_DIR / "apple-touch-icon.png").write_bytes(apple_png)
    print(f"✓ public/apple-touch-icon.png generado ({apple_size}×{apple_size})")


if __name__ == "__main__":
    main()