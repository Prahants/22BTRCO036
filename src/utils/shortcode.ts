const CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const SHORTCODE_LENGTH = 8;

export const generateShortcode = (): string => {
  let result = '';
  const charactersLength = CHARACTERS.length;
  for (let i = 0; i < SHORTCODE_LENGTH; i++) {
    result += CHARACTERS.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
};

export const isValidShortcode = (shortcode: string): boolean => {
  const regex = /^[a-zA-Z0-9]{3,24}$/;
  return regex.test(shortcode);
};

export const generateAlternativeShortcodes = (baseShortcode: string, count: number = 3): string[] => {
  const alternatives: string[] = [];
  for (let i = 0; i < count; i++) {
    const modified = baseShortcode + Math.floor(Math.random() * 100).toString();
    alternatives.push(modified.slice(0, 24)); // Ensure max length
  }
  return alternatives;
};

export const isShortcodeUnique = (
  shortcode: string,
  existingShortcodes: Set<string>
): boolean => {
  return !existingShortcodes.has(shortcode);
};