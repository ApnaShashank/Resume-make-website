# Resume-make-website — Resume Maker Website (React + Vite)

A resume-making website built with React 19 and Vite. Based on its dependencies, the app works with real resume documents: it can read PDF files (pdfjs-dist) and Word files (mammoth), generate Word documents (docx), print a resume (react-to-print), render pages to canvas (html2canvas), and uses the Cohere AI SDK — alongside a `server/` folder in the repo. Routing is handled by React Router.

## Tech stack

- React 19 + React DOM, React Router 7
- Vite 7 (with `@vitejs/plugin-react`)
- Tailwind CSS 4 (via `@tailwindcss/vite`)
- Document handling: pdfjs-dist, mammoth, docx, html2canvas, react-to-print
- Cohere AI SDK (`cohere-ai`)
- Animation: Framer Motion / Motion, GSAP, OGL
- Lucide React and React Icons
- ESLint

## How to run

```bash
git clone https://github.com/ApnaShashank/Resume-make-website.git
cd Resume-make-website
npm install
npm run dev
```

Other scripts from `package.json`:

```bash
npm run build    # production build
npm run preview  # preview the build
npm run lint     # lint
```

## Project structure

- `src/` — React application source (entry: `src/main.jsx`)
- `server/` — server-side code folder
- `public/` — static assets
- `index.html` — Vite entry page
- `vite.config.js`, `eslint.config.js` — project configuration

## Author

**Shashank Gupta** — [GitHub](https://github.com/ApnaShashank) · [Portfolio](https://shashankqoder.vercel.app)
