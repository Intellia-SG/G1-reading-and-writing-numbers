import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config({ path: '.env.local' });

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const apiKey = process.env.VITE_ELEVENLABS_API_KEY;
const voiceId = 'Xb7hH8MSUJpSbSDYk0k2'; // Alice
const audioDir = path.join(__dirname, '../public/assets/audio');

if (!fs.existsSync(audioDir)) {
    fs.mkdirSync(audioDir, { recursive: true });
}

// Map styles to elevenlabs settings
const getElevenLabsSettings = (style) => {
    switch (style) {
        case 'celebration': return { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true };
        case 'encouragement': return { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true };
        case 'question': return { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true };
        case 'emphasis': return { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true };
        case 'thinking': return { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true };
        default: return { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true };
    }
};

const phrases = [
    // Intro
    { text: "Ready for a number adventure?", style: 'encouragement' },
    { text: "Join Wei Ming on a journey to read, write, and spell numbers 0 to 100 through stories, simulations, and fun games!", style: 'statement' },
    
    // Wonder
    { text: "If you had 47 stars, could you write that number in words?", style: 'question' },
    { text: "What if there's a secret code to turn numbers into words?", style: 'thinking' },
    { text: "What if numbers could talk? What would 'sixty-seven' look like?", style: 'question' },
    { text: "Every number has a name — and a hidden shape made of tens and ones!", style: 'statement' },
    { text: "Can you guess how many blocks are hiding inside the number 83?", style: 'question' },
    { text: "Numbers are like treasure chests — let's open them and see what's inside!", style: 'encouragement' },
    { text: "If someone gave you twenty-five candies, how would you count them super fast?", style: 'question' },
    { text: "There's a magical trick using groups of ten!", style: 'statement' },
    { text: "What comes after ninety-nine? And how do you write it?", style: 'question' },
    { text: "The biggest number we'll explore today has a very special name!", style: 'emphasis' },
    { text: "Let's find out together!", style: 'encouragement' },

    // Story
    { text: "One sunny morning, Wei Ming walked into the school library. He loved books, especially about dinosaurs! He looked around at the tall shelves full of colorful books and wondered...", style: 'statement' },
    { text: "How many books are here?", style: 'question' },
    { text: "The librarian smiled and said, \"We have forty-two books about dinosaurs!\" Wei Ming was confused. Forty-two? That sounds like a lot! But what does forty-two really mean?", style: 'statement' },
    { text: "42 is forty-two", style: 'emphasis' },
    { text: "Then his friend Priya showed him a trick! She grabbed 4 bundles of ten crayons and 2 single crayons. \"Look! 4 tens and 2 ones make 42!\" Suddenly, the number made sense!", style: 'statement' },
    { text: "4 tens plus 2 ones equals 42!", style: 'emphasis' },
    { text: "Wei Ming was so excited! Now he could read any number from zero all the way to one hundred! \"Can we practice more?\" he asked. And so, the number adventure began...", style: 'statement' },
    { text: "Numbers 0 to 100 — here we come!", style: 'encouragement' },

    // Games and Feedback
    { text: "Welcome to Number Ninja!", style: 'celebration' },
    { text: "Welcome to Cloud Hopper!", style: 'celebration' },
    { text: "Welcome to Space Match!", style: 'celebration' },
    { text: "Correct! Well done!", style: 'encouragement' },
    { text: "Great explanation!", style: 'encouragement' }
];

async function generate() {
    const mapData = {};

    for (let i = 0; i < phrases.length; i++) {
        const { text, style } = phrases[i];
        const safeName = text.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 50);
        const filename = `audio_${safeName}_${i}.mp3`;
        const filepath = path.join(audioDir, filename);

        mapData[text] = `/assets/audio/${filename}`;

        if (fs.existsSync(filepath)) {
            console.log(`Skipping (already exists): ${filename}`);
            continue;
        }

        console.log(`Generating: ${filename}`);

        if (!apiKey) {
            console.log(`No API key found. Skipping actual generation for ${filename}`);
            continue;
        }

        const settings = getElevenLabsSettings(style);

        try {
            const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'xi-api-key': apiKey
                },
                body: JSON.stringify({
                    text,
                    model_id: 'eleven_multilingual_v2',
                    voice_settings: settings
                })
            });

            if (!res.ok) {
                console.error(`Failed to generate ${filename}: ${res.statusText}`);
                const textErr = await res.text();
                console.error(textErr);
                continue;
            }

            const buffer = await res.arrayBuffer();
            fs.writeFileSync(filepath, Buffer.from(buffer));
            console.log(`Saved: ${filename}`);
        } catch (err) {
            console.error(`Error with ${filename}:`, err.message);
        }

        // small delay to prevent rate limit
        await new Promise(r => setTimeout(r, 500));
    }

    const mapFile = path.join(__dirname, '../src/utils/audioMap.js');
    fs.writeFileSync(mapFile, `export const audioMap = ${JSON.stringify(mapData, null, 2)};\n`);
    console.log('Done generating! Map saved to src/utils/audioMap.js');
}

generate();
