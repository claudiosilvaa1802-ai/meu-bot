export function isAdmin(userId) {
const ownerId = process.env.OWNER_ID;
const adminIds = process.env.ADMIN_IDS ? process.env.ADMIN_IDS.split(",") : [];
return userId === ownerId || adminIds.includes(userId);
}
