# Voice test lab

The tools used to stress test the voice behind Nice Try.

- `stress.py` runs a battery of hard lines and builds a page to listen through
- `auto.py` mutates lines that sound suspicious
- `app.py` is a small local page for trying lines by hand

## Run it
From this folder, with Python 3.10+:

    pip install -r requirements.txt
    cp .env.example .env    # add your key; never commit .env
    python stress.py --dry  # shows what would run, spends nothing
    python app.py           # http://localhost:8000

A flagged line is a lead to check by ear, not a confirmed bug.
