# Sravanth MCQ Solver (Basic)

A Chrome extension that captures the current browser tab, extracts text with OCR, and sends a prompt to a Hugging Face inference API to help solve multiple-choice questions.

## Project structure

- `manifest.json` - Chrome extension manifest for MV3.
- `background.js` - service worker handling capture, AI requests, and keyboard command.
- `content.js` - content script injected into pages (with OCR support).
- `popup.html` - extension popup UI.
- `popup.js` - popup script that triggers the solver.
- `tesseract.min.js` - OCR library used by the extension.
- `test.html` - optional local test page.

## Features

- Browser action popup with a solve button.
- Keyboard shortcut: `Ctrl+Shift+Y`.
- Sends captured page image text to Hugging Face model.
- Uses `tesseract.js` for OCR processing.

## Setup

1. Clone or copy the repository into a local folder.
2. Open Chrome and go to `chrome://extensions`.
3. Enable `Developer mode`.
4. Click `Load unpacked` and select this project folder.

## Configure API key

The extension calls the Hugging Face inference API in `background.js`.

1. Open `background.js`.
2. Replace `YOUR_HF_API_KEY` with your Hugging Face API key.

```js
"Authorization": "Bearer YOUR_HF_API_KEY",
```

> Do not commit your real API key to GitHub.

## Upload to GitHub

1. Create a new repository on GitHub.
2. In your local project folder, initialize Git if needed:

```bash
git init
git add .
git commit -m "Initial commit"
```

3. Add the remote repository and push:

```bash
git remote add origin https://github.com/your-username/your-repo.git
git branch -M main
git push -u origin main
```

## Notes

- This project is a basic proof of concept and may require further development for production use.
- Keep your API key secret and do not store it in a public repository.
