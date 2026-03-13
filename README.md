# Auralis AI Interview Studio

Auralis is a ready-to-run real-time AI interview and candidate evaluation system built as a professional browser application. It includes a synthetic dataset, a local explainable scoring model, multi-modal capture, resume analysis, guided interview flows, and exportable recruiter reports.

## What is included

- Multi-role interview dataset for:
  - Frontend Engineer
  - Data Scientist
  - Product Manager
  - AI/ML Engineer
- Synthetic training data generated locally for the scoring model
- A lightweight local model trained in-browser on startup
- Resume parsing and role-fit analysis
- Resume upload for text-based files (`.txt`, `.md`, `.rtf`, `.json`)
- Camera and microphone capture using browser APIs
- Speech-to-text when supported by the browser
- Question-by-question scoring with competency breakdowns
- Final JSON report export

## Run

1. Open `index.html` in a modern Chromium-based browser.
2. Allow camera and microphone permissions if you want live multi-modal capture.
3. Click `Load Demo Candidate` for an instant walkthrough, or paste your own candidate details.
4. Start the session, score answers, and export the report.

No package install is required.

## Run in VS Code

From the VS Code terminal inside this project folder, you can use either option below.

Direct open in the browser on Windows:

```powershell
start index.html
```

Serve it locally with Python and open it in the browser:

```powershell
python -m http.server 5500
```

Then open:

```text
http://localhost:5500
```

If you use the VS Code Live Server extension, you can also right-click `index.html` and choose `Open with Live Server`.

## Project structure

- `index.html`: Application shell
- `styles.css`: Responsive professional UI
- `src/data.js`: Interview dataset, sample candidates, synthetic training generator
- `src/model.js`: Feature extraction, local model training, prediction logic
- `src/app.js`: App state, multi-modal capture, rendering, report generation

## Notes

- The model is explainable and deterministic. It is designed for project presentation and demo use, not for production hiring decisions without governance review.
- Speech recognition depends on `SpeechRecognition` / `webkitSpeechRecognition`.
- Video/audio recording depends on `MediaRecorder`.
- Session state is persisted in `localStorage`.
- Candidate ranking is stored locally in the browser and updates automatically as scored interview sessions are completed.
- Resume upload is handled fully in-browser. For PDF or DOCX resumes, paste the extracted text into the resume field in this version.
