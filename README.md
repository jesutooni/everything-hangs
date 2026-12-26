# Everything Hangs

An interactive portfolio for a fictional fashion designer, where the clothes move like cloth.

![Knitwear and trousers hanging on a clothes rail](public/share/home.jpg)

This is a concept project, not a real business. The contact details on the site are made up.

## What to try

- **Brush the clothes rail.** Move the cursor across it, or swipe sideways on a phone, and the garments sway while the wall stays still.
- **Scroll through the collection.** It becomes a runway: the camera walks forward and six looks come towards you.
- **Open a look.** Its photo travels to the new page, and back again when you return.
- **Tug the fabric swatches.** Denim, silk, tulle and wool each move in their own way.
- **Run the cursor along the headlines.** The letters hang too.

## Built with

- [Next.js](https://nextjs.org) (App Router), React and TypeScript
- [Three.js](https://threejs.org) with custom shaders for the cloth
- [GSAP](https://gsap.com) and [Lenis](https://lenis.dev) for the frame loop and smooth scrolling
- CSS Modules, with no UI kit

## Run it locally

You need Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Makes a production build |
| `npm start` | Serves the production build |
| `npm run typecheck` | Checks the types |

## Where things are

| Folder | Contents |
| --- | --- |
| `src/app` | Pages: the landing page and one page per look |
| `src/sections` | The landing page's sections, top to bottom |
| `src/components` | Shared pieces, such as the menu and hanging text |
| `src/content` | All text, photos and looks |
| `src/gl` | The WebGL stage, cloth simulations and shaders |
| `src/lib` | Scrolling, page transitions and motion settings |

To change the words or photos, start in `src/content`. To change how anything moves, edit `src/lib/motion.ts`, which holds the settings for every effect.

## How it works

Photos are ordinary images in the page. When WebGL is available, each one is matched by a cloth surface drawn in exactly the same place, and all of them share one frame loop.

The motion is an extra, not a requirement. With reduced motion turned on, or without WebGL or JavaScript, the site is a complete static page.

## Deploying

The site runs on [Vercel](https://vercel.com) with the default settings. Link previews use the Vercel address automatically. To use another address, set `NEXT_PUBLIC_SITE_URL`, for example `https://example.com`.

## Credits

The original layout is from a [Figma Community design](https://www.figma.com/design/zCAEozejWJiGSdSAPofs8i/Fashion-designer---website--Community-). Photos are from [Unsplash](https://unsplash.com).
