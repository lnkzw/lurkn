"""The compiler does not look into the pages' JavaScript, so Node parses it."""
import pathlib, re, subprocess, sys, tempfile

source = (pathlib.Path(__file__).parent.parent / "packages/pages/html.blood").read_text()
scripts = re.findall(r"<script[^>]*>(.*?)</script>", source, re.S)
if len(scripts) < 2:
    sys.exit("expected the scripts of both pages")
for script in scripts:
    with tempfile.NamedTemporaryFile("w", suffix=".js") as f:
        f.write(re.sub(r"__\w+__", "0", script))
        f.flush()
        subprocess.run(["node", "--check", f.name], check=True)
print(f"{len(scripts)} scripts parse")
