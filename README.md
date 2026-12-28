# Biology Atlas

[简体中文](README.zh-CN.md) · **1.0.0-rc.6** · Release candidate · [Public manifest](PUBLIC-MANIFEST.md)

Explore biology in a bilingual, touch-friendly browser lab. Compare a prediction with measurements, inspect an illustrated specimen and explain which visible features support a conclusion. The seven workspaces run locally without an account. A private classroom race is optional.

## RC.6 · Anatomy and classroom evidence

Open Dissection to rotate an eye or eudicot stem section. Tap a visible surface or choose a part by name. Use arrow keys to rotate, then follow the slide link and compare the tissue with its function. The 3D views and anatomical diagrams have no length calibration. All microscope images and laboratory readings are simulated.

[Scientific review](docs/SCIENCE.md) · [Coverage](docs/COVERAGE.md) · [Teaching guide](docs/TEACHING.md) · [Assets](docs/ASSETS.md) · [Rebuild](docs/BUILD.md) · [Conduct](CODE_OF_CONDUCT.md)

This is the RC source snapshot. Extract `Public-Source.zip` and run `npm ci --ignore-scripts` and `npm run build` from the root using Node.js 24 and npm. Open `dist/index.html`. The first install needs registry access or a populated cache. Once built, the app runs offline. To create the separate offline ZIP locally, run `npm run package`.

## Start offline

1. Extract the **offline** ZIP. Open `index.html` in a browser that permits local scripts. No installation or internet connection is required for local activities. Switch from Chinese to English with the language control in the top bar.
2. If file preview blocks scripts, open a terminal in the extracted directory, run `python3 -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/ on that computer. Use the same browser profile, address and port for later sessions.
3. On tablets, a dedicated, trusted HTTPS origin can serve the files. Check **Settings → Offline cache ready** after the first visit, then try reopening offline. Close all old tabs after an update. No hosting is provided. Physical iPad Safari remains untested.

## Observation and classroom annotation

In Microscope or Dissection open the notebook for anchored rulers, arrows, independent low and high fields, sketching and printable reports. Teachers can distribute tasks separately from reference keys. [Classroom and calibration guide](docs/OBSERVATION.md)

## First session

Choose **Tutorials** for a 5–8 minute onion slide lesson. Find and centre the subject at low power, focus, increase magnification, make a fine adjustment, place a mark and record what you saw. Explain how field size helped you find the subject. The optional flower lesson takes about three minutes. Switch diagram layers, select two parts and match one to its function. Skip, resume or replay either lesson independently.

Start **Blind identification · A/B** in Microscopy or at the end of the microscope tutorial. Each slide starts with a 10× objective. Drag to pan, adjust focus and light, and magnify if needed. Choose a structure, activate marking and tap its location. Give an identity and visible evidence for each slide. Colour alone is insufficient. When necessary select **Insufficient evidence** and specify a limitation. Ask for a hint if stuck. Submit both to compare marks and reasoning with the reference views. A fresh random draw can repeat an order.

| Workspace | Try this |
|---|---|
|[Free lab](docs/bench.md) · 40 tools and 84 materials|Start osmosis, record a balance reading and enable sampling. Advance time and move the Analysis replay slider. Pinch to zoom or pan the canvas.|
|[Lessons](docs/learn.md) · 45 models|Select a guided comparison, hold the control fixed, make measurements and test a prediction. Export a design for reuse.|
|[Microscopy](docs/scope.md) · 50 slides|Centre the structure before changing objectives. Tap opposite edges in measuring mode and save the length.|
|[Human body](docs/life.md) · 8 systems|Change workload, watch heart rate and ventilation adjust, then record the readings.|
|[Ecology](docs/life.md)|Change light or water, step through days and log population trends. Inspect the food web.|
|[Dissection](docs/dissect.md) · 15 diagrams, 61 structures, 2 local 3D models|Choose guided mode, explore layers and select a part to learn its role.|
|[Challenges](docs/challenge.md)|Try 45 practicals, 100 identification clues, Nutrient detective, daily races or an optional private room.|

**Save before switching devices.** Save creates local slots and downloads full lab backups. Restore only trusted files. Browser data can be evicted and file storage varies by browser and location. Tutorial and blind progress stay separate on this device and are excluded from lab backups. Records and Analysis export the displayed measurements as CSV, JSON, HTML, Word or printed PDF. A record export cannot restore a lab. Set uncertainty again after switching units. Finish races and sampling sweeps before switching languages or views.

## Build from source

Use Node.js 24, npm and the committed lockfile. A fresh install requires registry access or a populated npm cache. Run from the repository root.

```sh
npm ci --ignore-scripts
npm run build
npm test
npm run check
```

Open `dist/index.html`. Build output includes the matching cache worker and a readable catalog. For the optional private competition, run `node server/race.js` and follow [deployment and privacy](docs/challenge.md). The server binds to loopback by default.

For the complete Linux verification run, install Python 3.9+, Poppler (`pdftotext`) and CJK fonts, then use the commands below. Browser installation requires network access and may require administrator rights. Packaging creates local archives only.

```sh
npx playwright-core install --with-deps chromium webkit firefox
sh scripts/verify.sh
npm run package
python3 scripts/audit.py
```

[Architecture and storage](docs/ARCHITECTURE.md) · [Models and references](docs/MODELS.md) · [45 formulas](docs/FORMULAS.md) · [Contribute](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changes](CHANGELOG.md)

The simulations are for learning. They have no Cambridge affiliation, clinical or procedural use, or high-stakes grading role. Model parameters and illustrations are simplified. Local answers are inspectable. Original code and documentation use the [MIT License](LICENSE). Keep the [third-party notices](THIRD_PARTY) intact. See the [license register](docs/LICENSES.md). Private teacher keys, saves and Git history are excluded. The [public manifest](PUBLIC-MANIFEST.md) records device, model and service limitations.
