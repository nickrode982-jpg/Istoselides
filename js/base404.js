// GitHub Pages serves the site under /Istoselides/. At a domain's root this file is not at that address, so the page keeps <base href="/">.
document.querySelector('base').href = new URL('../', document.currentScript.src).pathname;
