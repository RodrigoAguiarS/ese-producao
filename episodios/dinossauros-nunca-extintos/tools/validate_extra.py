"""Only thumbnail checks; never approves or validates the movie."""
import sys
from pathlib import Path
P=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(P.parents[1]/'tools'))
from check_thumbnail import main
raise SystemExit(main(P))
