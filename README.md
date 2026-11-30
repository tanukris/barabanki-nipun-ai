# BARABANKI NIPUN AI — Netlify Project

Bilingual Hindi + English academic assistant for teachers of Barabanki District, Uttar Pradesh.

## Deploy
1. Extract this ZIP.
2. Netlify → Add new site → Deploy manually; drag the extracted project folder contents, or connect the folder through Git.
3. For full AI responses, open Site configuration → Environment variables and add `OPENAI_API_KEY` (secret).
4. Optional: add `OPENAI_MODEL` (defaults to `gpt-4.1-mini` in the function).
5. Redeploy after adding variables.

Without an API key, the site still runs with a small built-in FAQ fallback; it will not provide broad generative AI responses.

## Local development
Install Netlify CLI (`npm install -g netlify-cli`) and run `netlify dev` from this folder.

## Safety and accuracy
- Never put the API key in HTML, CSS or browser JavaScript.
- Assessment dates and targets in the assistant instructions are planning details previously shared in the project conversation. Verify them against the latest BEO/DIET official instructions.
- Do not enter student names, phone numbers, marks or other identifiable student data.
- This site does not connect to NIPUN+, Prerna Portal, UDISE+ or government databases.
- Footer credit: Umesh Verma | ARP Maths | Masauli | Barabanki.
