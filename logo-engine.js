/**
 * LOGO-ENGINE.JS
 * 1. Uses Groq to brainstorm logo ideas based on user's Brand Type.
 * 2. Uses Pollinations AI to draw the actual images.
 */

const GROQ_API_KEY = "YOUR_GROQ_API_KEY_HERE"; // <-- Paste your key here

async function getGroqLogoSuggestions() {
    // 1. Pull the user's inputs from local storage
    const name = localStorage.getItem('selectedBrandName') || "My Brand";
    const type = localStorage.getItem('selectedBrandType') || "business"; // e.g., 'skincare'
    const color = localStorage.getItem('selectedColor') || "black";
    const tone = localStorage.getItem('selectedBrandTone') || "minimalist";

    const grid = document.getElementById('logoGrid');
    if (!grid) return;

    // Show loading spinner
    grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 50px;">
            <div class="spinner" style="margin: 0 auto 20px auto; width: 40px; height: 40px; border: 4px solid #EFE3D8; border-top: 4px solid #A67B5B; border-radius: 50%; animation: spin 1s linear infinite;"></div>
            <p style="color: #A67B5B; font-weight: bold;">Groq AI is designing ${type} concepts...</p>
        </div>
    `;

    try {
        // 2. Ask Groq to brainstorm based heavily on the BRAND TYPE
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${GROQ_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "llama3-8b-8192",
                messages: [{
                    role: "system",
                    content: "You are an expert logo designer. Provide exactly 4 short, distinct image generation prompts for a logo. Each prompt must be one sentence. Do not include numbers, bullet points, or introductory text."
                }, {
                    role: "user",
                    content: `Create 4 visual logo descriptions for a brand named '${name}'. The brand type/industry is '${type}'. The style should be ${tone}. The primary color is ${color}. Make sure the symbols relate to the ${type} industry. Flat vector style, white background.`
                }]
            })
        });

        const data = await response.json();
        const groqText = data.choices[0].message.content;
        
        // Split the text into an array of 4 prompts
        const prompts = groqText.split('\n').filter(p => p.trim().length > 10).slice(0, 4);

        // 3. Send Groq's ideas to the Image Generator
        renderLogos(prompts, name);

    } catch (error) {
        console.error("Groq API Error:", error);
        grid.innerHTML = `<p style="color: red; grid-column: 1/-1;">Error connecting to Groq. Please check your API key.</p>`;
    }
}

function renderLogos(prompts, brandName) {
    const grid = document.getElementById('logoGrid');
    const downloadBtn = document.getElementById('downloadBtn');
    grid.innerHTML = ""; // Clear spinner

    prompts.forEach((promptText) => {
        // Create a unique seed so images don't duplicate
        const seed = Math.floor(Math.random() * 999999);
        
        // Combine Groq's idea with strict formatting instructions for the AI painter
        const finalPrompt = encodeURIComponent(`${promptText.trim()}, minimalist flat vector logo for ${brandName}, high resolution, white background`);
        
        // Call the image generator API
        const imageUrl = `https://image.pollinations.ai/prompt/${finalPrompt}?width=512&height=512&nologo=true&seed=${seed}`;

        // Create the image card
        const imgCard = document.createElement('div');
        imgCard.className = "logo-option";
        imgCard.style = "background: #EFE3D8; border-radius: 12px; border: 4px solid transparent; overflow: hidden; cursor: pointer; transition: 0.3s; display: flex; align-items: center; justify-content: center; min-height: 200px;";

        const img = new Image();
        img.crossOrigin = "anonymous"; // Helps with downloading
        img.style = "width: 100%; display: block;";
        
        // If the Wi-Fi blocks the image, show the error text you saw in your screenshot
        img.onerror = () => {
            imgCard.innerHTML = `<p style="color: red; padding: 20px; text-align: center; font-style: italic;">Network blocked AI connection.</p>`;
        };

        img.onload = () => {
            imgCard.innerHTML = ""; // Clear background if image loads
            imgCard.appendChild(img);
        };

        img.src = imageUrl;
        imgCard.appendChild(img);

        // Selection Logic
        imgCard.onclick = () => {
            // Remove border from all options
            document.querySelectorAll('.logo-option').forEach(card => card.style.borderColor = "transparent");
            // Add pink border to clicked option
            imgCard.style.borderColor = "#F8A4B4";
            
            // Enable download
            window.selectedImageUrl = imageUrl;
            if (downloadBtn) {
                downloadBtn.disabled = false;
                downloadBtn.style.opacity = "1";
                downloadBtn.style.cursor = "pointer";
            }
        };

        grid.appendChild(imgCard);
    });
}