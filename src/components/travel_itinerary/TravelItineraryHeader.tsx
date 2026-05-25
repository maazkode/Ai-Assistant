import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { scale, scaleFont } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface TravelItineraryHeaderProps {
    onBack: () => void;
}

const TravelItineraryHeader: React.FC<TravelItineraryHeaderProps> = ({ onBack }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={styles.header}>
            <TouchableOpacity onPress={onBack} style={styles.backButton}>
                <FontAwesome name="arrow-left" size={scale(20)} color={themeColors.text.primary} />
            </TouchableOpacity>
            <View style={styles.headerCenter}>
                <Text style={styles.headerTitle}>Travel Itinerary</Text>
                <Text style={styles.headerEmoji}>✈️</Text>
            </View>
            {/* Placeholder for right side to ensure center alignment */}
            <View style={styles.headerRight} />
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: themeColors.border.light,
        backgroundColor: themeColors.background.primary,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    headerCenter: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.xs,
    },
    headerTitle: {
        fontSize: scaleFont(18),
        fontWeight: 'bold',
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.bold,
    },
    headerEmoji: {
        fontSize: scaleFont(18),
    },
    headerRight: {
        width: 40,
    }
});

export default TravelItineraryHeader;
