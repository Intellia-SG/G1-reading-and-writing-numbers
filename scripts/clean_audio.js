import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Import the audio map dynamically (using fs to read it directly to avoid module caching issues in scripts)
const mapFile = path.join(__dirname, '../src/utils/audioMap.js');
const audioDir = path.join(__dirname, '../public/assets/audio');

if (fs.existsSync(mapFile) && fs.existsSync(audioDir)) {
    const mapContent = fs.readFileSync(mapFile, 'utf8');
    
    // Extract the JSON object from the export statement
    const match = mapContent.match(/export const audioMap = ({[\s\S]*});/);
    
    if (match && match[1]) {
        try {
            const audioMap = JSON.parse(match[1]);
            const validPaths = new Set(Object.values(audioMap).map(p => path.basename(p)));
            
            const existingFiles = fs.readdirSync(audioDir);
            let deletedCount = 0;
            
            for (const file of existingFiles) {
                if (file.endsWith('.mp3') && !validPaths.has(file)) {
                    fs.unlinkSync(path.join(audioDir, file));
                    console.log(`Deleted orphaned audio: ${file}`);
                    deletedCount++;
                }
            }
            console.log(`Cleanup complete. Removed ${deletedCount} files.`);
        } catch (e) {
            console.error("Error parsing audioMap.js", e);
        }
    }
} else {
    console.log("No audioMap.js or audio directory found. Nothing to clean.");
}
