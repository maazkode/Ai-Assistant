import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    View,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    TextInputProps,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { removeEmojis } from '../../utils/textUtils';
import { spacing, typography } from '../../theme';
import { moderateScale, scale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface InputBarProps {
    value: string;
    onChangeText: (text: string) => void;
    onSend: () => void;
    placeholder?: string;
    isLoading?: boolean;
    isListening: boolean;
    onVoicePress: () => void;
    maxLength?: number;
    inputRef?: React.RefObject<TextInput | null>;
    disabled?: boolean;
    textInputProps?: Partial<TextInputProps>;
    onFocus?: () => void;
}

const InputBar: React.FC<InputBarProps> = ({
    value,
    onChangeText,
    onSend,
    placeholder = "Type your message...",
    isLoading = false,
    isListening,
    onVoicePress,
    maxLength = 2000,
    inputRef,
    disabled = false,
    textInputProps,
    onFocus,
}) => {
    const { colors: themeColors } = useTheme();
    const styles = createStyles(themeColors);
    const isSendDisabled = !value.trim() || isLoading || disabled;
    const [inputHeight, setInputHeight] = useState<number>(0);
    const prevValueLengthRef = useRef<number>(value.length);
    const lastChangeWasUserInputRef = useRef<boolean>(false);

    const heightBounds = useMemo(() => {
        const min = moderateScale(40);
        const max = moderateScale(120);
        return { min, max };
    }, []);

    useEffect(() => {
        // If value was set programmatically (chips/templates), proactively expand so the
        // text is visible without requiring focus to trigger onContentSizeChange.
        if (!lastChangeWasUserInputRef.current) {
            const newlineCount = (value.match(/\n/g) || []).length;
            // Rough estimate: ~28 chars per line in this UI (chip/template text tends to be short).
            const estimatedLines = Math.max(1, newlineCount + 1, Math.ceil(value.length / 28));
            const estimatedContentHeight = moderateScale(20) * estimatedLines;
            const desired = estimatedContentHeight + spacing.sm * 2; // wrapper vertical padding
            const clamped = Math.max(heightBounds.min, Math.min(heightBounds.max, desired));
            setInputHeight((current) => Math.max(current, clamped));
        }

        // Reset marker after handling.
        lastChangeWasUserInputRef.current = false;
        prevValueLengthRef.current = value.length;
    }, [value, heightBounds.max, heightBounds.min]);

    const handleTextChange = (text: string) => {
        const cleaned = removeEmojis(text);
        lastChangeWasUserInputRef.current = true;
        prevValueLengthRef.current = cleaned.length;
        onChangeText(cleaned);
    };

    return (
        <View style={styles.inputContainer}>
            <View
                style={[
                    styles.inputWrapper,
                    inputHeight > 0 && { height: inputHeight },
                ]}
            >
                <TextInput
                    ref={inputRef}
                    style={[
                        styles.input,
                        inputHeight > 0 && { height: Math.max(0, inputHeight - spacing.sm * 2) },
                    ]}
                    placeholder={placeholder}
                    placeholderTextColor={themeColors.text.tertiary}
                    value={value}
                    onChangeText={handleTextChange}
                    multiline
                    scrollEnabled={inputHeight >= heightBounds.max}
                    maxLength={maxLength}
                    returnKeyType="send"
                    blurOnSubmit={false}
                    onSubmitEditing={onSend}
                    onFocus={onFocus}
                    onContentSizeChange={(e) => {
                        const next = e.nativeEvent.contentSize.height;
                        // Add the wrapper's vertical padding so the input grows visually.
                        const desired = next + spacing.sm * 2;
                        const clamped = Math.max(heightBounds.min, Math.min(heightBounds.max, desired));
                        // Prevent shrinking caused by transient measurements (often on focus)
                        // unless the user actually reduced the text.
                        setInputHeight((current) => {
                            const isShrinking = current > 0 && clamped < current;
                            const didTextShrink = value.length < prevValueLengthRef.current;
                            if (isShrinking && !didTextShrink) return current;
                            return clamped;
                        });
                    }}
                    {...textInputProps}
                />
            </View>

            <TouchableOpacity
                style={[styles.voiceButton, isListening && { backgroundColor: themeColors.warning }]}
                onPress={onVoicePress}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                activeOpacity={0.7}
            >
                <FontAwesome
                    name={isListening ? "stop" : "microphone"}
                    size={scale(22)}
                    color={isListening ? themeColors.white : themeColors.text.secondary}
                />
            </TouchableOpacity>

            <TouchableOpacity
                style={[
                    styles.sendButton,
                    isSendDisabled && styles.sendButtonDisabled,
                ]}
                onPress={onSend}
                disabled={isSendDisabled}
                activeOpacity={0.8}
            >
                {isLoading ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                    <FontAwesome
                        name="arrow-up"
                        size={moderateScale(18)}
                        color="#FFFFFF"
                    />
                )}
            </TouchableOpacity>
        </View>
    );
};

const createStyles = (themeColors: any) => StyleSheet.create({
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        // paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        backgroundColor: themeColors.background.primary,
        borderTopWidth: 1,
        borderTopColor: themeColors.border.light,
        gap: spacing.sm,
        paddingHorizontal: moderateScale(24),
    },
    inputWrapper: {
        flex: 1,
        backgroundColor: themeColors.background.secondary,
        borderRadius: moderateScale(24),
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        minHeight: moderateScale(40),
        maxHeight: moderateScale(120),
    },
    input: {
        // Height is controlled dynamically; avoid flex forcing a fixed layout height.
        fontSize: moderateScale(15),
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.primary,
        paddingTop: 0,
        paddingBottom: 0,
        textAlignVertical: 'top',
    },
    voiceButton: {
        width: moderateScale(40),
        height: moderateScale(40),
        borderRadius: moderateScale(20),
        alignItems: 'center',
        justifyContent: 'center',
    },
    sendButton: {
        width: moderateScale(40),
        height: moderateScale(40),
        borderRadius: moderateScale(20),
        backgroundColor: themeColors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sendButtonDisabled: {
        opacity: 0.5,
    },
});

export default InputBar;
