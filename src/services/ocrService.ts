import { createWorker } from 'tesseract.js';
import type { Expense } from '../types';

// Initialize Tesseract worker
let worker: Tesseract.Worker | null = null;

const initializeOCR = async (): Promise<Tesseract.Worker> => {
  if (worker) return worker;
  
  worker = await createWorker('eng');
  await worker.setParameters({
    tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,$ ',
  });
  
  return worker;
};

// Extract data from receipt image
export const extractReceiptData = async (file: File): Promise<Partial<Expense>> => {
  try {
    const worker = await initializeOCR();
    
    // Convert file to image data URL
    const imageDataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.readAsDataURL(file);
    });
    
    // Perform OCR
    const { data: { text } } = await worker.recognize(imageDataUrl);
    
    // Parse the extracted text
    const parsedData = parseReceiptText(text);
    
    return parsedData;
  } catch (error) {
    console.error('OCR extraction failed:', error);
    throw new Error('Failed to extract data from receipt');
  }
};

// Parse receipt text to extract relevant information
const parseReceiptText = (text: string): Partial<Expense> => {
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  let amount = 0;
  let description = '';
  let merchantName = '';
  
  // Look for total amount (common patterns)
  const amountPatterns = [
    /total[:\s]*\$?(\d+\.?\d*)/i,
    /amount[:\s]*\$?(\d+\.?\d*)/i,
    /\$(\d+\.?\d{2})/,
    /(\d+\.?\d{2})\s*$/ // Amount at end of line
  ];
  
  for (const line of lines) {
    for (const pattern of amountPatterns) {
      const match = line.match(pattern);
      if (match) {
        const foundAmount = parseFloat(match[1]);
        if (foundAmount > amount) {
          amount = foundAmount;
        }
      }
    }
  }
  
  // Extract merchant name (usually first non-empty line)
  if (lines.length > 0) {
    merchantName = lines[0];
    // Clean up merchant name
    merchantName = merchantName.replace(/[^a-zA-Z0-9\s]/g, '').trim();
  }
  
  // Generate description
  if (merchantName) {
    description = `Purchase at ${merchantName}`;
  } else {
    description = 'Receipt purchase';
  }
  
  // Try to categorize based on merchant name
  let category = 'Other';
  const merchantLower = merchantName.toLowerCase();
  
  if (merchantLower.includes('restaurant') || merchantLower.includes('cafe') || 
      merchantLower.includes('food') || merchantLower.includes('pizza') ||
      merchantLower.includes('mcdonalds') || merchantLower.includes('starbucks')) {
    category = 'Food & Dining';
  } else if (merchantLower.includes('gas') || merchantLower.includes('shell') || 
             merchantLower.includes('exxon') || merchantLower.includes('bp')) {
    category = 'Transportation';
  } else if (merchantLower.includes('walmart') || merchantLower.includes('target') || 
             merchantLower.includes('amazon') || merchantLower.includes('store')) {
    category = 'Shopping';
  }
  
  return {
    amount,
    description,
    category,
    date: new Date(),
  };
};

// Clean up OCR worker
export const cleanupOCR = async (): Promise<void> => {
  if (worker) {
    await worker.terminate();
    worker = null;
  }
};

// Validate receipt image before processing
export const validateReceiptImage = (file: File): boolean => {
  // Check file type
  if (!file.type.startsWith('image/')) {
    return false;
  }
  
  // Check file size (max 10MB)
  if (file.size > 10 * 1024 * 1024) {
    return false;
  }
  
  return true;
};
