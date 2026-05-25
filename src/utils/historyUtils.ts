/**
 * historyUtils.ts
 * Shared utility for deriving icons and categories from conversation data.
 * Used by both HomeScreen (HistoryCard) and SearchScreen (SearchHistoryCard)
 * to ensure consistent iconography across the app.
 */

/**
 * Returns a FontAwesome6 icon name based on the conversation type.
 * Falls back to keyword detection on title/preview for generic 'simple' chats.
 */
export const getIconForConversation = (
    type: string,
    title: string = '',
    preview: string = ''
): string => {
    // Primary: use explicit conversation type
    switch (type) {
        case 'cooking':     return 'utensils';
        case 'rewrite':     return 'pen-to-square';
        case 'explain':     return 'circle-question';
        case 'brainstorm':  return 'wand-magic-sparkles';
        case 'grammar':     return 'spell-check';
        case 'lifeAdvice':  return 'heart-pulse';
        case 'planner':     return 'location-dot';
        case 'translate':   return 'language';
        case 'recommendations': return 'thumbs-up';
        case 'code':        return 'code';
        case 'quickAnswer': return 'bolt';
        case 'summarize':   return 'file-lines';
    }

    // Secondary: keyword detection for generic 'simple' chat types
    const text = `${title} ${preview}`.toLowerCase();

    if (text.includes('code') || text.includes('debug') || text.includes('program') || text.includes('function')) {
        return 'code';
    }
    if (text.includes('travel') || text.includes('trip') || text.includes('flight') || text.includes('itinerary')) {
        return 'location-dot';
    }
    if (text.includes('translate') || text.includes('translation') || text.includes('language')) {
        return 'language';
    }
    if (text.includes('rewrite') || text.includes('rephrase') || text.includes('improve')) {
        return 'pen-to-square';
    }
    if (text.includes('summarize') || text.includes('summary') || text.includes('shorten')) {
        return 'file-lines';
    }
    if (text.includes('grammar') || text.includes('spelling') || text.includes('proofread')) {
        return 'spell-check';
    }
    if (text.includes('brainstorm') || text.includes('idea') || text.includes('creative')) {
        return 'wand-magic-sparkles';
    }
    if (text.includes('advice') || text.includes('help me') || text.includes('suggest')) {
        return 'heart-pulse';
    }
    if (text.includes('recipe') || text.includes('cook') || text.includes('food') || text.includes('meal')) {
        return 'utensils';
    }
    if (text.includes('recommend') || text.includes('movie') || text.includes('book') || text.includes('music')) {
        return 'thumbs-up';
    }
    if (text.includes('explain') || text.includes('what is') || text.includes('how does') || text.includes('define')) {
        return 'circle-question';
    }

    return 'message';
};
