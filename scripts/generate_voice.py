#!/usr/bin/env python3
"""Batch-generate Taiwanese young female teacher MP3 voiceovers using Gemini TTS."""

import argparse
import base64
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENV_FILES = [
    ROOT / ".env.local",
    ROOT.parent / "geometry-area-animator" / ".env.local",
]
OUT_DIR = ROOT / "public" / "voice"

DEFAULT_MODEL = "gemini-3.8-flash-lite-tts"
DEFAULT_VOICE = "Leda"  # Youthful, warm female voice
DEFAULT_STYLE = "親切溫柔、口齒清晰、充滿鼓勵感的台灣年輕女老師語氣，自然流暢地對中小學生解說數學"


def load_api_key() -> str:
    for env_file in ENV_FILES:
        if env_file.exists():
            for line in env_file.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                if k.strip() == "GEMINI_API_KEY" and v.strip():
                    return v.strip().strip('"').strip("'")
    if os.environ.get("GEMINI_API_KEY"):
        return os.environ["GEMINI_API_KEY"].strip()
    raise RuntimeError("找不到 GEMINI_API_KEY，請確認 .env.local 設定。")


def to_speech(text: str) -> str:
    """Convert math and speed-rate symbols into natural spoken Taiwanese Mandarin."""
    t = text
    t = re.sub(r"(\d+)\s*/\s*(\d+)", lambda m: f"{m.group(2)}分之{m.group(1)}", t)
    t = re.sub(r"(\d+)²", r"\1的平方", t)
    t = t.replace("√", "根號")
    t = t.replace("×", "乘以")
    t = t.replace("÷", "除以")
    t = re.sub(r"[=＝]", "等於", t)
    t = re.sub(r"[−-](?=\s*\d)", "減", t)
    t = re.sub(r"[+＋]", "加", t)
    t = re.sub(r"cm²|平方cm", "平方公分", t)
    t = t.replace("m²", "平方公尺")
    t = re.sub(r"km/h", "公里每小時", t, flags=re.IGNORECASE)
    t = re.sub(r"m/s", "公尺每秒", t, flags=re.IGNORECASE)
    t = re.sub(r"m/min", "公尺每分鐘", t, flags=re.IGNORECASE)
    t = re.sub(r"km", "公里", t, flags=re.IGNORECASE)
    t = t.replace("cm", "公分")
    t = t.replace("△", "三角形")
    t = t.replace("°", "度")
    t = t.replace("π", "圓周率")
    t = t.replace("%", "趴")
    t = t.replace("✨", "")
    t = t.replace("（", "，").replace("）", "，")
    t = re.sub(r"，{2,}", "，", t)
    return t.strip()


def extract_steps() -> list[dict]:
    tmp_dir = Path(tempfile.mkdtemp(prefix="voice_ts_"))
    try:
        tsc_bin = ROOT / "node_modules" / ".bin" / ("tsc.cmd" if os.name == "nt" else "tsc")
        subprocess.run(
            [
                str(tsc_bin),
                str(ROOT / "src" / "data" / "demoProblems.ts"),
                "--ignoreConfig",
                "--outDir",
                str(tmp_dir),
                "--module",
                "commonjs",
                "--target",
                "es2022",
                "--skipLibCheck",
                "--esModuleInterop",
            ],
            cwd=str(ROOT),
            check=True,
            capture_output=True,
            text=True,
            encoding="utf-8",
        )
        demo_js = (tmp_dir / "data" / "demoProblems.js").as_posix()
        node_script = (
            f"const m = require({json.dumps(demo_js)});"
            "const rows = [];"
            "for (const p of m.DEMO_PROBLEMS) {"
            "  for (const s of p.steps) {"
            "    rows.push({problemId: p.id, stepId: s.id, narration: s.narration});"
            "  }"
            "}"
            "console.log(JSON.stringify(rows));"
        )
        res = subprocess.run(
            ["node", "-e", node_script],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
            encoding="utf-8",
            check=True,
        )
        return json.loads(res.stdout)
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


