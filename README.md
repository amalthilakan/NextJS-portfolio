# Amal Thilakan — Portfolio

Personal portfolio site built with Next.js. It is a single page (hero, about, skills, projects, experience, contact) with a small Color Palette Generator tool. Projects, experience and skills are stored as JSON files and edited through a local, password-protected admin panel.

## Features

- **Sidebar navigation**: a fixed left sidebar with an animated menu. It folds into an icon rail, and the choice is remembered between visits. On mobile it becomes a slide-in drawer.
- **Interactive background**: a WebGL grid that lights up around the cursor and pulses on click.
- **3D lanyard badge** in the hero: drag it, throw it, or click to flip between the photo and the illustration.
- **Animated resume download**: real download progress shown as a progress ring, with a burst animation when the download finishes.
- **Selectable cursor**: smooth arrow, dot, or the normal system cursor, chosen in the admin panel.
- **Dark mode only**: the site always renders in dark mode.
- **Contact form** that sends email through Gmail.
- **Color Palette Generator** at `/tools/color-palette-generator`.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion · three.js · Lenis (smooth scroll) · Nodemailer

## Getting started

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

| Script | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

> Don't run `npm run build` while `npm run dev` is running. Both use the `.next` folder, and the dev server can end up serving stale CSS. If that happens, stop the dev server, delete `.next`, and start it again.

## Environment variables

Create `.env.local` in the project root. It is gitignored, so it is never committed.

```bash
# Password for the local admin panel (/admin)
ADMIN_PASSWORD=choose-a-strong-password

# Contact form: Gmail address and a Gmail app password
EMAIL_USER=you@gmail.com
EMAIL_PASS=your-gmail-app-password
```

- `ADMIN_PASSWORD`: if it is missing, the admin panel stays locked.
- `EMAIL_USER` / `EMAIL_PASS`: if they are missing, the contact form returns an error. `EMAIL_PASS` must be a Gmail [app password](https://support.google.com/accounts/answer/185833), not your normal Gmail password. Set the same variables in your hosting provider's settings for the live site.

## Editing content (admin panel)

Projects, experience and skills are stored in `data/*.json`, and the sections read them at build time. Edit them through the admin panel rather than by hand.

1. Run `npm run dev` and open <http://localhost:3000/admin>.
2. Sign in with `ADMIN_PASSWORD`.
3. Use the tabs:
   - **Experience**: companies, roles, dates, highlights and company logos.
   - **Projects**: title, description, tags, image and links.
   - **Skills**: categories and skills, each with an icon picked from a list.
   - **Settings**: the site cursor (smooth arrow, dot, or off).
   - **Publish**: commit the content changes, and optionally push them to GitHub.
4. Press **Save to file** on each tab you changed, then use **Publish**.

### How images are handled

- Uploads go to `public/projects/` and `public/logos/`, and each file gets a unique name, so the new image always shows instead of a cached copy.
- When you save, images that nothing uses any more are deleted: the one you replaced, or an upload you never saved. An image stored directly in `public/` is deleted only after you replace it and nothing else uses it.

### Security

- The admin panel only exists under `npm run dev` on your own machine (`localhost`). On the live site, `/admin` and every `/api/admin/*` route return **404**, even with the correct password.
- Locally, every admin request needs a signed, httpOnly session cookie, which you get by signing in. Sessions last 12 hours, and changing `ADMIN_PASSWORD` signs everyone out. After 5 wrong passwords, sign-in is locked for 5 minutes.
- **Publish** only stages `data/`, `public/logos/` and `public/projects/`. Other work in progress is never committed.

To add more skill icons, add them to `lib/skill-icons.ts`. They then appear in the admin's icon list.

## Project structure

```
app/
  page.tsx                 Home page (hero + sections)
  layout.tsx               Root layout: sidebar, background, cursor, forced dark mode
  admin/                   Admin panel page (dev-only)
  api/admin/               Admin API: data, upload, settings, git, login
  actions/sendEmail.ts     Contact form email (server action)
  tools/color-palette-generator/
components/
  sections/                About, Skills, Projects, Experience, Contact
  admin/                   Admin panel UI and sign-in screen
  Sidebar.tsx              Navigation (menu, icon rail, links flower menu)
  GridBackground.tsx       Interactive grid background
  Lanyard.tsx              3D badge (React Bits)
  ResumeButton.tsx         Animated resume download
  ui/, animata/            UI components (cursor, grid, menus)
data/                      Content edited by the admin panel
lib/                       Types, skill icons, admin auth/guard/cleanup
public/                    Images, resume PDF; uploads in projects/ and logos/
types/                     Shared type declarations
```

## Deployment

The live site is deployed on **Netlify** (`netlify.toml` with `@netlify/plugin-nextjs`). Pushing to the deployed branch rebuilds the site. Set `EMAIL_USER` and `EMAIL_PASS` in Netlify's environment variables. `ADMIN_PASSWORD` is not needed there, because the admin panel is disabled in production.

## Credits

- [Animata](https://animata.design): menu animation and flower menu
- [React Bits](https://reactbits.dev): Lanyard and Cursor Grid
