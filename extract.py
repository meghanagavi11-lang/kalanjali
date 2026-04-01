import os
import re

log_dir = r"C:\Users\Dell\.gemini\antigravity\brain\533c14c0-92b4-47ca-891b-356bd0a9b118\.system_generated\logs"
html_content = ""

for f in os.listdir(log_dir):
    if f.endswith(('.txt', '.md', '.log')):
        try:
            with open(os.path.join(log_dir, f), 'r', encoding='utf-8', errors='ignore') as file:
                content = file.read()
                match = re.search(r"<!DOCTYPE html>[\s\S]*?</html>", content)
                if match:
                    html_content = match.group(0)
                    break
        except Exception:
            pass

if html_content:
    with open(r"c:\Users\Dell\Desktop\kalanjali 2k26\index.html", 'w', encoding='utf-8') as file:
        file.write(html_content)
    print("Successfully extracted and saved index.html!")
else:
    print("Could not find the HTML code in the conversation logs.")
