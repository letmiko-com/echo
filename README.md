<h1 align="center">
  <a href="https://echo.letmiko.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/mark-on-dark.svg">
      <img src=".github/assets/mark-on-light.svg" alt="" width="104" height="104">
    </picture>
  </a><br>
  Echo
</h1>

<p align="center">
  Send a message into space. It travels at the speed of light.<br>
  In return, you receive one from a stranger.
</p>

<p align="center">
  <a href="https://echo.letmiko.com"><strong>echo.letmiko.com</strong></a><br><br>
  <a href="https://github.com/letmiko-com/echo/actions/workflows/docker-publish.yml"><img src="https://github.com/letmiko-com/echo/actions/workflows/docker-publish.yml/badge.svg?branch=main" alt="Tests and build"></a>
  <a href="https://github.com/letmiko-com/echo/actions/workflows/codeql.yml"><img src="https://github.com/letmiko-com/echo/actions/workflows/codeql.yml/badge.svg?branch=main" alt="Code scanning"></a>
</p>

<p align="center">
  <a href="https://echo.letmiko.com"><img src=".github/assets/home.webp" alt="The home page: the words Send a message into space, a message field and a Send button over the Earth at sunset, seen from orbit." width="880"></a>
</p>

<p align="center">
  <a href="#how-it-works">How it works</a> ·
  <a href="#what-the-server-keeps">Privacy</a> ·
  <a href="#run-it">Run it</a> ·
  <a href="#moderation">Moderation</a> ·
  <a href="#api">API</a> ·
  <a href="#security">Security</a> ·
  <a href="#development">Development</a>
</p>

## How it works

1. **You write 140 characters or less and press Send.** Links are refused.
2. **Your words cross the solar system.** They shrink past the Moon, Jupiter, Saturn and Neptune, each with the time light takes to get there. You can skip this, and it does not play when your system asks for reduced motion.
3. **A stranger's message arrives.** The messages received the least go out first. You never get your own, nor one this browser has already received.
4. **Your message keeps travelling.** Come back tomorrow and it is farther away.

<table>
  <tr>
    <td width="50%"><img src=".github/assets/voyage.webp" alt="The voyage: the visitor's words, already small, in front of Jupiter, with the caption Jupiter, 43 minutes."></td>
    <td width="50%"><img src=".github/assets/received.webp" alt="A received message in large white type over the Hubble deep field, with the date it was sent and its distance: 503 billion kilometres."></td>
  </tr>
  <tr>
    <td>The voyage, just after sending</td>
    <td>A stranger's message, and where it is now</td>
  </tr>
</table>

When there is nobody new to hear from, Echo plays a real transmission from the history of spaceflight instead, such as Yuri Gagarin's "Поехали!" in 1961. It is labelled as such, dated, linked to its source, and never counted with the visitors' messages.

### The distance is real arithmetic

No antenna transmits anything. A distance is the age of the message multiplied by the speed of light, 299,792.458 km/s:

| Sent | Distance now | Which is |
|---|---:|---|
| 2 seconds ago | 599,585 km | beyond the Moon |
| 1 hour ago | 1.08 billion km | beyond Jupiter |
| 1 day ago | 25.9 billion km | past the place where Voyager 1 photographed the Earth as a dot |
| 1 year ago | 9.46 trillion km | one light-year |

### My signals

You can follow your own messages without an account: how far each one is, live, and how many times it was received.

<p align="center"><img src=".github/assets/my-signals.webp" alt="The page My signals: three messages sent by this browser, each with its distance in kilometres, the date it was sent and how many times it was received." width="720"></p>

Your browser creates a random key for this and keeps it. If you erase the browser's data, the link with your messages is gone for good.

Echo speaks English, French, Spanish, German, Italian, Portuguese, Japanese and Chinese. It works on phones and can be installed as an app.

## What the server keeps

There is no account, no cookie for visitors and no tracker. The database holds:

