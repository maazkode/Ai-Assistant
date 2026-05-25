/**
 * Utility functions for text manipulation
 */

/**
 * Removes emoji characters from a string
 * @param text The string to process
 * @returns String without emojis
 */
export const removeEmojis = (text: string): string => {
    // Common emoji regex that covers most emoji ranges
    // Including surrogate pairs and various emoji blocks
    const emojiRegex = /[\u{1F300}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\u{231A}-\u{231B}\u{23E9}-\u{23EC}\u{23F0}\u{23F3}\u{25FD}-\u{25FE}\u{2B1B}-\u{2B1C}\u{2B50}\u{2B55}]/gu;

    return text.replace(emojiRegex, '');
};
