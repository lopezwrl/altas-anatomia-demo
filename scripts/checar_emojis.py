import re, glob

# Check src files for emojis
emoji_pattern = re.compile(r'[\U00010000-\U0010ffff]|[\u2600-\u26ff]|[\u2700-\u27bf]')

found = 0
for ext in ['ts', 'html', 'css']:
    for p in glob.glob(f'src/**/*.{ext}', recursive=True) + glob.glob(f'*.{ext}'):
        with open(p, 'r', encoding='utf-8') as f:
            for idx, line in enumerate(f, 1):
                m = emoji_pattern.search(line)
                if m:
                    print(f'Emoji found in {p}:{idx} -> {line.strip()}')
                    found += 1

print(f'Done! Total emojis found: {found}')

