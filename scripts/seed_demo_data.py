"""
Root wrapper for seed_demo_data.py
Allows running `python scripts/seed_demo_data.py` from repository root.
"""
import sys
from pathlib import Path

# Add backend to sys.path
backend_dir = Path(__file__).resolve().parent.parent / "backend"
sys.path.insert(0, str(backend_dir))

from scripts.seed_demo_data import seed_demo_procurement

if __name__ == "__main__":
    seed_demo_procurement()
