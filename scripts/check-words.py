"""Every text of the window must have a German one in packages/core/words.blood.

Reads the string literals of the files that hold such texts. What looks like words, and is neither
in the table nor listed below as no text of the window, fails; so does an entry nobody uses.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "packages"
FILES = """app/view app/panels app/signs app/marking app/loop app/work state/model state/reader
state/news core/model core/filter host/browser host/secrets net/error net/chat net/helix tray/menu
pages/html""".split()
# Names, keys, protocol and files.
NOT_WORDS = {
    "Lurkn", "English", "Deutsch", "Tab", "Ctrl K", "Ctrl ,", "Ctrl C", "F5", "Lurkn card",
    "Lurkn settings", "Lurkn activity", "{} — Lurkn",
    "Name", "Exec", "Hidden", "Terminal", "XDG_DATA_HOME", "XDG_DATA_DIRS", "client id",
    "Category", "Title", "Status", "Version", "Communications", "Active", "Get", "Activate", "Scroll",
    "Ping", "Event", "Whispers (99+)",  # the last one fits "Whispers ({})"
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


table = literals((ROOT / "core/words.blood").read_text().split("const GERMAN", 1)[1])
keys = {k.replace("{t}", "{}") for k in table[0::2]}
gaps = [(k, g) for k, g in zip(table[0::2], table[1::2]) if len(re.findall(r"{t?}", k)) != len(re.findall(r"{t?}", g))]
bad = [f"words.blood: not the same gaps: {k!r}" for k, _ in gaps]
used = set()
for name in FILES:
    for text in literals((ROOT / f"{name}.blood").read_text()):
        text = text.strip()
        used.add(text)
        if text not in keys and is_words(text):
            bad.append(f"{name}.blood: no German for {text!r}")
bad += [f"words.blood: nobody uses {k!r}" for k in sorted(keys - used)]
print("\n".join(dict.fromkeys(bad)) or f"{len(keys)} texts, all in German")
sys.exit(bool(bad))
