"""Windows launcher for the ChessKingTattoo 6.0.7 native camera output."""
import ctypes
from ctypes import wintypes
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import mmap
import os
from pathlib import Path
import secrets
import struct
import subprocess
import time
import webbrowser

# Matches ChessKingTattoo filter/obs_bridge.py. Never open the physical webcam.
HEADER = struct.Struct("<IIQIIII")
CAPACITY = HEADER.size + 3840 * 2160 * 4
NAME = r"Local\ChessPotterCamera50"
HOST = "127.0.0.1:18765"
TOKEN = secrets.token_urlsafe(32)


def snapshot(buffer):
    magic, version, stamp, w, h, stride, _ = HEADER.unpack_from(buffer)
    if not stamp or not 0 <= time.monotonic_ns() - stamp < 2_000_000_000:
        raise ValueError("Waiting for a live ChessKingTattoo frame")
    if (magic, version) != (0x43504631, 1) or not (
        0 < w <= 3840 and 0 < h <= 2160 and stride == w * 4
        and len(buffer) >= HEADER.size + stride * h
    ):
        raise ValueError("Unsupported ChessKingTattoo frame")
    return w, h, buffer[HEADER.size:HEADER.size + stride * h]


def read_frame():
    kernel = ctypes.WinDLL("kernel32", use_last_error=True)
    kernel.OpenMutexW.argtypes = [wintypes.DWORD, wintypes.BOOL, wintypes.LPCWSTR]
    kernel.OpenMutexW.restype = wintypes.HANDLE
    kernel.WaitForSingleObject.argtypes = [wintypes.HANDLE, wintypes.DWORD]
    kernel.WaitForSingleObject.restype = wintypes.DWORD
    kernel.ReleaseMutex.argtypes = kernel.CloseHandle.argtypes = [wintypes.HANDLE]
    mutex = kernel.OpenMutexW(0x100002, False, NAME + "Mutex")
    if not mutex:
        raise ValueError("Start ChessKingTattoo in native mode first")
    try:
        with mmap.mmap(-1, CAPACITY, tagname=NAME+"Frames", access=mmap.ACCESS_READ) as buffer:
            result = kernel.WaitForSingleObject(mutex, 40)
            if result not in (0, 128):
                raise ValueError("Camera is busy")
            try:
                if result == 128:
                    raise ValueError("Restart ChessKingTattoo")
                return snapshot(buffer)
            finally:
                kernel.ReleaseMutex(mutex)
    finally:
        kernel.CloseHandle(mutex)


def pack_frame(w, h, pixels):
    # Subsample outside the lock and convert packed BGRA to RGBA.
    step = max(1, (w + 639)//640, (h + 479)//480)
    width, height = len(range(0, w, step)), len(range(0, h, step))
    result = bytearray(width * height * 4)
    for row, y in enumerate(range(0, h, step)):
        offset = row * width * 4
        for channel in range(3):
            result[offset+channel:offset+width*4:4] = pixels[y*w*4+2-channel:(y+1)*w*4:step*4]
    result[3::4] = b'\xff' * (width * height)
    return struct.pack('<HH', width, height) + result


class Game(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass  # Keep the session URL out of the logs.

    def reply(self, code, data, mime="text/plain"):
        self.send_response(code)
        self.send_header("Content-Type", mime)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        try:
            self.wfile.write(data)
        except (ConnectionResetError, BrokenPipeError):
            pass

    def do_GET(self):
        if self.headers.get("Host") != HOST or self.path != "/" + TOKEN:
            return self.reply(404, b"Open the game from Mittens.py")
        self.reply(200, self.server.game, "text/html; charset=utf-8")

    def do_POST(self):
        if (self.headers.get("Host") != HOST or self.headers.get("Origin") != "http://" + HOST
                or self.path != "/frame" or self.headers.get("X-Mittens") != TOKEN):
            return self.reply(403, b"Denied")
        try:
            data = pack_frame(*read_frame())
        except (OSError, ValueError) as exc:
            message = str(exc) if isinstance(exc, ValueError) else "Check the ChessKingTattoo window"
            return self.reply(503, message.encode())
        self.reply(200, data, "application/octet-stream")


def main():
    game = Path(__file__).with_name("Mittens.html").read_bytes()
    with ThreadingHTTPServer(("127.0.0.1", 18765), Game) as server:
        server.game = game.replace(b'<html lang="en">', b'<html lang="en" data-native>')
        url = "http://" + HOST + "/" + TOKEN
        print("Keep this window and ChessKingTattoo open. Ctrl+C to stop.\n", url)
        for key in ("PROGRAMFILES", "LOCALAPPDATA", "PROGRAMFILES(X86)"):
            if not os.getenv(key):
                continue
            brave = Path(os.environ[key]) / "BraveSoftware/Brave-Browser/Application/brave.exe"
            if brave.is_file():
                subprocess.Popen([str(brave), "--new-window", url])
                break
        else:
            webbrowser.open(url)
        server.serve_forever()


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        pass
    except OSError as error:
        print("Keep Mittens.html next to Mittens.py and close any previous launcher.", error)