def call_gemini_tts(api_key: str, model: str, voice: str, spoken_text: str) -> tuple[bytes, str]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [
                    {
                        "text": spoken_text,
                        "speechMetadata": {"style": DEFAULT_STYLE},
                    }
                ],
            }
        ],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {
                        "voiceName": voice,
                    }
                }
            },
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    candidates = data.get("candidates") or []
    parts = (candidates[0].get("content") or {}).get("parts") or []
    for part in parts:
        inline = part.get("inlineData")
        if inline and inline.get("data"):
            return base64.b64decode(inline["data"]), inline.get("mimeType", "")
    raise RuntimeError(f"Gemini TTS 回傳沒有音訊資料: {json.dumps(data, ensure_ascii=False)[:300]}")


def audio_to_mp3(audio_bytes: bytes, mime_type: str, out_path: Path) -> None:
    tmp_path = out_path.with_suffix(".tmp.mp3")
    is_wav = audio_bytes[:4] == b"RIFF" or "wav" in mime_type.lower()
    if is_wav:
        tmp_wav = out_path.with_suffix(".tmp.wav")
        try:
            tmp_wav.write_bytes(audio_bytes)
            cmd = [
                "ffmpeg",
                "-y",
                "-loglevel",
                "error",
                "-i",
                str(tmp_wav),
                "-codec:a",
                "libmp3lame",
                "-b:a",
                "48k",
                str(tmp_path),
            ]
            proc = subprocess.run(cmd, capture_output=True)
        finally:
            tmp_wav.unlink(missing_ok=True)
    else:
        cmd = [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-f",
            "s16le",
            "-ar",
            "24000",
            "-ac",
            "1",
            "-i",
            "pipe:0",
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "48k",
            str(tmp_path),
        ]
        proc = subprocess.run(cmd, input=audio_bytes, capture_output=True)
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg 轉檔失敗: {proc.stderr.decode('utf-8', errors='ignore')}")
    tmp_path.replace(out_path)


def synthesize_one(api_key: str, model: str, voice: str, item: dict, force: bool) -> str:
    out_path = OUT_DIR / f"{item['problemId']}-{item['stepId']}.mp3"
    if not force and out_path.exists() and out_path.stat().st_size > 1500:
        return f"SKIP {out_path.name}"

    spoken = to_speech(item["narration"])
    last_err = None
    for attempt in range(6):
        try:
            audio_bytes, mime_type = call_gemini_tts(api_key, model, voice, spoken)
            audio_to_mp3(audio_bytes, mime_type, out_path)
            size_kb = out_path.stat().st_size / 1024
            time.sleep(1.0)
            return f"OK   {out_path.name} ({size_kb:.1f} KB)"
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", errors="ignore")
            last_err = f"HTTP {e.code}: {body[:200]}"
            if e.code == 429:
                if "PerDay" in body or "per_day" in body:
                    raise RuntimeError(f"每日額度已滿: {body[:300]}") from e
                m = re.search(r'"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"', body)
                wait_s = min(65.0, float(m.group(1)) + 2.0) if m else 20.0
                print(f"  [retry {attempt+1}/6] {out_path.name} -> HTTP 429, sleep {wait_s:.0f}s", flush=True)
                time.sleep(wait_s)
                continue
            print(f"  [retry {attempt+1}/6] {out_path.name} -> {last_err}", flush=True)
            if e.code in (500, 503):
                time.sleep(5.0 * (attempt + 1))
                continue
            raise RuntimeError(last_err) from e
        except Exception as e:
            last_err = str(e)
            print(f"  [retry {attempt+1}/6] {out_path.name} -> {last_err}", flush=True)
            time.sleep(2.0 * (attempt + 1))
    raise RuntimeError(f"失敗 {out_path.name}: {last_err}")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", default=DEFAULT_MODEL)
    parser.add_argument("--voice", default=DEFAULT_VOICE)
    parser.add_argument("--limit", type=int, default=0)
    parser.add_argument("--workers", type=int, default=1)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    socket.setdefaulttimeout(35)
    api_key = load_api_key()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    steps = extract_steps()
    if args.limit > 0:
        steps = steps[: args.limit]

    print(f"準備生成 {len(steps)} 段配音（模型={args.model}，聲線={args.voice}）", flush=True)
    ok_count = 0
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futs = {pool.submit(synthesize_one, api_key, args.model, args.voice, item, args.force): item for item in steps}
        for fut in as_completed(futs):
            msg = fut.result()
            ok_count += 1
            print(f"[{ok_count}/{len(steps)}] {msg}", flush=True)
    print("全部完成！", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