| Stored | Why | How long |
|---|---|---|
| The message and the time it was sent | To pass it on and compute its distance | Until the owner of the site deletes it |
| How many times it was received | To send out the least received first | Same |
| A keyed fingerprint of your browser's key | To show you your own messages | Same |
| For a report, a keyed fingerprint of the reporter's network | So that nobody reports the same message twice | Until the message is deleted |
| For the daily limits, a keyed fingerprint of the network and a count | To stop floods | One day |

No IP address is written to the database: only fingerprints computed with a secret that stays on the server. Visitors cannot delete a message once it is sent. A few messages sent before version 3.0 still carry the country they came from; it is no longer collected, read or shown.

## Run it

> [!IMPORTANT]
> The [license](#license) lets you run Echo for yourself. Opening your own instance to the public, or any commercial use, needs permission first.

With Docker:

```bash
git clone https://github.com/letmiko-com/echo.git && cd echo
docker compose up -d --build
```

Then open <http://localhost:3000>. The Compose file already locks the container down: read-only file system, no Linux capability, no privilege escalation. The same thing without Compose:

```bash
docker build -t echo .
docker run -d --name echo -p 3000:3000 -v echo-data:/data \
  --read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges \
  --restart unless-stopped echo
```

Or without Docker, with Node.js 26 or later:

```bash
npm ci
npm start
```

### Settings

None is required. Compose reads `ADMIN_TOKEN`, `PUBLIC_URL` and `REPORT_WEBHOOK_URL` from a `.env` file next to it; add the others under `environment` in `docker-compose.yml`.

| Variable | Purpose |
|---|---|
| `ADMIN_TOKEN` | Opens the review page at `/admin`. At least 24 characters, for example from `openssl rand -base64 32`. Without it, the page does not exist |
| `REPORT_WEBHOOK_URL` | HTTPS address called when a message is reported, with a JSON body `{ "text": "…" }` that Slack accepts. The reported message itself is never sent |
| `PUBLIC_URL` | Public address of the site, used for the link in that alert |
| `TRUST_PROXY` | Behind a reverse proxy, the number of proxies (`1`) or their addresses. Without it, all visitors share one rate limit. Not needed on Railway |
| `PORT` | Port to listen on, 3000 by default |
| `DATA_DIR` | Folder of the database, `./data` by default. The image uses `/data` and cannot write anywhere else |

Anywhere but on `localhost`, serve Echo over HTTPS. Its security policy asks the browser to load everything over HTTPS, and the review page only sends its cookie that way.

### Update

```bash
git pull
docker compose up -d --build
```

The database is migrated when the server starts. Back it up first.

### Back up

The data folder holds two files that go together: `messages.db`, and `app-secret.key`, which every fingerprint depends on. Without the key, visitors lose sight of their own messages.

```bash
docker compose stop
docker run --rm -v echo_echo-data:/data:ro -v "$PWD":/backup alpine \
  tar czf /backup/echo-data.tar.gz -C /data .
docker compose start
```

`echo_echo-data` is the volume Compose creates from a folder named `echo`; `docker volume ls` shows yours. To restore, extract the archive into an empty volume the same way, with `tar xzf /backup/echo-data.tar.gz -C /data` and without `:ro`.

## Moderation

A message disappears for everyone at its first report, until the owner restores or deletes it at `/admin`.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Visible: sent
    Visible --> Hidden: first report
    Hidden --> Restored: restored by the owner
    Hidden --> [*]: deleted by the owner
    Restored --> [*]: deleted by the owner
```

- Only someone who received a message can report it, and only once.
- A restored message stays visible. A new report puts it back on the review page without hiding it.
- If 30 messages have been hidden within an hour, further reports still reach the review page but stop hiding anything, so that nobody can empty the sky.
- The review page and the alerts are in French.

## API

Everything the site does goes through this API. Answers are JSON.

| Method | Path | Purpose | Limit |
|---|---|---|---|
| `POST` | `/api/message` | Send a message, receive one | 5 per 2 minutes, 60 per day |
| `POST` | `/api/signals` | List your own messages, 50 at most | 30 per minute |
| `POST` | `/api/report` | Report a message you received | 5 per 10 minutes, 10 per day |
| `GET` | `/api/stats` | Number of visitors' messages on their way | |
| `GET` | `/api/version` | Running version | |
| `GET` | `/health` | Health check, 503 when the database does not answer | |

Limits apply per network. Beyond one, the answer is `429` with a `Retry-After` header. The API is meant for the site itself: other websites cannot write to it from a browser.

### Send and receive

```bash
curl -X POST http://localhost:3000/api/message \
  -H "Content-Type: application/json" \
  -d '{"content": "Is anyone awake?", "exclude": []}'
```

```json
{
  "success": true,
  "id": 2,
  "created_at": "2026-12-30T07:45:41Z",
  "received": {
    "kind": "person",
    "id": 1,
    "content": "The lighthouse is still on.",
    "created_at": "2026-12-21T21:04:10Z",
    "reportToken": "tc09xbkl…"
  }
}
```

- `exclude` lists the ids already received, so that they are not sent again. The last 500 count.
- `received.kind` is `person` or `historical`. A historical transmission also has `by`, `lang`, `source` and, when it is not in English, `gloss` with its meaning in each language.
- `received` is `null` when every message has already been received.
- A refused message answers `400` with a `code`: `empty`, `long` or `link`.

### Follow and report

To follow your messages, send the same `X-Echo-Key` header with `/api/message` and `/api/signals`. The key is 32 random bytes in unpadded base64url, 43 characters:

```bash
KEY=$(openssl rand -base64 32 | tr '+/' '-_' | tr -d '=')
curl -X POST http://localhost:3000/api/signals -H "X-Echo-Key: $KEY"
```

A report needs the `reportToken` that came with the message: `{ "messageId": 1, "reportToken": "…" }`. A `reason` of 500 characters or less is optional.

## Security

- **In the browser:** a strict Content Security Policy with no inline script or style, Trusted Types enforced, and nothing loaded from another host.
- **In the container:** an unprivileged user, no npm, and the Node.js permission model. The server can read its own code, read and write `/data`, and nothing else.
- **In the supply chain:** install scripts are disabled, new package versions wait seven days, and GitHub Actions and base images are pinned. Every change goes through the tests, `npm audit` and CodeQL.
- **On the way in:** writes are rate limited, refused when they come from another website, and stored through prepared statements. Invisible characters that could disguise a text or a link are removed.

Please report a vulnerability privately: see [SECURITY.md](SECURITY.md).

## Development

Express 5 and SQLite on the server; plain HTML, CSS and JavaScript in the browser. No framework and no build step.

```bash
npm ci
npm run dev   # restarts when the server changes
npm test
```

| Path | Contents |
|---|---|
| [`server.js`](server.js) | The whole server: routes, limits, moderation, database |
| [`public/`](public) | The site: `index.html`, `app.js`, `style.css`, the review page, photographs and icons |
| [`public/i18n.js`](public/i18n.js) | Every visible word of the site, in eight languages |
| [`signals/historical.json`](signals/historical.json) | The historical transmissions |
| [`test/`](test) | Tests of the server and consistency checks of the pages |
| [`DESIGN.md`](DESIGN.md) | Colours, type, layout, motion, logo, and the reasons behind them |
| [`CHANGELOG.md`](CHANGELOG.md) | What changed in each version |

Things to know before a change:

- **Assets:** when a file in `public/` changes, bump `APP_VERSION` and `CACHE_NAME` in `public/sw.js` and every `?v=` in the pages and the manifest. A test checks that they agree.
- **Words:** any new sentence goes into all eight languages, with the same placeholders. A test checks that too.
- **Historical transmissions:** each one carries its exact words, its date and time in UTC, and the page where both were checked. For the Evpatoria message of 1962, only the day is known.

`main` is deployed to echo.letmiko.com once the tests pass. Bugs and ideas are welcome in the [issues](https://github.com/letmiko-com/echo/issues).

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

MIT with two added conditions: credit the author in derivative works, and ask for permission before any commercial use or public deployment. See [LICENSE](LICENSE). The photographs keep their own terms.
