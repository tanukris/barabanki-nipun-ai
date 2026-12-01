# MASAULI NIPUN AI 2.0

Bilingual Hindi/English academic assistant with an inbuilt directory of 108 Masauli Block schools.

## Included
- Responsive chat interface, Hindi/English toggle, quick prompts
- Netlify Function AI endpoint with clearer errors, timeout and response parsing
- Local school directory: 108 schools (89 PS, 19 Composite), search by school name or UDISE code
- Footer credit: CRAFTED BY UMESH VERMA | ARP MATHS | MASAULI, BARABANKI

## Deploy to Netlify
1. Upload/replace project files in the GitHub repository (or deploy the ZIP manually).
2. Netlify site configuration: Publish directory `.`; Functions directory `netlify/functions`.
3. Environment variable `OPENAI_API_KEY` must be set in Netlify only. Never put it in browser files or share it in chat.
4. Optional `OPENAI_MODEL` (defaults to `gpt-4.1-mini`).
5. Trigger a fresh deploy after changes.

## Notes
The directory is an embedded local list, not a live UDISE+, Prerna, NIPUN+ or government database connection. Teacher data is not included yet. Verify assessment dates, benchmarks and official instructions with BEO/DIET before acting.
