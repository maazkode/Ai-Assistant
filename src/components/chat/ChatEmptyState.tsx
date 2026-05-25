import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6'; // Optional if you add an icon
import { spacing, typography } from '../../theme';
import { useTheme } from '../../context/ThemeContext';

const ChatEmptyState: React.FC = () => {
    const { colors: themeColors } = useTheme();
    const styles = createStyles(themeColors);

    return (
        <View style={styles.emptyState}>
            <View style={styles.iconContainer}>
                <FontAwesome name="comments" size={64} color={themeColors.primary} style={{ opacity: 0.8 }} />
            </View>
            <Text style={styles.emptyTitle}>How can I help you today?</Text>
            <Text style={styles.emptySubtitle}>Ask me anything!</Text>
        </View>
    );
};

const createStyles = (themeColors: any) => StyleSheet.create({
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: spacing.xl,
        paddingBottom: spacing['4xl'], // Add some bottom padding to center it visually above input
    },
    iconContainer: {
        marginBottom: spacing.lg,
    },
    emptyTitle: {
        fontSize: typography.fontSize['3xl'],
        fontWeight: 'bold',
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.bold,
        textAlign: 'center',
        marginBottom: spacing.sm,
    },
    emptySubtitle: {
        fontSize: typography.fontSize.lg,
        color: themeColors.text.secondary,
        fontFamily: typography.fontFamily.regular,
        textAlign: 'center',
    },
});

export default ChatEmptyState;
