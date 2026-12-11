# Gaddam Vijay Kumar — Developer Portfolio

A futuristic, interactive personal developer portfolio built with **HTML5, CSS3, JavaScript, Three.js, and GSAP**.

## Folder Structure

```text
vijay_portfolio/
├── index.html
├── favicon.svg
├── assets/
│   └── README_RESUME.txt
├── css/
│   ├── variables.css
│   ├── base.css
│   ├── sections.css
│   └── animations.css
├── js/
│   ├── main.js
│   ├── effects.js
│   ├── particles.js
│   └── hero3d.js
└── README.md
```

## Resume PDF

Your resume PDF is stored at:
`vijay_portfolio/assets/Gaddam_Vijay_Kumar_Resume.pdf`

Clicking **Download Resume** anywhere on the site downloads `Gaddam_Vijay_Kumar_Resume.pdf` directly. To replace it later, overwrite that PDF file with your updated resume.

## Running Locally

1. Open PowerShell inside `vijay_portfolio`:
   ```powershell
   cd c:\Users\vijay\OneDrive\Desktop\protofiolo\vijay_portfolio
   ```
2. Start a local static server (Python 3):
   ```powershell
   python -m http.server 8080
   ```
3. Open `http://localhost:8080` in your browser.

## Deploying with GitHub & Vercel / GitHub Pages

1. Push the `vijay_portfolio` contents to a new GitHub repository (`Vijay-Kumar143/portfolio` or `Vijay-Kumar143/Vijay-Kumar143.github.io`).
2. **GitHub Pages**: Go to Repository **Settings → Pages → Source: Deploy from a branch (`main` / `/root`)**.
3. **Vercel / Netlify**: Connect the GitHub repository and deploy directly as a static site (no build command needed; output directory is `.`).
