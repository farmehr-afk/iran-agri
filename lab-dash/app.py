# -*- coding: utf-8 -*-
"""
لابراتوار دش — نسخه محلی (بازسازی ماژول اتوماسیون اداری + شل ادمین)
اجرا:  python app.py   →  http://127.0.0.1:8080
"""
import os
import secrets
import sqlite3
import uuid
from datetime import datetime
from functools import wraps

from flask import (Flask, render_template, request, redirect, url_for,
                   session, flash, send_from_directory, abort, jsonify)
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "labdash.db")
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

app = Flask(__name__)
app.secret_key = "lab-dash-local-secret-key-change-me"

# ---------------------------------------------------------------------------
# دیتابیس
# ---------------------------------------------------------------------------

def db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    conn = db()
    conn.executescript("""
    CREATE TABLE IF NOT EXISTS users (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        name          TEXT NOT NULL,
        phone         TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role          TEXT NOT NULL DEFAULT 'personnel',  -- admin | personnel
        email         TEXT DEFAULT '',
        created_at    TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS letters (
        id             INTEGER PRIMARY KEY AUTOINCREMENT,
        sender_id      INTEGER NOT NULL REFERENCES users(id),
        receiver_id    INTEGER NOT NULL REFERENCES users(id),
        title          TEXT NOT NULL DEFAULT '',
        body           TEXT NOT NULL DEFAULT '',
        seen           INTEGER NOT NULL DEFAULT 0,           -- 0 جدید / 1 دیده‌شده
        confirm_status INTEGER NOT NULL DEFAULT 0,           -- 0 در انتظار / 1 تایید / -1 عدم تایید
        confirm_note   TEXT NOT NULL DEFAULT '',
        confirmed_at   TEXT,
        created_at     TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS attachments (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        letter_id  INTEGER NOT NULL REFERENCES letters(id) ON DELETE CASCADE,
        path       TEXT NOT NULL,
        orig_name  TEXT NOT NULL,
        file_type  TEXT NOT NULL DEFAULT 'file'            -- image | video | file
    );
    """)

    # کاربران اولیه — فقط بار اول
    if conn.execute("SELECT COUNT(*) c FROM users").fetchone()["c"] == 0:
        seed = [
            # (id, name, phone)  — همان شناسه‌های دراپ‌داون نسخه اصلی
            (445, "مرضیه صادقیان",   "09120000445"),
            (446, "صفیه چهارخطی",    "09120000446"),
            (447, "مرتضی صادقیان",   "09120000447"),
            (448, "مهدیه عارف مقدم", "09120000448"),
            (451, "خانم شکوهی",      "09120000451"),
            (452, "فرشید شاهوردی",   "09120000452"),
            (453, "خانم محسنی",      "09120000453"),
            (486, "رضا زمانپور",     "09120000486"),
            (489, "مهرداد فرامهر",   "09120000489"),
        ]
        now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        # ادمین
        conn.execute(
            "INSERT INTO users (id, name, phone, password_hash, role, email, created_at)"
            " VALUES (1, 'مدیر - لابراتوار دش', '09121111111', ?, 'admin', 'admin@gmail.com', ?)",
            (generate_password_hash("admin123"), now))
        for uid, name, phone in seed:
            conn.execute(
                "INSERT INTO users (id, name, phone, password_hash, role, email, created_at)"
                " VALUES (?, ?, ?, ?, 'personnel', '', ?)",
                (uid, name, phone, generate_password_hash("123456"), now))
    conn.commit()
    conn.close()


# ---------------------------------------------------------------------------
# تاریخ شمسی
# ---------------------------------------------------------------------------

import jdatetime


def jalali(dt_str):
    """'2026-11-21 14:33:07' → '1405-08-30 14:33'"""
    try:
        dt = datetime.strptime(str(dt_str), "%Y-%m-%d %H:%M:%S")
    except ValueError:
        return str(dt_str)
    jd = jdatetime.date.fromgregorian(date=dt.date())
    return f"{jd.year:04d}-{jd.month:02d}-{jd.day:02d} {dt.strftime('%H:%M')}"


app.jinja_env.filters["jalali"] = jalali


# ---------------------------------------------------------------------------
# احراز هویت
# ---------------------------------------------------------------------------

def current_user():
    uid = session.get("uid")
    if not uid:
        return None
    conn = db()
    u = conn.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
    conn.close()
    return u


