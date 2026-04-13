let chartInstance = null;

// DOM Elements
const analyzeBtn = document.getElementById("analyzeBtn");
const clearBtn = document.getElementById("clearBtn");
const pdfBtn = document.getElementById("pdfBtn");
const themeToggle = document.getElementById("themeToggle");
const fileInput = document.getElementById("fileInput");

analyzeBtn.addEventListener("click", analyzeChat);
clearBtn.addEventListener("click", clearText);
pdfBtn.addEventListener("click", downloadPDF);
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
});
fileInput.addEventListener("change", handleFileUpload);

// Analyze Chat
function analyzeChat() {
    const text = document.getElementById("chatInput").value.trim();
    if (!text) {
        alert("Please paste or upload a chat log.");
        return;
    }
    analyzeSentiment(text);
    extractKeywords(text);
}

// Sentiment Analysis
function analyzeSentiment(text) {
    const positiveWords = [
        "love","great","excellent","amazing","awesome","fantastic",
        "good","happy","beautiful","fast","accurate","smooth",
        "reliable","perfect","best","impressive","outstanding",
        "easy","helpful","wonderful"
    ];

    const negativeWords = [
        "bad","poor","slow","hate","terrible","awful","worst",
        "bug","error","issue","problem","delay","difficult",
        "confusing","frustrating","disappointing","crash"
    ];

    const words = text.toLowerCase().match(/\b\w+\b/g) || [];
    let score = 0;

    words.forEach(word => {
        if (positiveWords.includes(word)) score++;
        if (negativeWords.includes(word)) score--;
    });

    let label = "Neutral 😐";
    let data = [0, 1, 0];

    if (score > 0) {
        label = "Positive 😊";
        data = [1, 0, 0];
    } else if (score < 0) {
        label = "Negative 😞";
        data = [0, 0, 1];
    }

    document.getElementById("sentimentResult").innerHTML =
        `<strong>Score:</strong> ${score} (${label})`;

    renderChart(data);
}

// Render Chart
function renderChart(data) {
    const ctx = document.getElementById("sentimentChart").getContext("2d");

    if (chartInstance) chartInstance.destroy();

    chartInstance = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: ["Positive", "Neutral", "Negative"],
            datasets: [{
                data: data,
                backgroundColor: ["#42e695", "#ffd700", "#ff6b6b"]
            }]
        },
        options: {
            animation: {
                animateScale: true,
                animateRotate: true
            },
            plugins: {
                legend: {
                    labels: {
                        color: "#ffffff"
                    }
                }
            }
        }
    });
}

// Keyword Extraction
function extractKeywords(text) {
    const stopWords = new Set([
        "the","is","in","at","which","on","and","a","an","to","for",
        "of","with","that","this","it","as","are","was","were","be",
        "by","or","from","but","not","have","has","had","you","i"
    ]);

    const words = text.toLowerCase()
        .replace(/[^\w\s]/g, "")
        .split(/\s+/);

    const freq = {};

    words.forEach(word => {
        if (!stopWords.has(word) && word.length > 2) {
            freq[word] = (freq[word] || 0) + 1;
        }
    });

    const sorted = Object.entries(freq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

    const list = document.getElementById("keywordResult");
    list.innerHTML = "";

    sorted.forEach(([word, count]) => {
        const li = document.createElement("li");
        li.textContent = `${word} (${count})`;
        list.appendChild(li);
    });
}

// File Upload
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = e => {
        document.getElementById("chatInput").value = e.target.result;
    };
    reader.readAsText(file);
}

// Export PDF
function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const text = document.getElementById("chatInput").value;
    const sentiment = document.getElementById("sentimentResult").innerText;
    const keywords = document.getElementById("keywordResult").innerText;

    doc.text("AI Chat Log Analyzer Report", 10, 10);
    doc.text(text.substring(0, 1000), 10, 20);
    doc.text(sentiment, 10, 60);
    doc.text(keywords, 10, 80);

    doc.save("Chat_Analysis_Report.pdf");
}

// Clear Data
function clearText() {
    document.getElementById("chatInput").value = "";
    document.getElementById("sentimentResult").innerText = "Awaiting analysis...";
    document.getElementById("keywordResult").innerHTML = "";
    if (chartInstance) chartInstance.destroy();
}