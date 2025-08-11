import * as tf from '@tensorflow/tfjs';

let model: tf.LayersModel | null = null;

// Categories for expense classification
const categories = [
  'Food & Dining',
  'Transportation',
  'House EMI/Rent',
  'Groceries',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Travel',
  'Other'
];

// Initialize ML model (simplified mock implementation)
export const initializeMLModel = async (): Promise<void> => {
  try {
    // In a real app, you would load a pre-trained model
    // For now, we'll create a simple mock model
    model = tf.sequential({
      layers: [
        tf.layers.dense({ inputShape: [100], units: 64, activation: 'relu' }),
        tf.layers.dense({ units: 32, activation: 'relu' }),
        tf.layers.dense({ units: categories.length, activation: 'softmax' })
      ]
    });
    
    console.log('ML model initialized successfully');
  } catch (error) {
    console.error('Failed to initialize ML model:', error);
  }
};

// Simple text preprocessing (for future ML model use)
// const preprocessText = (text: string): number[] => {
//   // Convert text to a simple feature vector (bag of words approach)
//   const words = text.toLowerCase().split(/\s+/);
//   const features = new Array(100).fill(0);
  
//   // Simple hash function to map words to feature indices
//   words.forEach(word => {
//     const hash = word.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
//     const index = hash % 100;
//     features[index] = 1;
//   });
  
//   return features;
// };

// Categorize expense using ML
export const categorizeWithML = async (description: string): Promise<string> => {
  try {
    if (!model) {
      await initializeMLModel();
    }

    // For demo purposes, use rule-based classification
    // In a real app, you would use the actual ML model
    const desc = description.toLowerCase();
    
    // Check for groceries first (more specific)
    if (desc.includes('grocery') || desc.includes('supermarket') || desc.includes('walmart') || 
        desc.includes('target') || desc.includes('costco') || desc.includes('safeway') ||
        desc.includes('kroger') || desc.includes('whole foods') || desc.includes('trader joe') ||
        desc.includes('vegetables') || desc.includes('fruits') || desc.includes('milk') ||
        desc.includes('bread') || desc.includes('eggs') || desc.includes('meat') ||
        desc.includes('groceries') || desc.includes('market') || desc.includes('fresh produce')) {
      return 'Groceries';
    }
    
    if (desc.includes('food') || desc.includes('restaurant') || desc.includes('dining') || 
        desc.includes('lunch') || desc.includes('dinner') || desc.includes('coffee') ||
        desc.includes('cafe') || desc.includes('takeout') || desc.includes('delivery')) {
      return 'Food & Dining';
    }
    
    if (desc.includes('gas') || desc.includes('uber') || desc.includes('taxi') || 
        desc.includes('bus') || desc.includes('metro') || desc.includes('parking')) {
      return 'Transportation';
    }
    
    if (desc.includes('rent') || desc.includes('emi') || desc.includes('mortgage') || 
        desc.includes('house') || desc.includes('apartment') || desc.includes('landlord') ||
        desc.includes('property') || desc.includes('housing') || desc.includes('home loan')) {
      return 'House EMI/Rent';
    }
    
    if (desc.includes('amazon') || desc.includes('store') || desc.includes('shop') || 
        desc.includes('clothes') || desc.includes('electronics')) {
      return 'Shopping';
    }
    
    if (desc.includes('movie') || desc.includes('netflix') || desc.includes('spotify') || 
        desc.includes('game') || desc.includes('concert')) {
      return 'Entertainment';
    }
    
    if (desc.includes('electric') || desc.includes('water') || desc.includes('internet') || 
        desc.includes('phone') || desc.includes('utility')) {
      return 'Bills & Utilities';
    }
    
    if (desc.includes('doctor') || desc.includes('hospital') || desc.includes('pharmacy') || 
        desc.includes('medical') || desc.includes('dentist')) {
      return 'Healthcare';
    }
    
    if (desc.includes('school') || desc.includes('book') || desc.includes('course') || 
        desc.includes('tuition') || desc.includes('education')) {
      return 'Education';
    }
    
    if (desc.includes('flight') || desc.includes('hotel') || desc.includes('vacation') || 
        desc.includes('trip') || desc.includes('travel')) {
      return 'Travel';
    }
    
    return 'Other';
  } catch (error) {
    console.error('ML categorization error:', error);
    return 'Other';
  }
};

// Train model with user data (for future implementation)
export const trainModelWithUserData = async (expenses: Array<{ description: string; category: string }>): Promise<void> => {
  try {
    if (!model) {
      await initializeMLModel();
    }
    
    // In a real implementation, you would retrain the model with user's expense data
    console.log('Training model with', expenses.length, 'expenses');
    
    // For now, just log the training data
    expenses.forEach(expense => {
      console.log(`Training: "${expense.description}" -> ${expense.category}`);
    });
  } catch (error) {
    console.error('Model training error:', error);
  }
};
