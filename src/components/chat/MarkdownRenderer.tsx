import React from 'react';
import { StyleSheet } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { typography, spacing } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface MarkdownRendererProps {
  content: string;
  isUser?: boolean;
  textColor?: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, isUser = false, textColor }) => {
  const { colors: themeColors } = useTheme();

  const markdownStyles = StyleSheet.create({
    body: {
      color: textColor || (isUser ? themeColors.text.inverse : themeColors.text.primary),
      fontSize: typography.fontSize.base,
      fontFamily: typography.fontFamily.regular,
      lineHeight: typography.fontSize.base * 1.5,
    },
    heading1: {
      color: textColor || (isUser ? themeColors.text.inverse : themeColors.text.primary),
      fontSize: typography.fontSize['2xl'],
      fontWeight: typography.fontWeight.bold as any,
      fontFamily: typography.fontFamily.bold,
      marginTop: spacing.md,
      marginBottom: spacing.sm,
      lineHeight: typography.fontSize['2xl'] * 1.3,
    },
    heading2: {
      color: textColor || (isUser ? themeColors.text.inverse : themeColors.text.primary),
      fontSize: typography.fontSize.xl,
      fontWeight: typography.fontWeight.semiBold as any,
      fontFamily: typography.fontFamily.semiBold,
      marginTop: spacing.md,
      marginBottom: spacing.xs,
      lineHeight: typography.fontSize.xl * 1.3,
    },
    heading3: {
      color: textColor || (isUser ? themeColors.text.inverse : themeColors.text.primary),
      fontSize: typography.fontSize.lg,
      fontWeight: typography.fontWeight.semiBold as any,
      fontFamily: typography.fontFamily.semiBold,
      marginTop: spacing.sm,
      marginBottom: spacing.xs,
      lineHeight: typography.fontSize.lg * 1.3,
    },
    heading4: {
      color: textColor || (isUser ? themeColors.text.inverse : themeColors.text.primary),
      fontSize: typography.fontSize.base,
      fontWeight: typography.fontWeight.semiBold as any,
      fontFamily: typography.fontFamily.semiBold,
      marginTop: spacing.sm,
      marginBottom: spacing.xs,
    },
    paragraph: {
      color: textColor || (isUser ? themeColors.text.inverse : themeColors.text.primary),
      fontSize: typography.fontSize.base,
      fontFamily: typography.fontFamily.regular,
      marginTop: spacing.xs,
      marginBottom: spacing.xs,
      lineHeight: typography.fontSize.base * 1.6,
    },
    strong: {
      fontWeight: typography.fontWeight.bold as any,
      fontFamily: typography.fontFamily.bold,
      color: textColor || (isUser ? themeColors.text.inverse : themeColors.text.primary),
    },
    em: {
      fontStyle: 'italic',
      fontFamily: typography.fontFamily.regular,
      color: textColor || (isUser ? themeColors.text.inverse : themeColors.text.secondary),
    },
    bullet_list: {
      marginTop: spacing.xs,
      marginBottom: spacing.xs,
    },
    ordered_list: {
      marginTop: spacing.xs,
      marginBottom: spacing.xs,
    },
    list_item: {
      flexDirection: 'row',
      marginBottom: spacing.xs,
      paddingLeft: spacing.xs,
    },
    bullet_list_icon: {
      color: isUser ? themeColors.text.inverse : themeColors.primary,
      fontSize: typography.fontSize.base,
      marginRight: spacing.xs,
      marginTop: moderateScale(2),
    },
    ordered_list_icon: {
      color: isUser ? themeColors.text.inverse : themeColors.primary,
      fontSize: typography.fontSize.base,
      fontWeight: typography.fontWeight.semiBold as any,
      fontFamily: typography.fontFamily.semiBold,
      marginRight: spacing.xs,
    },
    blockquote: {
      backgroundColor: isUser
        ? 'rgba(255, 255, 255, 0.1)'
        : themeColors.background.secondary,
      borderLeftWidth: moderateScale(4),
      borderLeftColor: isUser ? themeColors.text.inverse : themeColors.primary,
      paddingLeft: spacing.md,
      paddingRight: spacing.md,
      paddingTop: spacing.sm,
      paddingBottom: spacing.sm,
      marginTop: spacing.sm,
      marginBottom: spacing.sm,
      borderRadius: moderateScale(4),
    },
    code_inline: {
      backgroundColor: isUser
        ? 'rgba(255, 255, 255, 0.15)'
        : themeColors.background.tertiary,
      color: isUser ? themeColors.text.inverse : themeColors.primary,
      fontFamily: 'Courier',
      fontSize: typography.fontSize.sm,
      paddingHorizontal: spacing.xs,
      paddingVertical: moderateScale(2),
      borderRadius: moderateScale(4),
    },
    code_block: {
      backgroundColor: isUser
        ? 'rgba(255, 255, 255, 0.1)'
        : themeColors.background.tertiary,
      color: isUser ? themeColors.text.inverse : themeColors.text.primary,
      fontFamily: 'Courier',
      fontSize: typography.fontSize.sm,
      padding: spacing.md,
      borderRadius: moderateScale(8),
      marginTop: spacing.sm,
      marginBottom: spacing.sm,
    },
    fence: {
      backgroundColor: isUser
        ? 'rgba(255, 255, 255, 0.1)'
        : themeColors.background.tertiary,
      color: isUser ? themeColors.text.inverse : themeColors.text.primary,
      fontFamily: 'Courier',
      fontSize: typography.fontSize.sm,
      padding: spacing.md,
      borderRadius: moderateScale(8),
      marginTop: spacing.sm,
      marginBottom: spacing.sm,
    },
    hr: {
      backgroundColor: isUser
        ? 'rgba(255, 255, 255, 0.2)'
        : themeColors.border.light,
      height: 1,
      marginTop: spacing.md,
      marginBottom: spacing.md,
    },
    table: {
      borderWidth: 1,
      borderColor: isUser
        ? 'rgba(255, 255, 255, 0.2)'
        : themeColors.border.light,
      borderRadius: moderateScale(8),
      marginTop: spacing.sm,
      marginBottom: spacing.sm,
    },
    thead: {
      backgroundColor: isUser
        ? 'rgba(255, 255, 255, 0.1)'
        : themeColors.background.secondary,
    },
    tbody: {},
    th: {
      padding: spacing.sm,
      fontWeight: typography.fontWeight.semiBold as any,
      fontFamily: typography.fontFamily.semiBold,
      borderBottomWidth: 1,
      borderColor: isUser
        ? 'rgba(255, 255, 255, 0.2)'
        : themeColors.border.light,
    },
    tr: {
      borderBottomWidth: 1,
      borderColor: isUser
        ? 'rgba(255, 255, 255, 0.1)'
        : themeColors.border.light,
    },
    td: {
      padding: spacing.sm,
    },
    link: {
      color: isUser ? themeColors.text.inverse : themeColors.primary,
      textDecorationLine: 'underline',
    },
    text: {
      color: textColor || (isUser ? themeColors.text.inverse : themeColors.text.primary),
    },
  });

  return (
    <Markdown style={markdownStyles}>
      {content}
    </Markdown>
  );
};

export default MarkdownRenderer;
