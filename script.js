/**
 * BRAND CRAFT - MASTER LOGIC
 */

// --- SECTION 1: PERSONAL BRAND FORM LOGIC ---
const generateBtn = document.getElementById('generateBtn');

if (generateBtn) {
    generateBtn.addEventListener('click', function() {
        // 1. Capture user inputs
        const type = document.getElementById('brandType').value;
        const tone = document.getElementById('brandTone').value;
        const color = document.getElementById('colorPref').value || "pink and brown";

        // 2. Simple Validation
        if (!type || !tone) {
            alert("Please fill in the Brand Type and Tone!");
            return;
        }

        // 3. Store data for the final page
        localStorage.setItem('selectedBrandType', type);
        localStorage.setItem('selectedBrandTone', tone);
        localStorage.setItem('selectedColor', color);
        
        // 4. Reveal the Suggestion Grid
        const resultsSection = document.getElementById('resultsSection');
        const wrapper = document.getElementById('suggestionsWrapper');
        
        if (resultsSection && wrapper) {
            resultsSection.style.display = 'block';
            wrapper.innerHTML = ""; // Clear any old suggestions

            // Create 3 identity options
            const options = [
                { name: `${tone} ${type}`, desc: "Elevating the everyday." },
                { name: `the ${type} collective`, desc: "Authenticity redefined." },
                { name: `studio ${tone}`, desc: "Your vision, our craft." }
            ];

            options.forEach(opt => {
                const card = document.createElement('div');
                card.className = "suggestion-card"; // Make sure this is styled in your CSS
                card.style = "background-color: #A67B5B; padding: 40px; border-radius: 15px; cursor: pointer; width: 250px; text-align: center; transition: 0.3s;";
                
                card.innerHTML = `
                    <h3 style="color: #fff; font-style: italic; font-size: 1.5rem;">${opt.name.toLowerCase()}</h3>
                    <p style="color: #fff; font-size: 0.8rem; margin-top: 10px;"><i>${opt.desc}</i></p>
                `;
                
                // When a user selects a brand name
                card.onclick = function() {
                    localStorage.setItem('selectedBrandName', opt.name.toLowerCase());
                    window.location.href = "final-brand.html";
                };

                // Hover effect logic
                card.onmouseover = () => card.style.transform = "scale(1.05)";
                card.onmouseout = () => card.style.transform = "scale(1)";
                
                wrapper.appendChild(card);
            });

            // Smooth scroll to suggestions
            resultsSection.scrollIntoView({ behavior: 'smooth' });
        }
    });
}

// --- SECTION 2: FINAL BRAND PAGE AI GENERATION ---
let selectedImageUrl = "";

async function generateMultiLogos() {
    const grid = document.getElementById('logoGrid');
    const finalName = document.getElementById('finalName');
    const downloadBtn = document.getElementById('downloadBtn');

    if (!grid) return; // Exit if we aren't on the final page

    // Retrieve the saved preferences
    const name = localStorage.getItem('selectedBrandName') || "Brand";
    const type = localStorage.getItem('selectedBrandType') || "Identity";
    const userColor = localStorage.getItem('selectedColor') || "pink and brown";

    if (finalName) finalName.innerText = name;

    // Show loading state
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 50px;">
                        <div class="spinner"></div>
                        <p style="color: #A67B5B; font-weight: bold;">AI is painting in ${userColor}...</p>
                      </div>`;

    const styles = [
        "minimalist vector icon",
        "modern geometric style",
        "elegant line art emblem",
        "luxury typography symbol"
    ];

    let loadedCount = 0;

    styles.forEach((style) => {
        const seed = Math.floor(Math.random() * 1000000);
        // We inject the user's color preference directly into the AI prompt here
        const prompt = `professional ${style} logo for ${name}, ${type} industry, Primary Color: ${userColor}, white background, flat design`;
        const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=512&height=512&nologo=true&seed=${seed}`;

        const img = new Image();
        img.src = url;
        img.style = "width: 100%; border-radius: 12px; cursor: pointer; border: 3px solid transparent; transition: 0.3s; display: none;";
        
        img.onload = () => {
            loadedCount++;
            img.style.display = "block";
            if (loadedCount === 1) grid.innerHTML = ""; // Clear loading text
            grid.appendChild(img);
        };

        img.onclick = () => {
            grid.querySelectorAll('img').forEach(i => i.style.borderColor = "transparent");
            img.style.borderColor = "#F8A4B4"; // Pink highlight for selection
            selectedImageUrl = url;
            
            if (downloadBtn) {
                downloadBtn.disabled = false;
                downloadBtn.style.opacity = "1";
                downloadBtn.style.cursor = "pointer";
            }
        };
    });
}

// Initialization
if (document.getElementById('logoGrid')) {
    window.onload = generateMultiLogos;
}