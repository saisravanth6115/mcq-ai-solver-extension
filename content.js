console.log("Tesseract:", typeof Tesseract);

// STEP 2: OCR Function
async function extractText(image) {
    const worker = await Tesseract.createWorker('eng');

    const { data: { text } } = await worker.recognize(image);

    await worker.terminate();
    return text;
}

// STEP 3: Clean OCR Text
function cleanText(text) {
    return text
        .replace(/Question\s*\d+/i, '')
        .replace(/\bn\b/g, '')
        .replace(/---+/g, '')
        .trim();
}

// STEP 4: Extract MCQ
function extractMCQ(text) {

    text = text.replace(/\n/g, ' ').replace(/\s+/g, ' ');

    // Extract question
    let questionMatch = text.match(/(.*?)(?=A\s)/);
    let question = questionMatch ? questionMatch[0].trim() : "";

    // Extract options
    let options = [];

    let optionRegex = /[A-D]\s([^A-D]+)/g;
    let match;

    while ((match = optionRegex.exec(text)) !== null) {
        options.push(match[1].trim());
    }

    if (options.length < 4) return null;

    return {
        question,
        options
    };
}

// STEP 5: Add FREE AI Solver (Renamed to solveMCQAI per Step 8 / fix)
async function solveMCQAI(mcq) {

    let prompt = `
Question: ${mcq.question}

Options:
A. ${mcq.options[0]}
B. ${mcq.options[1]}
C. ${mcq.options[2]}
D. ${mcq.options[3]}

Answer ONLY A/B/C/D.
`;

    return new Promise((resolve) => {
        chrome.runtime.sendMessage(
            {
                action: "solveAI",
                prompt: prompt
            },
            (response) => {
                if (response.success) {
                    let text = response.data[0]?.generated_text || "A";
                    resolve(text.trim());
                } else {
                    console.error("API Error:", response.error);
                    resolve("A");
                }
            }
        );
    });
}

// STEP 6: Click Answer
function selectAnswer(answerLetter) {
    const indexMap = { A: 0, B: 1, C: 2, D: 3 };
    const index = indexMap[answerLetter];

    // Get all option containers
    const options = document.querySelectorAll('[class*="option"], label, .flex');

    if (options.length >= 4 && index !== undefined) {
        options[index].click();
        console.log("✅ Selected:", answerLetter);
    } else {
        console.log("❌ Could not select option");
    }
}

// STEP 7: Add Navigation
function markForReview() {
    let btn = Array.from(document.querySelectorAll("button"))
        .find(b => b.innerText.toLowerCase().includes("review"));

    if (btn) btn.click();
}

function goNext() {
    let btn = Array.from(document.querySelectorAll("button"))
        .find(b => b.innerText.toLowerCase().includes("next"));

    if (btn) btn.click();
}

// STEP 8: FINAL MAIN FUNCTION
let isRunning = false;

async function solveMCQ() {
    if (isRunning) return;
    isRunning = true;

    console.log("🔄 Solving MCQ...");

    try {
        // 📸 Screenshot
        const res = await chrome.runtime.sendMessage({ action: "capture" });
        const image = res.image;

        // ⏱ DELAY BEFORE OCR
        await new Promise(r => setTimeout(r, 1500));

        // 🔍 OCR
        let rawText = await extractText(image);
        let cleaned = cleanText(rawText);

        console.log("OCR:", cleaned);

        // 🔴 OCR FAILURE HANDLING
        if (!cleaned || cleaned.length < 20) {
            alert("⚠️ OCR failed. Try zooming or clearer page.");
            isRunning = false;
            return;
        }

        // 🧠 Parse MCQ
        let mcq = extractMCQ(cleaned);

        if (!mcq) {
            alert("MCQ not detected");
            isRunning = false;
            return;
        }

        console.log(mcq);

        // 🤖 Solve
        let answer = await solveMCQAI(mcq);

        console.log("Answer:", answer);

        // ✔ Click
        selectAnswer(answer);

        // ⏱ Navigation
        setTimeout(markForReview, 1000);
        setTimeout(goNext, 2000);

    } catch (err) {
        console.error("ERROR:", err);
    }

    isRunning = false;
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === "solve") {
        solveMCQ();
    }
});
