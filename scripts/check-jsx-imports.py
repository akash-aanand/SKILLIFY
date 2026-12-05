import os
import re

ROOT = '/Users/akashanandmaurya/Documents/Skillify/src'

IMPORT_NAMED = re.compile(r'import\s+(?:[A-Za-z0-9_$]+\s*,\s*)?\{([^}]*)\}\s*from\s*["\'][^"\']+["\']', re.S)
IMPORT_DEFAULT = re.compile(r'import\s+([A-Za-z0-9_$]+)\s*(?:,|from)')
DEFINED = re.compile(r'(?:function|const|let|var)\s+([A-Z][A-Za-z0-9_$]*)')
USED = re.compile(r'<([A-Z][A-Za-z0-9_$]*)')

problems = []

for dirpath, _, filenames in os.walk(ROOT):
    for fn in sorted(filenames):
        if not fn.endswith('.jsx'):
            continue
        path = os.path.join(dirpath, fn)
        with open(path, encoding='utf-8') as f:
            src = f.read()

        imported = set()
        for m in IMPORT_NAMED.finditer(src):
            for item in m.group(1).split(','):
                name = item.split(' as ')[-1].strip()
                if name:
                    imported.add(name)
        imported.update(IMPORT_DEFAULT.findall(src))
        imported.update(DEFINED.findall(src))

        missing = sorted(set(USED.findall(src)) - imported)
        if missing:
            problems.append((os.path.relpath(path, ROOT), missing))

for path, missing in problems:
    print(path, '->', ', '.join(missing))
print('\nTotal files with unbound JSX components:', len(problems))
