
'use client';
// Note: This is a client-side simulation of the provided security utilities.
// A real implementation would use a secure backend.

// A simple (and insecure) way to simulate crypto for the browser.
// In a real app, use the Web Crypto API.
const simpleHash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash |= 0; // Convert to 32bit integer
    }
    // Convert to a longer hex string to ensure we have enough characters
    let hex = '';
    for (let i = 0; i < 8; i++) {
        hex += ((hash >> (i * 4)) & 0xF).toString(16);
    }
    return hex;
}

export class SecurityGenerators {
    static generateSecureAccountId(userId: string) {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 6);
        const base = `${userId}${timestamp}${random}`;
        
        // Using a very simple hash for demo purposes. NOT SECURE.
        // A more robust client-side approach would be needed for a real app,
        // but server-side generation is ideal. Let's make it longer.
        const longHash = simpleHash(base) + simpleHash(timestamp) + simpleHash(random);

        return longHash.substring(0, 10).toUpperCase();
    }

    static generateTransactionId() {
        const random = Math.random().toString(36).substring(2, 8);
        return `TXN${Date.now()}${random}`.toUpperCase();
    }

    static isWeakPin(pin: string) {
        if (pin.length !== 4 || !/^\d+$/.test(pin)) return true;
        
        const weakPatterns = [
            /^(\d)\1{3}$/, // Repeated digits (1111)
            /^(0123|1234|2345|3456|4567|5678|6789|9876|8765|7654|6543|5432|4321|3210)$/, // Sequential
            /^19\d{2}|20\d{2}$/, // Birth years
            /^(\d)\1(\d)\2$/, // Repeated pairs (1122)
            /^(\d)(\d)\1\2$/, // Alternating (1212)
        ];
        
        return weakPatterns.some(pattern => pattern.test(pin));
    }

    static sanitizeInput(input: any) {
        if (typeof input !== 'string') return input;
        
        // Basic XSS and injection prevention
        return input
            .replace(/[<>]/g, '') 
            .replace(/['"\\;]/g, '')
            .substring(0, 255)
            .trim();
    }

    static validateAccountId(accountId: string) {
        if (!accountId) return false;
        const validFormat = /^[A-Z0-9]{10}$/.test(accountId);
        const noSpecialChars = !/[<>'"\\]/.test(accountId);
        return validFormat && noSpecialChars;
    }

    // In a real app, hashing should be done on the server with bcrypt.
    // This is a mock for client-side demonstration.
    static async hashPin(pin: string): Promise<string> {
        // This is NOT a secure hash. For demonstration purposes only.
        return Promise.resolve(`mock-hash-for-${pin}`);
    }

    static async verifyPin(pin: string, hashedPin: string): Promise<boolean> {
        // This is NOT a secure verification. For demonstration purposes only.
        return Promise.resolve(`mock-hash-for-${pin}` === hashedPin);
    }
}
