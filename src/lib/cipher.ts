// A simple symmetric encryption for the QuestLog Pro
// WARNING: This is for data obfuscation. It is NOT military-grade security.

const MASTER_KEY = "QUESTLOG_KEEPER_SECRET_KEY_v1";

export const questCipher = (text: string): string => {
    const textChars = text.split('').map(c => c.charCodeAt(0));
    const keyChars = MASTER_KEY.split('').map(c => c.charCodeAt(0));

    const encrypted = textChars.map((charCode, index) => {
        return charCode ^ keyChars[index % keyChars.length];
    });

    // Convert to specific Hex string to look "cool" and "encrypted"
    return encrypted.map(b => b.toString(16).padStart(2, '0')).join('');
};

export const questDecipher = (cipher: string): string => {
    const matches = cipher.match(/.{1,2}/g);
    if (!matches) return '';

    const encryptedBytes = matches.map(b => parseInt(b, 16));
    const keyChars = MASTER_KEY.split('').map(c => c.charCodeAt(0));

    const decrypted = encryptedBytes.map((byte, index) => {
        return byte ^ keyChars[index % keyChars.length];
    });

    return String.fromCharCode(...decrypted);
};
