import os
import sqlite3
import subprocess
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[1]


def run_seed(database: Path):
    env = {**os.environ, "DATABASE_URL": f"sqlite:///{database.as_posix()}", "PYTHONIOENCODING": "utf-8"}
    subprocess.run(
        [sys.executable, str(BACKEND / "scripts" / "seed_demo_data.py")],
        cwd=database.parent, env=env, check=True, capture_output=True,
    )


def test_running_the_seed_again_keeps_existing_data(tmp_path):
    database = tmp_path / "seed.db"
    run_seed(database)
    with sqlite3.connect(database) as db:
        db.execute("UPDATE projects SET name = 'My own project'")

    run_seed(database)

    with sqlite3.connect(database) as db:
        names = db.execute("SELECT name FROM projects").fetchall()
    db.close()
    assert names == [("My own project",)]


def test_seed_replaces_the_old_sample_project(tmp_path):
    database = tmp_path / "seed.db"
    run_seed(database)
    with sqlite3.connect(database) as db:
        db.execute("UPDATE projects SET name = 'Enterprise Cloud & Cybersecurity Modernization'")

    run_seed(database)

    with sqlite3.connect(database) as db:
        names = db.execute("SELECT name FROM projects").fetchall()
        vendors = db.execute("SELECT COUNT(*) FROM vendors").fetchone()[0]
    db.close()
    assert names == [("CNC Machining Line for Brake Components",)]
    assert vendors == 3
