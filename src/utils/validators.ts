export interface ValidationResult {
  isValid: boolean;
  message?: string;
}

export const validateUrl = (url: string): ValidationResult => {
  if (!url.trim()) {
    return { isValid: false, message: 'URL is required' };
  }
  
  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      return { isValid: false, message: 'URL must start with http:// or https://' };
    }
    return { isValid: true };
  } catch {
    return { isValid: false, message: 'Invalid URL format' };
  }
};

export const validateShortcode = (
  shortcode: string,
  existingShortcodes: Set<string>
): ValidationResult => {
  if (!shortcode.trim()) {
    return { isValid: true }; // Empty is valid (will generate)
  }
  
  if (shortcode.length < 3 || shortcode.length > 24) {
    return { 
      isValid: false, 
      message: 'Shortcode must be between 3 and 24 characters' 
    };
  }
  
  if (!/^[a-zA-Z0-9]+$/.test(shortcode)) {
    return { 
      isValid: false, 
      message: 'Shortcode can only contain letters and numbers' 
    };
  }
  
  if (existingShortcodes.has(shortcode)) {
    return { 
      isValid: false, 
      message: 'Shortcode already exists' 
    };
  }
  
  return { isValid: true };
};

export const validateExpiryMinutes = (minutes: string): ValidationResult => {
  if (!minutes.trim()) {
    return { isValid: true }; // Empty is valid (will use default)
  }
  
  const num = parseInt(minutes, 10);
  if (isNaN(num)) {
    return { isValid: false, message: 'Must be a number' };
  }
  
  if (num <= 0) {
    return { isValid: false, message: 'Must be greater than 0' };
  }
  
  if (num > 525600) { // 1 year in minutes
    return { isValid: false, message: 'Cannot exceed 1 year' };
  }
  
  return { isValid: true };
};

export const validateBatchRow = (
  row: { url: string; shortcode: string; minutes: string },
  existingShortcodes: Set<string>
): ValidationResult[] => {
  const results: ValidationResult[] = [];
  
  results.push(validateUrl(row.url));
  results.push(validateShortcode(row.shortcode, existingShortcodes));
  results.push(validateExpiryMinutes(row.minutes));
  
  return results;
};