const crypto = require("crypto");
const initialKeys = require("../config/apiKeys");

class ApiKeyService {
    constructor() {
        this.keys = [
            ...initialKeys.map((k) => ({
                key: k.key,
                name: k.name,
                active: k.active,
                createdAt: new Date().toISOString(),
                lastUsed: null,
            })),
        ];
    }

    validate(key) {
        if (!key) return null;
        const found = this.keys.find((k) => k.key === key);
        if (found && found.active) {
            found.lastUsed = new Date().toISOString();
            return found;
        }
        return null;
    }

    find(key) {
        return this.keys.find((k) => k.key === key) || null;
    }

    getAll(mask = true) {
        return this.keys.map((k) => ({
            name: k.name,
            active: k.active,
            createdAt: k.createdAt,
            lastUsed: k.lastUsed,
            key: mask
                ? k.key.length > 6
                    ? `${k.key.substring(0, 3)}...${k.key.substring(k.key.length - 3)}`
                    : `${k.key.substring(0, 2)}***`
                : k.key,
            rawKeyPrefix: k.key.substring(0, 3),
        }));
    }

    create(name) {
        const rawKey = `gw_${crypto.randomBytes(16).toString("hex")}`;
        const newEntry = {
            key: rawKey,
            name: name || "New API Client",
            active: true,
            createdAt: new Date().toISOString(),
            lastUsed: null,
        };
        this.keys.push(newEntry);
        return {
            ...newEntry,
            key: rawKey, // Returned once upon creation so the user can copy it
        };
    }

    toggle(rawKeyOrPrefix) {
        const keyItem = this.keys.find(
            (k) => k.key === rawKeyOrPrefix || k.key.startsWith(rawKeyOrPrefix)
        );
        if (!keyItem) return null;
        keyItem.active = !keyItem.active;
        return keyItem;
    }
}

const apiKeyService = new ApiKeyService();
module.exports = apiKeyService;
