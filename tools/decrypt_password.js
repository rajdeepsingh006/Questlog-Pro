// Standalone script to decrypt QuestLog passwords
// Usage: node tools/decrypt_password.js <encrypted_string>

const MASTER_KEY = "QUESTLOG_KEEPER_SECRET_KEY_v1";

const questDecipher = (cipher) => {
    if (!cipher) return "Error: No cipher provided.";

    try {
        const matches = cipher.match(/.{1,2}/g);
        if (!matches) return '';

        const encryptedBytes = matches.map(b => parseInt(b, 16));
        const keyChars = MASTER_KEY.split('').map(c => c.charCodeAt(0));

        const decrypted = encryptedBytes.map((byte, index) => {
            return byte ^ keyChars[index % keyChars.length];
        });

        return String.fromCharCode(...decrypted);
    } catch (e) {
        return "Error: Invalid cipher format.";
    }
};

// CLI Interaction
const args = process.argv.slice(2);
if (args.length === 0) {
    console.log("Usage: node tools/decrypt_password.js <encrypted_string>");
    console.log("Example: node tools/decrypt_password.js 1a2b3c");
} else {
    const hidden = args[0];
    console.log("\n🔐 DECIPHERING...");
    console.log("--------------------------------");
    console.log(`Cipher:   ${hidden}`);
    console.log(`Password: ${questDecipher(hidden)}`);
    console.log("--------------------------------\n");
}
