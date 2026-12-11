import { v4 as uuidv4 } from 'uuid';
import { getDoc, putDoc } from './docStore';

export async function getMessages() {
  const doc = await getDoc('inbox', 'messages');
  if (!Array.isArray(doc)) return [];
  return doc.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function createMessage(data) {
  const messages = await getMessages();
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
  await putDoc('inbox', 'messages', messages);
  return message;
}
