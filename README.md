# Last Six

A cricket practice planner built from IPL chases. Set the equation with 36 balls left, replay comparable finishes, and print a drill.

[Open Last Six](https://winterlabs.srv1165436.hstgr.cloud/last-six/) · [Watch the 52-second film](https://winterlabs.srv1165436.hstgr.cloud/last-six/watch.html) · [Read the project notes](projects/last-six/README.md)

[![Last Six film poster](projects/last-six/poster.jpg)](https://winterlabs.srv1165436.hstgr.cloud/last-six/watch.html)

Built for [AQX Sports Analytics Data Bowl 5.0](https://aqxanalyticsfive.devpost.com/). OpenAI Codex developed the project and tests at Ayush Ojha’s request. See the [full credits and limitations](projects/last-six/README.md) for the methods, data and tools used.

## Run locally

Use Node.js 22 or newer and Python 3.12 from the repository root. The browser build uses Node's built-in modules.

```sh
npm test
npm run build
npm start
```

Open [the local app](http://127.0.0.1:8090/last-six/). The server binds to loopback. The film streams from Winter Labs.

## Browser checks

In a Python virtual environment, run these commands after the build. The test starts its own server for desktop and mobile checks.

```sh
python -m pip install -r test/requirements.txt
python -m playwright install chromium
python test/flows.py last-six
```

To test the hosted app and film playback, run `python test/flows.py last-six --url https://winterlabs.srv1165436.hstgr.cloud --video`.

## Source and film

The [application source](projects/last-six/) matches the [deployed project snapshot](https://github.com/ayushozha/winter-labs-2026/tree/dc8cd0cb1a2cd9a7dda6793947e6dfe804b2ee85/projects/last-six/) byte for byte. The per-project build and test runner are adapted for this repository.

The [Motion Studio composition](https://github.com/ayushozha/winter-labs-2026/tree/dc8cd0cb1a2cd9a7dda6793947e6dfe804b2ee85/motion/last-six) includes the creative brief and render checks. [Download the MP4](https://winterlabs.srv1165436.hstgr.cloud/films/last-six.mp4) or read the [captions](projects/last-six/captions.vtt). The film’s SHA-256 digest is `1f9218647411cc62b420c6ebb13b6c754270a2ac3df2256590508d9c4af3de76`.
