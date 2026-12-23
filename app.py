from flask import Flask, render_template, request, jsonify, Response
import sqlite3
import os
import csv
from io import StringIO

app = Flask(__name__)
DB_PATH = os.path.join(os.path.dirname(__file__), "database.db")


def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("""
        CREATE TABLE IF NOT EXISTS rsvp (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nama TEXT NOT NULL,
            jumlah INTEGER NOT NULL,
            status TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    c.execute("""
        CREATE TABLE IF NOT EXISTS ucapan (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nama TEXT NOT NULL,
            pesan TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()


@app.route("/")
def index():
    return render_template("index.html")


# ---------------- RSVP ----------------
@app.route("/api/rsvp", methods=["POST"])
def simpan_rsvp():
    data = request.get_json() or {}
    nama = (data.get("nama") or "").strip()
    jumlah = int(data.get("jumlah") or 1)
    status = (data.get("status") or "Hadir").strip()
    if not nama:
        return jsonify({"success": False, "message": "Nama wajib diisi."}), 400
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("INSERT INTO rsvp (nama, jumlah, status) VALUES (?, ?, ?)", (nama, jumlah, status))
    conn.commit()
    conn.close()
    return jsonify({"success": True, "message": f"Terima kasih {nama}, RSVP tersimpan!"})


@app.route("/api/rsvp", methods=["GET"])
def list_rsvp():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT id, nama, jumlah, status, created_at FROM rsvp ORDER BY id DESC")
    rows = c.fetchall()
    conn.close()
    return jsonify([
        {"id": r[0], "nama": r[1], "jumlah": r[2], "status": r[3], "waktu": r[4]}
        for r in rows
    ])


# ---------------- UCAPAN ----------------
@app.route("/api/ucapan", methods=["POST"])
def simpan_ucapan():
    data = request.get_json() or {}
    nama = (data.get("nama") or "").strip()
    pesan = (data.get("pesan") or "").strip()
    if not nama or not pesan:
        return jsonify({"success": False, "message": "Nama dan pesan wajib diisi."}), 400
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("INSERT INTO ucapan (nama, pesan) VALUES (?, ?)", (nama, pesan))
    conn.commit()
    conn.close()
    return jsonify({"success": True, "message": "Ucapan berhasil dikirim!"})


@app.route("/api/ucapan", methods=["GET"])
def list_ucapan():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT id, nama, pesan, created_at FROM ucapan ORDER BY id DESC")
    rows = c.fetchall()
    conn.close()
    return jsonify([
        {"id": r[0], "nama": r[1], "pesan": r[2], "waktu": r[3]} for r in rows
    ])


# ---------------- HAPUS DATA ----------------
@app.route("/admin/hapus-rsvp/<int:rsvp_id>", methods=["POST"])
def hapus_rsvp(rsvp_id):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("DELETE FROM rsvp WHERE id = ?", (rsvp_id,))
    conn.commit()
    conn.close()
    return jsonify({"success": True})


@app.route("/admin/hapus-ucapan/<int:ucapan_id>", methods=["POST"])
def hapus_ucapan(ucapan_id):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("DELETE FROM ucapan WHERE id = ?", (ucapan_id,))
    conn.commit()
    conn.close()
    return jsonify({"success": True})


@app.route("/admin/hapus-semua", methods=["POST"])
def hapus_semua():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("DELETE FROM rsvp")
    c.execute("DELETE FROM ucapan")
    conn.commit()
    conn.close()
    return jsonify({"success": True})


# ---------------- PANEL ADMIN ----------------
@app.route("/admin", endpoint="panel_admin")
def panel_admin():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT id, nama, jumlah, status, created_at FROM rsvp ORDER BY id DESC")
    rsvp_rows = c.fetchall()
    c.execute("SELECT id, nama, pesan, created_at FROM ucapan ORDER BY id DESC")
    ucapan_rows = c.fetchall()
    conn.close()

    total_hadir = sum(int(r[2]) for r in rsvp_rows if r[3] == "Hadir")

    rsvp_html = "".join(
        f"""<tr>
            <td>{i}</td>
            <td>{r[1]}</td>
            <td>{r[2]}</td>
            <td>{r[3]}</td>
            <td>{r[4]}</td>
            <td><button class="btn-del" onclick="hapusRsvp({r[0]})">🗑️ Hapus</button></td>
        </tr>"""
        for i, r in enumerate(rsvp_rows, 1)
    ) or '<tr><td colspan="6" style="text-align:center;">Belum ada RSVP</td></tr>'

    ucapan_html = "".join(
        f"""<tr>
            <td>{i}</td>
            <td>{u[1]}</td>
            <td>{u[2]}</td>
            <td>{u[3]}</td>
            <td><button class="btn-del" onclick="hapusUcapan({u[0]})">🗑️ Hapus</button></td>
        </tr>"""
        for i, u in enumerate(ucapan_rows, 1)
    ) or '<tr><td colspan="5" style="text-align:center;">Belum ada ucapan</td></tr>'

    return f"""
    <!DOCTYPE html>
    <html lang="id">
    <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Panel Pengantin</title>
    <style>
        body {{ font-family: Arial, sans-serif; background: #f5e6c8; padding: 20px; color: #3a2518; }}
        h1 {{ color: #8b0000; }}
        h2 {{ margin-top: 30px; color: #4a3525; }}
        table {{ width: 100%; border-collapse: collapse; margin-bottom: 20px; background: #fff8e7; }}
        th, td {{ border: 1px solid #4a3525; padding: 8px; text-align: left; font-size: 14px; }}
        th {{ background: #4a3525; color: #fff; }}
        .stat {{ font-size: 18px; margin-bottom: 10px; font-weight: bold; }}
        .wrap {{ max-width: 1000px; margin: 0 auto; }}
        .btn-del {{
            background: #c62828; color: #fff; border: none;
            padding: 4px 10px; border-radius: 4px; cursor: pointer; font-size: 12px;
        }}
        .btn-del:hover {{ background: #8e0000; }}
        .btn-clear {{
            background: #4a3525; color: #fff; border: none;
            padding: 10px 18px; border-radius: 4px; cursor: pointer;
            font-size: 14px; margin-bottom: 15px;
        }}
        .btn-export {{
            background: #2e7d32; color: #fff; border: none;
            padding: 10px 18px; border-radius: 4px; cursor: pointer;
            font-size: 14px; margin-bottom: 15px; text-decoration: none;
            display: inline-block; margin-right: 8px;
        }}
    </style>
    </head>
    <body>
        <div class="wrap">
            <h1>📋 Panel Pengantin</h1>
            <div class="stat">Total RSVP: {len(rsvp_rows)}</div>
            <div class="stat">Total Perkiraan Hadir: {total_hadir} orang</div>
            <div class="stat">Total Ucapan: {len(ucapan_rows)}</div>

            <a href="/export-rsvp.csv" class="btn-export">⬇️ Export RSVP (CSV)</a>
            <button class="btn-clear" onclick="hapusSemua()">🗑️ Hapus Semua Data</button>

            <h2>📋 Daftar RSVP</h2>
            <table>
                <tr><th>No</th><th>Nama</th><th>Jumlah</th><th>Status</th><th>Waktu</th><th>Aksi</th></tr>
                {rsvp_html}
            </table>

            <h2>💌 Daftar Ucapan &amp; Doa</h2>
            <table>
                <tr><th>No</th><th>Nama</th><th>Pesan</th><th>Waktu</th><th>Aksi</th></tr>
                {ucapan_html}
            </table>
        </div>

        <script>
        async function hapusRsvp(id) {{
            if (!confirm('Hapus RSVP ini?')) return;
            await fetch('/admin/hapus-rsvp/' + id, {{ method: 'POST' }});
            location.reload();
        }}
        async function hapusUcapan(id) {{
            if (!confirm('Hapus ucapan ini?')) return;
            await fetch('/admin/hapus-ucapan/' + id, {{ method: 'POST' }});
            location.reload();
        }}
        async function hapusSemua() {{
            if (!confirm('Yakin hapus SEMUA data RSVP dan Ucapan?')) return;
            await fetch('/admin/hapus-semua', {{ method: 'POST' }});
            location.reload();
        }}
        </script>
    </body>
    </html>
    """


# ---------------- EXPORT CSV ----------------
@app.route("/export-rsvp.csv")
def export_rsvp():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT nama, jumlah, status, created_at FROM rsvp ORDER BY id DESC")
    rows = c.fetchall()
    conn.close()

    si = StringIO()
    w = csv.writer(si)
    w.writerow(["Nama", "Jumlah", "Status", "Waktu"])
    w.writerows(rows)

    return Response(
        si.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=rsvp.csv"},
    )


if __name__ == "__main__":
    init_db()
    app.run(debug=True, host="0.0.0.0", port=5000)