import React from 'react';
import { View, StyleSheet } from 'react-native';
import FilterChip from '../common/FilterChip';
import { colors, spacing } from '../../theme';
import { moderateScale } from '../../utils/responsive';

interface SearchFilterListProps {
    selectedFilter: string;
    onSelectFilter: (filter: string) => void;
    horizontalPadding?: number;
}

const SearchFilterList: React.FC<SearchFilterListProps> = ({
    selectedFilter,
    onSelectFilter,
    horizontalPadding = spacing.base,
}) => {
    // Filters displayed as a wrapped grid (no horizontal scrolling).
    const filters = [
        'All',
        'Rewrite Text',
        'Cooking Help',
        'Quick Answer',
        'Brainstorm',
        'Summarize',
        'Code Helper',
        'Plan Schedule',
        'Life Advice',
        'Grammar Check',
        'Recommendations',
        'Travel Itinerary',
        'Translate',
    ];

    return (
        <View style={[styles.filtersContainer, { paddingHorizontal: horizontalPadding }]}>
            <View style={styles.filterGrid}>
                {filters.map((filter) => (
                    <View key={filter} style={styles.chipWrapper}>
                        <FilterChip
                            label={filter}
                            isSelected={selectedFilter === filter}
                            onPress={() => onSelectFilter(filter)}
                        />
                    </View>
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    filtersContainer: {
        backgroundColor: 'transparent',
        paddingVertical: spacing.md,
        // Let it grow to multiple rows (no horizontal scroll)
    },
    filterGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'flex-start',
    },
    chipWrapper: {
        marginRight: spacing.sm,
        marginBottom: spacing.xs,
    },
});

export default SearchFilterList;
