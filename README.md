# STARLAB Aerospace Studio

 Seven aerospace engineering missions for AP Physics / STARLAB students. Students write real Python in the browser, verify it, fly it on a 3D test bench, and earn mission patches and a downloadable portfolio.

This folder is a complete static website: no server, no build step, no accounts. Python runs in the browser (Pyodide), and every library is bundled in `lib/` and `py/`, so the site never loads code from outside websites.

## Publish on GitHub Pages

1. Sign in at github.com and click **New repository**. Name it (for example `starlab`), choose **Public**, and create it.
2. On the empty repository page, click **uploading an existing file**.
3. Drag in **everything inside this folder** (including the `lib` and `py` folders) and click **Commit changes**.
4. Go to **Settings → Pages**. Under "Build and deployment", set **Source: Deploy from a branch**, **Branch: main**, folder **/ (root)**, and click **Save**.
5. After a minute or two the site is live at `https://YOUR-USERNAME.github.io/starlab/`.

## For school Chromebooks

- Ask IT to allow `YOUR-USERNAME.github.io` in the web filter, and to allow file downloads (portfolio and progress files).
- The first visit downloads about 14 MB (mostly Python); after that the browser caches it.
- Progress is saved in the browser. Students should use **Save / load** at the end of each class and keep the progress file in Google Drive.

## Teacher key

The footer link "Teachers: open the answer key" opens an encrypted answer key. The password is not stored in the site.
