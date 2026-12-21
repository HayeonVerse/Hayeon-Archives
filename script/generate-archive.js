const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "../assets/fromm");
const OUTPUT = path.join(ROOT, "archive.json");
const DATA_OUTPUT = path.join(ROOT, "archive-data.json");

function countMedia(messages, singular, plural) {
    return messages.reduce((count, message) => {
        if (Array.isArray(message[plural])) return count + message[plural].length;
        return count + (message[singular] ? 1 : 0);
    }, 0);
}

function generateArchive() {
    const archive = [];
    const archiveData = [];

    if (!fs.existsSync(ROOT)) {
        throw new Error(`Folder not found: ${ROOT}`);
    }

    for (const year of fs.readdirSync(ROOT).sort()) {
        if (!/^\d{4}$/.test(year)) continue;
        const yearPath = path.join(ROOT, year);
        if (!fs.statSync(yearPath).isDirectory()) continue;

        for (const month of fs.readdirSync(yearPath).sort()) {
            if (!/^\d{2}$/.test(month)) continue;
            const monthPath = path.join(yearPath, month);
            if (!fs.statSync(monthPath).isDirectory()) continue;

            for (const day of fs.readdirSync(monthPath).sort()) {
                if (!/^\d{2}$/.test(day)) continue;
                const dayPath = path.join(monthPath, day);
                const infoPath = path.join(dayPath, "info.json");
                if (!fs.existsSync(infoPath)) continue;

                const info = JSON.parse(fs.readFileSync(infoPath, "utf8"));
                const messages = Array.isArray(info.messages) ? info.messages : [];
                const folder = `${year}/${month}/${day}`;
                const date = info.date || `${year}-${month}-${day}`;

                archive.push({
                    folder,
                    date,
                    messages: messages.length,
                    images: countMedia(messages, "image", "images"),
                    videos: countMedia(messages, "video", "videos"),
                    voices: countMedia(messages, "voice", "voices"),
                    stickers: countMedia(messages, "sticker", "stickers")
                });

                // Spread the complete info.json object so notices, credits,
                // messages and any future date-specific fields are retained.
                archiveData.push({ folder, ...info, date });
            }
        }
    }

    archive.sort((a, b) => b.folder.localeCompare(a.folder));
    archiveData.sort((a, b) => b.folder.localeCompare(a.folder));

    fs.writeFileSync(OUTPUT, JSON.stringify(archive, null, 4) + "\n");
    fs.writeFileSync(DATA_OUTPUT, JSON.stringify(archiveData, null, 4) + "\n");

    console.log(`✓ archive.json generated (${archive.length} conversations)`);
    console.log(`✓ archive-data.json generated (${archiveData.length} conversations)`);
}

generateArchive();
