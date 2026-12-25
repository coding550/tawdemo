# tawdemo

Clickable demo of the tawsyla app design. Static HTML, CSS and JavaScript, with no build step and no backend.

- `index.html`: the demo. Rider and driver flows, 11 steps each. Link to a step with `#rider/6` or `#driver/9`.
- `gallery.html`: every screen as a picture.
- `assets/screens.js`: the screens. `assets/demo.js`: what each button does.

Names, cars and prices are samples. Nothing is saved or sent.

## Run it

Open `index.html` in a browser, or: `docker build -t tawdemo . && docker run -p 8080:80 tawdemo`

## Deploy on Dokploy

1. Create an Application and connect this GitHub repository, branch `main`.
2. Build type: `Dockerfile`, path `Dockerfile`.
3. Domains: add your domain (for example `demo.tawsyla.app`), container port `80`, HTTPS on.
4. In your DNS, add an `A` record for the domain that points to the server's IP address.
5. Deploy.
