import os
import re
import subprocess
import sys
import threading
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
ENV_FILE = BASE_DIR / ".env"
TUNNEL_PATTERN = re.compile(r"https://[a-zA-Z0-9-]+\.trycloudflare\.com")


def update_env_file(new_url: str) -> None:
    if not ENV_FILE.exists():
        return

    lines = ENV_FILE.read_text(encoding="utf-8").splitlines()
    updated_lines = []
    found_site_url = False
    found_auth_url = False

    for line in lines:
        if line.startswith("NEXT_PUBLIC_SITE_URL="):
            updated_lines.append(f'NEXT_PUBLIC_SITE_URL="{new_url}"')
            found_site_url = True
        elif line.startswith("AUTH_URL="):
            updated_lines.append(f'AUTH_URL="{new_url}"')
            found_auth_url = True
        else:
            updated_lines.append(line)

    if not found_site_url:
        updated_lines.append(f'NEXT_PUBLIC_SITE_URL="{new_url}"')
    if not found_auth_url:
        updated_lines.append(f'AUTH_URL="{new_url}"')

    ENV_FILE.write_text("\n".join(updated_lines) + "\n", encoding="utf-8")


def copy_to_clipboard(text: str) -> None:
    try:
        subprocess.run(["clip"], input=text.encode("utf-8"), check=True)
    except Exception:
        pass


def drain_stream(stream) -> None:
    for _ in stream:
        pass


def kill_process_tree(proc: subprocess.Popen | None) -> None:
    if proc and proc.poll() is None:
        subprocess.run(
            ["taskkill", "/F", "/T", "/PID", str(proc.pid)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )


def main() -> None:
    os.system("cls")
    print("=================================================================")
    print("  KITSUNE PLATFORMASI ISHGA TUSHIRILMOQDA...")
    print("=================================================================\n")
    print("[1/3] Cloudflare Tunnel yaratilmoqda, kuting...")

    cf_proc = subprocess.Popen(
        ["cloudflared", "tunnel", "--url", "http://localhost:3000"],
        cwd=str(BASE_DIR),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        encoding="utf-8",
        errors="replace",
        bufsize=1,
    )

    tunnel_url = None
    assert cf_proc.stdout is not None

    for line in cf_proc.stdout:
        match = TUNNEL_PATTERN.search(line)
        if match:
            tunnel_url = match.group(0)
            break

    if not tunnel_url:
        print("XATO: Cloudflare Tunnel havolasi olinmadi. Internetni tekshiring.")
        kill_process_tree(cf_proc)
        sys.exit(1)

    threading.Thread(target=drain_stream, args=(cf_proc.stdout,), daemon=True).start()

    print("[2/3] .env fayli yangi domen bilan avtomatik yangilanmoqda...")
    update_env_file(tunnel_url)

    callback_url = f"{tunnel_url}/api/auth/callback/google"
    copy_to_clipboard(callback_url)

    print("\n=================================================================")
    print("  YANGI VAQTINCHALIK DOMEN TAYYOR!")
    print("=================================================================")
    print(f"  Sayt havolasi       : {tunnel_url}")
    print(f"  Google Redirect URI : {callback_url}")
    print("  (Redirect URI avtomatik buferga nusxalandi - Ctrl+V bosing)")
    print("  Google Console      : https://console.cloud.google.com/apis/credentials")
    print("=================================================================\n")
    print("[3/3] Next.js sayt serveri ishga tushirilmoqda (to'xtatish: Ctrl+C)...\n")

    next_proc = subprocess.Popen(
        ["npm.cmd", "run", "start"],
        cwd=str(BASE_DIR),
    )

    try:
        next_proc.wait()
    except KeyboardInterrupt:
        print("\nServer va tunnel to'xtatilmoqda...")
    finally:
        kill_process_tree(next_proc)
        kill_process_tree(cf_proc)
        print("Barcha jarayonlar to'xtatildi.")


if __name__ == "__main__":
    main()