"""Every text of the window must be in packages/core/words.blood (German) and in the table
of every other language beside it.

Reads the string literals of the files that hold such texts. What looks like words, and is neither
in the table nor listed below as no text of the window, fails; so does an entry nobody uses.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "packages"
FILES = """app/view app/places app/tips app/panels app/options state/options state/rules app/signs app/marking app/loop app/work state/model state/reader state/shelf state/find
state/news core/model core/filter core/theme host/browser host/themes tray/scheme host/secrets net/error net/youtube state/youtube net/chat net/helix tray/menu
pages/html""".split()
# Names, keys, protocol and files.
NOT_WORDS = {"Kai", "Mia", 
    "Lurkn", "RATE_LIMIT_EXCEEDED", "API_KEY_", "SERVICE_DISABLED", "still there", "English", "Deutsch", "Tab", "Ctrl K", "Ctrl ,", "Ctrl C", "F5", "Ctrl O", "Alt ↑ / ↓", "Ctrl Shift W", "Ctrl End", "Page ↑ / ↓", "Ctrl + / −", "Esc", "Lurkn started", "Lurkn card",
    "Lurkn settings", "YouTube: {}", "Lurkn activity", "{} — Lurkn",
    "Name", "Exec", "Hidden", "Terminal", "XDG_DATA_HOME", "XDG_CONFIG_HOME", "This is a test message from Lurkn", "Kappa", "{}Kappa", "LURKN_CONFIG_DIR", "Read", "XDG_DATA_DIRS", "client id",
    "Category", "Title", "Status", "Version", "Communications", "Active", "Get", "Activate", "Scroll",
    "Hello", "Ping", "Event", "Whispers (99+)",  # the last one fits "Whispers ({})"
}
SKIP = re.compile(r"^(https?:|/|--|\[|\{[^}]|<|#)|[<>=;]|^[A-Z][A-Za-z]*(-[A-Z]|$)|__|%")


def literals(source):
    """The string literals, each `${...}` or `$name` as `{}`. Raw strings and comments are left out."""
    source = re.sub(r"^\s*//.*$", "", source, flags=re.M)
    source = re.sub(r'r(#+)".*?"\1', "", source, flags=re.S)
    out, i = [], 0
    while i < len(source):
        if source[i] == "'":
            end = re.compile(r"'(\\.|[^'\\])'").match(source, i)
            i = end.end() if end else i + 1
            continue
        if source[i] == '"':
            text, i = one(source, i + 1, out)
            out.append(text)
            continue
        if source.startswith("//", i):
            i = source.find("\n", i)
            if i < 0:
                break
        i += 1
    return out


def one(source, i, out):
    text = ""
    while source[i] != '"':
        if source[i] == "\\":
            text += {"n": "\n", "t": "\t"}.get(source[i + 1], source[i + 1])
            i += 2
        elif source.startswith("$$", i):
            text += "$"
            i += 2
        elif source.startswith("${", i):
            depth, i = 1, i + 2
            while depth:
                if source[i] == '"':
                    inner, i = one(source, i + 1, out)
                    out.append(inner)
                    continue
                depth += {"{": 1, "}": -1}.get(source[i], 0)
                i += 1
            text += "{}"
        elif source[i] == "$" and re.match(r"[A-Za-z_]", source[i + 1]):
            i = re.compile(r"\w+").match(source, i + 1).end()
            text += "{}"
        else:
            text += source[i]
            i += 1
    return text, i + 1


def is_words(text):
    bare = text.replace("{}", " ").strip()
    if text in NOT_WORDS or not re.search(r"[A-Za-z]{3}", bare):
        return False
    if SKIP.search(text) and not re.fullmatch(r"[A-Z][a-z]+", text):
        return "%u is" in text
    return bool(re.search(r"[A-Za-z,:] [A-Za-z(]", bare) or re.match(r"[A-Z]", bare))


def table(file, name):
    return literals((ROOT / f"core/{file}.blood").read_text().split(f"const {name}", 1)[1])


def gaps(text):
    return re.findall(r"{t?}", text)


german = table("words", "GERMAN")
keys = {k.replace("{t}", "{}") for k in german[0::2]}
bad = []
TABLES = {"words": "GERMAN", "words_fr": "FRENCH", "words_es": "SPANISH", "words_it": "ITALIAN", "words_ru": "RUSSIAN"}
for file, name in TABLES.items():
    theirs = table(file, name)
    for key in sorted(set(german[0::2]) ^ set(theirs[0::2])):
        bad.append(f"{file}.blood: only one of it and words.blood has {key!r}")
    if not bad and theirs[0::2] != german[0::2]:
        bad.append(f"{file}.blood: the keys are in another order than in words.blood")
    bad += [f"{file}.blood: not the same gaps: {k!r}" for k, t in zip(theirs[0::2], theirs[1::2]) if gaps(k) != gaps(t)]
used = set()
for name in FILES:
    for text in literals((ROOT / f"{name}.blood").read_text()):
        text = text.strip()
        used.add(text)
        if text not in keys and is_words(text):
            bad.append(f"{name}.blood: no translation of {text!r}")
bad += [f"words.blood: nobody uses {k!r}" for k in sorted(keys - used)]
print("\n".join(dict.fromkeys(bad)) or f"{len(keys)} texts, each in {len(TABLES)} languages")
sys.exit(bool(bad))
