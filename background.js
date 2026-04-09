chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === "capture") {
        chrome.tabs.captureVisibleTab(null, { format: "png" }, (dataUrl) => {
            sendResponse({ image: dataUrl });
        });
        return true;
    }

    if (msg.action === "solveAI") {
        fetch("https://api-inference.huggingface.co/models/google/flan-t5-large", {
            method: "POST",
            headers: {
                "Authorization": "Bearer YOUR_HF_API_KEY", // 🔴 KEY REMOVED (GitHub blocks pushes with exposed secrets)
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                inputs: msg.prompt
            })
        })
            .then(res => res.json())
            .then(data => sendResponse({ success: true, data }))
            .catch(err => sendResponse({ success: false, error: err.message }));

        return true;
    }
});

let enabled = true;

chrome.commands.onCommand.addListener((command) => {
    if (command === "solve-mcq" && enabled) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs.length > 0) {
                chrome.tabs.sendMessage(tabs[0].id, { action: "solve" });
            }
        });
    }
});

