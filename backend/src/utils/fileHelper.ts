import fs from 'fs';
import path from 'path';

export const readJsonFile = <T>(filePath: string): T => {
  try {
    const absolutePath = path.resolve(filePath);
    const data = fs.readFileSync(absolutePath, 'utf-8');
    return JSON.parse(data) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error(`Archivo no encontrado: ${filePath}`);
    }
    throw new Error(`Error al leer el archivo: ${(error as Error).message}`);
  }
};

export const writeJsonFile = <T>(filePath: string, data: T): void => {
  try {
    const absolutePath = path.resolve(filePath);
    const jsonData = JSON.stringify(data, null, 2);
    fs.writeFileSync(absolutePath, jsonData, 'utf-8');
  } catch (error) {
    throw new Error(`Error al escribir el archivo: ${(error as Error).message}`);
  }
};