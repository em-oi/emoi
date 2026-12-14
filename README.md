# emơi

A guide to photobooths around the world.

## What's in here

| File or folder | What it is |
| --- | --- |
| `index.html` | Home page |
| `booths.html` | Booths near you, as a list and map |
| `booth.html` | One booth's details page |
| `featured.html` | The story page for a featured booth |
| `continent.html` | Continent map with zoom and filters |
| `wall.html` | The full photo wall |
| `upload.html` | Upload, edit and send a strip |
| `about.html` | About, booth suggestions, FAQ and contact |
| `admin/` | Your editing page (yoursite/admin) |
| `data/` | All the content: booths, featured booths, photo wall, site settings |
| `css/style.css` | All colours and fonts. Change a colour at the top and every page follows |
| `js/emoi.js` | Shared code: header, footer, map pins, strip drawings |
| `images/uploads/` | Photos you add through the admin page |

## Going live

1. On GitHub, create a new repository called `emoi` and upload everything in this folder to it.
2. On Netlify, choose **Add new site → Import an existing project → GitHub**, then pick `emoi`. Leave the build settings empty and deploy.
3. In `admin/config.yml`, replace `YOUR-GITHUB-USERNAME` with your GitHub username.
4. In Netlify, open the site's settings and turn on **form detection** under Forms. This lets photo uploads and booth suggestions arrive in your dashboard.
5. Let the admin page sign in with GitHub:
   - On GitHub, go to **Settings → Developer settings → OAuth Apps → New OAuth App**. Use your Netlify site address as the homepage URL and `https://api.netlify.com/auth/done` as the callback URL. Copy the Client ID and create a client secret.
   - In Netlify, go to the site's **Access & security → OAuth → Install provider**, choose GitHub and paste them in.
6. Go to `yoursite.netlify.app/admin` and sign in with GitHub.

## Everyday jobs

- **Add a booth:** Admin → Booths → Add booth. For the map pin, right-click the spot in Google Maps and copy the two numbers.
- **Approve an uploaded strip:** download it from Netlify → Forms → strip-upload, then add it in Admin → Photo wall.
- **Change the featured booths:** Admin → Featured booths. The first three show on the home page.

Live at em-oi.netlify.app.

Forms turned on.
