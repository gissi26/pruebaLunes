import fs from 'fs';
import path from 'path';

const dataDir = path.join(__dirname, '../../data');
const usersFile = path.join(dataDir, 'users.json');
const tasksFile = path.join(dataDir, 'tasks.json');

export const connectDatabase = async (): Promise<void> => {
  // Ensure data directory exists
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    console.log('📁 Data directory created');
  }

  // Initialize users file if not exists
  if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, JSON.stringify([], null, 2));
    console.log('📄 users.json initialized');
  }

  // Initialize tasks file if not exists
  if (!fs.existsSync(tasksFile)) {
    fs.writeFileSync(tasksFile, JSON.stringify([], null, 2));
    console.log('📄 tasks.json initialized');
  }

  console.log('✅ Database connection established (file-based)');
};

export const readJSONFile = <T>(filePath: string): T => {
  const data = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(data) as T;
};

export const writeJSONFile = <T>(filePath: string, data: T): void => {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

export { usersFile, tasksFile };