def login_required(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        if not current_user():
            return redirect(url_for("login_page"))
        return f(*args, **kwargs)
    return wrapper


@app.context_processor
def inject_globals():
    user = current_user()
    unread = 0
    pending_confirm = 0
    sent_count = 0
    if user:
        conn = db()
        unread = conn.execute(
            "SELECT COUNT(*) c FROM letters WHERE receiver_id=? AND seen=0",
            (user["id"],)).fetchone()["c"]
        pending_confirm = conn.execute(
            "SELECT COUNT(*) c FROM letters WHERE sender_id=? AND confirm_status=0",
            (user["id"],)).fetchone()["c"]
        sent_count = conn.execute(
            "SELECT COUNT(*) c FROM letters WHERE sender_id=?",
            (user["id"],)).fetchone()["c"]
        conn.close()
    return {
        "cur_user": user,
        "unread_count": unread,
        "pending_confirm_count": pending_confirm,
        "sent_count": sent_count,
        "notif_count": unread + pending_confirm,
    }


def _csrf_token():
    if "_token" not in session:
        session["_token"] = secrets.token_hex(20)
    return session["_token"]


app.jinja_env.globals["csrf_token"] = _csrf_token


@app.before_request
def csrf_protect():
    if request.method == "POST":
        token = session.get("_token")
        if request.is_json:
            sent = (request.get_json(silent=True) or {}).get("_token")
        else:
            sent = request.form.get("_token")
        if not token or sent != token:
            abort(403)


# ---------------------------------------------------------------------------
# مسیرهای عمومی
# ---------------------------------------------------------------------------

@app.route("/")
def index():
    return redirect(url_for("admin_home") if current_user() else url_for("login_page"))


@app.route("/login/page")
def login_page():
    return render_template("login.html")


@app.route("/login/user-login", methods=["POST"])
def user_login():
    phone = (request.form.get("phone_number") or "").strip()
    password = request.form.get("password") or ""
    conn = db()
    u = conn.execute("SELECT * FROM users WHERE phone=?", (phone,)).fetchone()
    conn.close()
    if u and check_password_hash(u["password_hash"], password):
        session["uid"] = u["id"]
        session.permanent = True
        return redirect(url_for("admin_home"))
    flash("شماره موبایل یا رمز عبور نادرست است", "error")
    return redirect(url_for("login_page"))


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return redirect(url_for("login_page"))


@app.route("/uploads/<path:filename>")
@login_required
def uploads(filename):
    return send_from_directory(UPLOAD_DIR, filename, as_attachment=False)


# ---------------------------------------------------------------------------
# داشبورد
# ---------------------------------------------------------------------------

@app.route("/admin")
@login_required
def admin_home():
    conn = db()
    all_letters = conn.execute("SELECT COUNT(*) c FROM letters").fetchone()["c"]
    conn.close()
    return render_template("dashboard.html", all_letters_count=all_letters)


# ---------------------------------------------------------------------------
# اتوماسیون اداری — ماژول نامه‌ها
# ---------------------------------------------------------------------------

def letter_list(where, params, tab_title, active):
    conn = db()
    rows = conn.execute(f"""
        SELECT l.*, s.name sender_name, r.name receiver_name
        FROM letters l
        JOIN users s ON s.id = l.sender_id
        JOIN users r ON r.id = l.receiver_id
        WHERE {where}
        ORDER BY l.created_at DESC, l.id DESC
    """, params).fetchall()
    atts = conn.execute("SELECT * FROM attachments").fetchall()
    conn.close()
    by_letter = {}
    for a in atts:
        by_letter.setdefault(a["letter_id"], []).append(a)
    return render_template("letters_list.html", letters=rows,
                           attachments_by_letter=by_letter,
                           tab_title=tab_title, active_tab=active)


@app.route("/admin/accounting/letters")
@login_required
def letters_compose():
    conn = db()
    personnel = conn.execute(
        "SELECT id, name FROM users ORDER BY id").fetchall()
    conn.close()
    return render_template("letters_compose.html", personnel=personnel)


@app.route("/admin/accounting/letters", methods=["POST"])
@login_required
def letters_send():
    receiver_id = request.form.get("receiver_id")
    title = (request.form.get("title") or "").strip()
    body = (request.form.get("body") or "").strip()
    if not receiver_id:
        flash("گیرنده را انتخاب کنید", "error")
        return redirect(url_for("letters_compose"))

    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    conn = db()
    cur = conn.execute(
        "INSERT INTO letters (sender_id, receiver_id, title, body, created_at)"
        " VALUES (?,?,?,?,?)",
        (session["uid"], int(receiver_id), title, body, now))
    letter_id = cur.lastrowid

    files = request.files.getlist("file_letter[]")
    types = request.form.getlist("type_file[]")
    for i, f in enumerate(files):
        if not f or not f.filename:
            continue
        ftype = types[i] if i < len(types) else "file"
        ext = os.path.splitext(secure_filename(f.filename))[1]
        fname = f"{uuid.uuid4().hex}{ext}"
        f.save(os.path.join(UPLOAD_DIR, fname))
        conn.execute(
            "INSERT INTO attachments (letter_id, path, orig_name, file_type)"
            " VALUES (?,?,?,?)", (letter_id, fname, f.filename, ftype))
    conn.commit()
    conn.close()
    flash("پیام با موفقیت ارسال شد", "success")
    return redirect(url_for("letters_sender_list"))


@app.route("/admin/accounting/letters-received")
@login_required
def letters_received():
    u = current_user()
    # باز کردن صندوق یعنی پیام‌ها دیده شده‌اند
    conn = db()
    conn.execute("UPDATE letters SET seen=1 WHERE receiver_id=? AND seen=0", (u["id"],))
    conn.commit()
    conn.close()
    return letter_list("l.receiver_id=?", (u["id"],), "پیام های دریافتی", "received")


@app.route("/admin/accounting/letters-sender")
@login_required
def letters_sender_list():
    u = current_user()
    return letter_list("l.sender_id=?", (u["id"],), "پیام های ارسال شده", "sender")


@app.route("/admin/accounting/letter-all")
@login_required
def letter_all():
    u = current_user()
    if u["role"] == "admin":
        return letter_list("1=1", (), "لیست همه پیام ها", "all")
    return letter_list("(l.sender_id=? OR l.receiver_id=?)",
                       (u["id"], u["id"]), "لیست همه پیام ها", "all")


@app.route("/admin/accounting/letter-not-confirm")
@login_required
def letter_not_confirm():
    u = current_user()
    return letter_list("l.confirm_status=0 AND l.sender_id=?",
                       (u["id"],), "پیام های تایید نشده", "not-confirm")


@app.route("/api/letter/<int:letter_id>/confirm", methods=["POST"])
@login_required
def letter_confirm(letter_id):
    data = request.get_json(silent=True) or {}
    if (data.get("_token") or "") != session.get("_token"):
        return jsonify({"status": 403, "message": "توکن نامعتبر"}), 403
    accept = bool(data.get("accept"))
    note = (data.get("text") or "").strip()
    u = current_user()
    conn = db()
    row = conn.execute("SELECT * FROM letters WHERE id=?", (letter_id,)).fetchone()
    if not row or row["receiver_id"] != u["id"]:
        conn.close()
        return jsonify({"status": 404, "message": "پیام یافت نشد"}), 404
    conn.execute(
        "UPDATE letters SET confirm_status=?, confirm_note=?, confirmed_at=? WHERE id=?",
        (1 if accept else -1, note,
         datetime.now().strftime("%Y-%m-%d %H:%M:%S"), letter_id))
    conn.commit()
    conn.close()
    return jsonify({"status": 200, "message": "با موفقیت ثبت شد"})


@app.route("/api/letter/<int:letter_id>", methods=["GET"])
@login_required
def letter_detail(letter_id):
    u = current_user()
    conn = db()
    row = conn.execute("""
        SELECT l.*, s.name sender_name, r.name receiver_name
        FROM letters l
        JOIN users s ON s.id = l.sender_id
        JOIN users r ON r.id = l.receiver_id
        WHERE l.id=?
    """, (letter_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"status": 404}), 404
    if u["role"] != "admin" and u["id"] not in (row["sender_id"], row["receiver_id"]):
        conn.close()
        return jsonify({"status": 403}), 403
    atts = conn.execute(
        "SELECT * FROM attachments WHERE letter_id=?", (letter_id,)).fetchall()
    conn.close()
    return jsonify({
        "status": 200,
        "data": {
            "id": row["id"],
            "sender_name": row["sender_name"],
            "receiver_name": row["receiver_name"],
            "title": row["title"],
            "body": row["body"],
            "created_at": jalali(row["created_at"]),
            "confirm_status": row["confirm_status"],
            "confirm_note": row["confirm_note"],
            "attachments": [
                {"id": a["id"], "orig_name": a["orig_name"],
                 "file_type": a["file_type"], "url": url_for("uploads", fn=a["path"])}
                for a in atts
            ],
        },
    })


@app.route("/api/letter/<int:letter_id>/delete", methods=["POST"])
@login_required
def letter_delete(letter_id):
    if (request.form.get("_token") or "") != session.get("_token"):
        abort(403)
    u = current_user()
    conn = db()
    row = conn.execute("SELECT * FROM letters WHERE id=?", (letter_id,)).fetchone()
    if not row or (u["role"] != "admin" and row["sender_id"] != u["id"]):
        conn.close()
        abort(403)
    for a in conn.execute("SELECT * FROM attachments WHERE letter_id=?",
                          (letter_id,)).fetchall():
        try:
            os.remove(os.path.join(UPLOAD_DIR, a["path"]))
        except OSError:
            pass
    conn.execute("DELETE FROM attachments WHERE letter_id=?", (letter_id,))
    conn.execute("DELETE FROM letters WHERE id=?", (letter_id,))
    conn.commit()
    conn.close()
    return jsonify({"status": 200, "message": "حذف شد"})


# ---------------------------------------------------------------------------
if __name__ == "__main__":
    init_db()
    app.run(host="127.0.0.1", port=8080, debug=False)
