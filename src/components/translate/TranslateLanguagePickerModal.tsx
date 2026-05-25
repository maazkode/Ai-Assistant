import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, FlatList } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, borderRadius, typography } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { Language, LANGUAGES } from '../../types/languages';
import { useTheme } from '../../context/ThemeContext';

interface TranslateLanguagePickerModalProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (language: Language) => void;
    pickingFor: 'from' | 'to';
}

const TranslateLanguagePickerModal: React.FC<TranslateLanguagePickerModalProps> = ({
    visible,
    onClose,
    onSelect,
    pickingFor,
}) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>
                            Select {pickingFor === 'from' ? 'Source' : 'Target'} Language
                        </Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <FontAwesome name="xmark" size={moderateScale(20)} color={themeColors.text.primary} />
                        </TouchableOpacity>
                    </View>

                    <FlatList
                        data={LANGUAGES}
                        keyExtractor={(item) => item.code}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.languageItem}
                                onPress={() => onSelect(item)}
                            >
                                <Text style={styles.languageFlag}>{item.flag}</Text>
                                <View style={styles.languageInfo}>
                                    <Text style={styles.languageName}>{item.name}</Text>
                                    {item.nativeName && (
                                        <Text style={styles.nativeName}>{item.nativeName}</Text>
                                    )}
                                </View>
                            </TouchableOpacity>
                        )}
                        ItemSeparatorComponent={() => <View style={styles.separator} />}
                        contentContainerStyle={styles.listContent}
                    />
                </View>
            </View>
        </Modal>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: themeColors.background.primary,
        borderTopLeftRadius: borderRadius['2xl'],
        borderTopRightRadius: borderRadius['2xl'],
        height: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: themeColors.border.light,
    },
    modalTitle: {
        fontSize: moderateScale(18),
        fontWeight: 'bold',
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.bold,
    },
    closeButton: {
        padding: spacing.xs,
    },
    listContent: {
        paddingBottom: spacing.xl,
    },
    languageItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.lg,
    },
    languageFlag: {
        fontSize: moderateScale(24),
        marginRight: spacing.md,
    },
    languageInfo: {
        flex: 1,
    },
    languageName: {
        fontSize: moderateScale(16),
        fontWeight: '600',
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.semiBold,
    },
    nativeName: {
        fontSize: moderateScale(14),
        color: themeColors.text.secondary,
        fontFamily: typography.fontFamily.regular,
    },
    separator: {
        height: 1,
        backgroundColor: themeColors.border.light,
        marginHorizontal: spacing.lg,
    },
});

export default TranslateLanguagePickerModal;
