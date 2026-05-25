import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { useTheme } from '../../context/ThemeContext';

interface SearchEmptyStateProps {
    isLoading: boolean;
    searchQuery: string;
}

const SearchEmptyState: React.FC<SearchEmptyStateProps> = ({ isLoading, searchQuery }) => {
    const { colors: themeColors } = useTheme();
    const styles = createStyles(themeColors);

    if (isLoading) {
        return (
            <View style={styles.emptyState}>
                <Text style={styles.emptyText}>Loading conversations...</Text>
            </View>
        );
    }

    return (
        <View style={styles.emptyState}>
            <FontAwesome name="magnifying-glass" size={48} color={themeColors.text.tertiary} />
            <Text style={styles.emptyText}>
                {searchQuery ? 'No results found' : 'No conversations yet'}
            </Text>
            <Text style={styles.emptySubtext}>
                {searchQuery
                    ? 'Try a different search term or filter'
                    : 'Start a conversation to see it here'}
            </Text>
        </View>
    );
};

const createStyles = (themeColors: any) => StyleSheet.create({
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing['3xl'],
        paddingHorizontal: spacing.xl,
    },
    emptyText: {
        fontSize: typography.fontSize.lg,
        fontFamily: typography.fontFamily.semiBold,
        color: themeColors.text.primary,
        marginTop: spacing.lg,
        textAlign: 'center',
    },
    emptySubtext: {
        fontSize: typography.fontSize.sm,
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.secondary,
        marginTop: spacing.sm,
        textAlign: 'center',
    },
});

export default SearchEmptyState;
