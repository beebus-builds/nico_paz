import fs from 'node:fs';
import path from 'node:path';
import { v4 as uuidv4 } from 'uuid';

const DATA_DIR = path.join(process.cwd(), 'data');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function getMessages() {
  try {
    if (!fs.existsSync(MESSAGES_FILE)) return [];
    const raw = fs.readFileSync(MESSAGES_FILE, 'utf8');
    const parsed = raw.trim() ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) : [];
  } catch {
    return [];
  }
}

export function createMessage(data) {
  ensureDataDir();
  const messages = getMessages();
  const message = {
    id: uuidv4(),
    name: data.name || '',
    email: data.email || '',
    subject: data.subject || '',
    message: data.message || '',
    lang: data.lang || '',
    createdAt: new Date().toISOString(),
    read: false,
  };
  messages.unshift(message);
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2));
  return message;
}
