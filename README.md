# Badgermind

Website for Badgermind Business Consulting and AI Automation (badgermind.in). Plain HTML, CSS and JavaScript, no build step.

| Page | File |
| --- | --- |
| Home | `index.html` |
| Business consulting | `consulting.html` |
| AI automation | `ai-automation.html` |
| AI with Badgermind | `ai-with-badgermind.html` |
| AI toolkit | `toolkit.html`, `toolkit.js`, `kit/` |
| About | `about.html` |
| Service pages | one file per menu item, 15 in all |
| Contact | `contact.html` |

- Colours are at the top of `style.css`.
- Logo: `logo.webp` (header), `logo-white.webp` (footer), `favicon.png`.
- To update the toolkit, edit `kit/toolkit.json` (questions, prompts, tools, skills, connectors). Skill downloads are in `kit/skills/`, each with its licence and source. `kit/catalogue.txt` is for the AI guide page.
- The lead form emails enquiries through FormSubmit, on badgermind.in only.
- Links have no .html: GitHub Pages opens `toolkit.html` at `/toolkit`. Keep the .html on the file names.
