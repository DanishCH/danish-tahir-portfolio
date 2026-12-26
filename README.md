# Danish Tahir portfolio

HTML, CSS aur JavaScript ki website. Koi install ya build step nahi hai.

## Folder mein kya hai

| File ya folder | Kaam |
|---|---|
| `index.html` | Page ka sara text aur sections |
| `site.css` | Design: rang, font, size, animations |
| `site.js` | Menu, 3D figure, scroll aur logo ki harkat |
| `config.js` | **Naam, WhatsApp, email, LinkedIn aur numbers. Sab se pehle isay bharein.** |
| `img/` | Website ki tasveerein aur favicon |
| `vendor/` | GSAP 3.15.1 aur Three.js r187 (tayar libraries, inhein na badlein) |
| `design/logo/` | Logo files: SVG, PNG, animated |
| `design/screens/` | Desktop, tablet aur mobile ki poori tasveerein |

`design/` sirf aap ke record ke liye hai. `.vercelignore` ki wajah se yeh live website par nahi jata.

## 1. VS Code mein chalana

1. Zip ko extract karein (Windows: right click, **Extract All**).
2. VS Code mein **File > Open Folder** se `danish-tahir-portfolio` folder kholein.
3. Extensions mein **Live Server** (Ritwick Dey) install karein.
4. `index.html` par right click karein aur **Open with Live Server** chunein.

`index.html` ko double click se na kholein. Us tarah browser JavaScript rok deta hai, aur 3D aur menu nahi chalte.

## 2. config.js bharna

```js
whatsapp: '923001234567',   // country code ke sath, + aur space ke baghair
email: 'name@example.com',
linkedin: 'https://www.linkedin.com/in/...',
clients: '10+',             // sirf asli number
projects: '15+',
```

Jo khali ho, us ka button "coming soon" dikhata hai aur number `00+` rehta hai.

## 3. GitHub par upload

1. https://github.com/new kholein, naam likhein (jaise `danish-tahir-portfolio`) aur **Create repository** dabayein.
2. Naye page par **uploading an existing file** link dabayein.
3. `danish-tahir-portfolio` folder kholein, **us ke andar ki sab cheezein** select kar ke browser mein drag karein. Bahar wala folder drag na karein: `index.html` repository mein sab se upar honi chahiye.
4. **Commit changes** dabayein.

GitHub browser se ek dafa mein 100 files tak leta hai. Is project mein is se kam hain.

VS Code se karna ho to: **Source Control > Publish to GitHub** (is ke liye computer par Git hona chahiye).

## 4. Vercel par live karna

1. https://vercel.com/new kholein aur **Continue with GitHub** se sign in karein.
2. Apni repository ke samne **Import** dabayein.
3. **Framework Preset: Other** rakhein. Build command aur output directory khali rehne dein.
4. **Deploy** dabayein. Thori dair mein `.vercel.app` wala link mil jata hai.

Is ke baad GitHub par jo bhi change commit hoga, Vercel khud website update kar dega.

## Live karne se pehle yeh asli cheezein lagayein

- [ ] `config.js`: WhatsApp, email, LinkedIn, clients aur projects ke numbers
- [ ] **Testimonials** (`index.html`, `class="voices"`): log, photos aur alfaaz namoone hain. Asli review aur ijazat milne tak `config.js` mein `reviews: false` kar dein, poora section chhup jayega. Asli reviews lagane ke baad `Sample review` wali line hata dein.
- [ ] **Projects** (`index.html`, `id="work"`): charon "Sample project" hain. Asli projects aur un ke links lagayein.
- [ ] **UI/UX card** ke mockups (`img/ui-*.webp`): namoone hain, asli designs lagayein.
- [ ] **Photo** (`img/portrait.webp` aur hero): abhi 3D figure hai.
- [ ] **FAQ aur Services ke tags**: text Claude ne likha hai, Danish ek dafa parh kar confirm karein.

## Design ki maloomat

- Font: Host Grotesk (Google Fonts)
- Rang: cobalt `#2242d6`, ink `#0f1322`, dark background par logo `#7d97ff`
- Libraries: GSAP (https://gsap.com/standard-license), Three.js (MIT)
- Testimonial photos: AI se bani, faker-js/assets-person-portrait (CC0)
