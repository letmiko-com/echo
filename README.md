<h1 align="center">
  <a href="https://echo.letmiko.com"><img src="public/icon-512.png" alt="" width="128"></a><br>
  Echo
</h1>

<p align="center">Send a message into space. It travels at the speed of light. In return, you receive one from a stranger.</p>

<p align="center"><a href="https://echo.letmiko.com"><strong>echo.letmiko.com</strong></a></p>

## How it works

1. You write a message of 140 characters or less and send it.
2. In exchange, you receive a stranger's message, or a real transmission from the history of spaceflight when the sky has nothing new for you.
3. Your signals keep travelling. Their distance is their age multiplied by the speed of light, nothing else. Come back tomorrow and they really are farther away.

There is no account, no cookie for visitors and no tracker. A random key, kept in your browser, lets you follow your own signals; the server only stores its fingerprint. Erase your browser data and that link is gone.

Available in English, French, Spanish, German, Italian, Portuguese, Japanese and Chinese. Works on phones, and can be installed as an app.

## Run it

```bash
docker run -d --name echo -p 3000:3000 -v echo-data:/data \
  --read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges \
  --restart unless-stopped ghcr.io/letmiko-com/echo:latest
```

Or use the [`docker-compose.yml`](docker-compose.yml) of this repository, or run it from source (Node.js 26 or later):

```bash
git clone https://github.com/letmiko-com/echo.git && cd echo
npm ci
npm start
```

### Settings

| Variable | Purpose |
|---|---|
| `PORT` | Port to listen on, 3000 by default |
| `DATA_DIR` | Folder of the SQLite database. The image only allows `/data` |
| `ADMIN_TOKEN` | Opens the review page at `/admin`. 24 characters at least; without it the page does not exist |
| `REPORT_WEBHOOK_URL` | HTTPS address called when a message is reported. The message itself is never sent |
| `TRUST_PROXY` | Behind a reverse proxy, the number of proxies or their addresses, so that visitors are not all counted as one. Not needed on Railway |
| `PUBLIC_URL` | Public address of the service, used in that notification |

## Moderation

A message disappears for everyone at its first report, until someone reviews it at `/admin` and restores or deletes it. Only a person who received a message can report it. A restored message cannot be hidden again by a report. If more than 30 messages are hidden within an hour, further reports only alert the owner, so that nobody can empty the sky.

## API

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/message` | Send `{ "content", "exclude" }`, get a message in return |
| `POST` | `/api/signals` | List your own signals (header `X-Echo-Key`) |
| `POST` | `/api/report` | Report `{ "messageId", "reportToken" }` |
| `GET` | `/api/stats` | Number of visitors' signals on their way |
| `GET` | `/api/version` | Running version |
| `GET` | `/health` | Health check |

```bash
curl -X POST http://localhost:3000/api/message \
  -H "Content-Type: application/json" \
  -d '{"content": "Is anyone awake?"}'
```

## Security

- Strict Content Security Policy: no inline script or style, Trusted Types enforced, everything self-hosted.
- The image runs as an unprivileged user, without npm, under the Node.js permission model: it can only read its code and read and write `/data`.
- Install scripts are disabled, new package versions wait seven days, actions are pinned by commit, and images ship with a bill of materials and a provenance attestation.
- Writes are rate limited by the minute and by the day (60 messages and 10 reports per household, counted under a keyed hash that is forgotten after a day), only accepted from the site itself, and go through prepared statements.

To report a vulnerability, see [SECURITY.md](SECURITY.md).

## Development

Express 5 and SQLite on the server, plain HTML, CSS and JavaScript in the browser, no build step.

```bash
npm test
```

When an asset changes, bump `APP_VERSION` and `CACHE_NAME` in `public/sw.js` and every `?v=` in `public/`; a test checks that they agree.

Historical transmissions live in [`signals/historical.json`](signals/historical.json). Each one carries its exact words, its date and time (UTC) and the page where both were checked. For the Evpatoria message only the day is known.

## Photographs

| Image | Credit |
|---|---|
| Earth at sunset, 2011 | [NASA](https://images.nasa.gov/details/iss027e012224), Expedition 27. Top faded to black |
| Earthset from Orion, 2026 | [NASA](https://images.nasa.gov/details/art002e021278), Artemis II |
| Jupiter, 2019 | [NASA/JPL-Caltech/SwRI/MSSS](https://images.nasa.gov/details/PIA22946), enhanced image by Kevin M. Gill, [CC BY](https://creativecommons.org/licenses/by/) |
| Saturn, 2013 | [NASA/JPL-Caltech/SSI](https://images.nasa.gov/details/PIA17172), Cassini |
| Neptune, 1989 | [NASA/JPL](https://images.nasa.gov/details/PIA01492), Voyager 2. Blacks deepened |
| Pale Blue Dot, 1990 | [NASA/JPL-Caltech](https://images.nasa.gov/details/PIA23645), Voyager 1, processed in 2020 |
| Hubble eXtreme Deep Field, 2012 | [NASA; ESA](https://images.nasa.gov/details/GSFC_20171208_Archive_e001651); G. Illingworth, D. Magee, and P. Oesch, University of California, Santa Cruz; R. Bouwens, Leiden University; and the HUDF09 Team |

All of them were cropped and compressed. NASA does not endorse this project.

## License

Modified MIT: attribution required, permission needed for commercial use. See [LICENSE](LICENSE). The photographs keep their own terms.
