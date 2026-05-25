# AI Assistant App - Home Screen

A highly responsive React Native home screen with reusable components designed for both iOS and Android platforms.

## 📁 Project Structure

```
src/
├── components/
│   ├── common/           # Reusable common components
│   │   ├── Avatar.tsx
│   │   ├── Button.tsx
│   │   └── SectionHeader.tsx
│   ├── home/             # Home screen specific components
│   │   ├── Header.tsx
│   │   ├── SearchBar.tsx
│   │   ├── FeatureCard.tsx
│   │   ├── HistoryCard.tsx
│   │   └── SuggestionCard.tsx
│   └── index.ts          # Component exports
├── screens/
│   ├── HomeScreen.tsx    # Main home screen
│   └── index.ts
├── theme/                # Design system
│   ├── colors.ts         # Color palette
│   ├── typography.ts     # Font styles
│   ├── spacing.ts        # Spacing & border radius
│   └── index.ts
└── utils/
    └── responsive.ts     # Responsive scaling utilities
```

## 🎨 Design System

### Responsive Utilities

The app uses advanced responsive utilities that scale based on device size:

- **`scale(size)`**: Scales based on screen width
- **`verticalScale(size)`**: Scales based on screen height
- **`moderateScale(size, factor)`**: Moderately scales with custom factor
- **`normalizeFont(size)`**: Normalizes font sizes for different screen densities
- **`isTablet()`**: Checks if device is a tablet
- **`isSmallDevice()`**: Checks if device is a small phone
- **`getResponsiveValue(small, medium, large)`**: Returns appropriate value based on device size

### Theme

#### Colors
- Primary, secondary, and neutral color palettes
- Text colors (primary, secondary, tertiary, inverse)
- Background colors
- Feature-specific colors
- Status colors (success, warning, error, info)
- Shadow colors

#### Typography
- Responsive font sizes (xs to 5xl)
- Font weights (regular, medium, semiBold, bold)
- Line heights (tight, normal, relaxed)
- Letter spacing
- Platform-specific font families

#### Spacing & Border Radius
- Consistent spacing scale (xs to 5xl)
- Border radius scale (none to full)
- All values are responsive using `moderateScale()`

## 🧩 Reusable Components

### Common Components

#### Avatar
```tsx
<Avatar 
  source={require('./avatar.png')} 
  size={50} 
/>
```

#### Button
```tsx
<Button
  title="Click Me"
  onPress={() => {}}
  variant="primary" // primary | secondary | outline | ghost
  size="medium"     // small | medium | large
  fullWidth
/>
```

#### SectionHeader
```tsx
<SectionHeader title="Section Title" />
```

### Home Screen Components

#### Header
```tsx
<Header
  userName="Alex"
  userAvatar={require('./avatar.png')}
  onAvatarPress={() => {}}
  onSettingsPress={() => {}}
/>
```

#### SearchBar
```tsx
<SearchBar
  placeholder="Search..."
  onVoicePress={() => {}}
  onCameraPress={() => {}}
/>
```

#### FeatureCard
```tsx
<FeatureCard
  icon="🍴"
  title="Cooking Help"
  description="Recipes & tips"
  iconColor="#3B82F6"
  onPress={() => {}}
/>
```

#### HistoryCard
```tsx
<HistoryCard
  title="Email to my manager"
  timestamp="Yesterday"
  gradient={['#1E3A8A', '#3B82F6', '#93C5FD']}
  onPress={() => {}}
/>
```

#### SuggestionCard
```tsx
<SuggestionCard
  icon="🎂"
  title="Plan a surprise birthday party"
  onPress={() => {}}
/>
```

## 📱 Responsive Features

### Device Support
- ✅ Small phones (< 375px width)
- ✅ Medium phones (375px - 768px width)
- ✅ Large phones (> 375px width)
- ✅ Tablets (≥ 768px width)

### Responsive Behaviors
1. **Font Sizes**: Automatically scale based on screen size and density
2. **Component Sizes**: All components use responsive scaling
3. **Grid Layouts**: Feature cards adapt to screen width
4. **Spacing**: Consistent responsive spacing throughout
5. **Touch Targets**: Properly sized for both phones and tablets

### Platform Optimizations
- **iOS**: System fonts, rounded pixel ratios
- **Android**: Roboto fonts, adjusted font scaling

## 🚀 Usage

### Running the App

```bash
# Install dependencies
yarn install

# iOS
yarn ios

# Android
yarn android
```

### Adding New Features

1. **Create a new component** in appropriate folder:
   ```tsx
   // src/components/common/MyComponent.tsx
   import { colors, typography, spacing } from '../../theme';
   import { moderateScale } from '../../utils/responsive';
   ```

2. **Use theme values** for consistency:
   ```tsx
   const styles = StyleSheet.create({
     container: {
       padding: spacing.lg,
       backgroundColor: colors.background.primary,
       borderRadius: borderRadius.xl,
     },
     text: {
       fontSize: typography.fontSize.base,
       color: colors.text.primary,
     },
   });
   ```

3. **Export from index.ts** for easy imports:
   ```tsx
   export { default as MyComponent } from './common/MyComponent';
   ```

## 🎯 Best Practices

### Component Design
- Keep components small and focused
- Use TypeScript interfaces for props
- Make components reusable
- Follow responsive design principles

### Styling
- Always use theme values (colors, typography, spacing)
- Use responsive utilities for sizing
- Test on multiple device sizes
- Consider both iOS and Android

### Performance
- Use `React.memo()` for expensive components
- Optimize FlatList/ScrollView rendering
- Avoid inline styles when possible
- Use proper image optimization

## 📐 Font Size Reference

| Size | Value (Base 375px) | Usage |
|------|-------------------|-------|
| xs   | 10px | Small labels |
| sm   | 12px | Secondary text |
| base | 14px | Body text |
| md   | 16px | Default text |
| lg   | 18px | Subheadings |
| xl   | 20px | Headings |
| 2xl  | 24px | Large headings |
| 3xl  | 28px | Display text |
| 4xl  | 32px | Hero text |
| 5xl  | 36px | Extra large |

## 🎨 Color Palette

### Primary Colors
- Primary: `#1E40AF`
- Primary Light: `#3B82F6`
- Primary Dark: `#1E3A8A`

### Gray Scale
- 50: `#F9FAFB`
- 100: `#F3F4F6`
- 200: `#E5E7EB`
- 300: `#D1D5DB`
- 400: `#9CA3AF`
- 500: `#6B7280`
- 600: `#4B5563`
- 700: `#374151`
- 800: `#1F2937`
- 900: `#111827`

## 📝 Notes

- All components are fully typed with TypeScript
- Components handle both light and dark mode (can be extended)
- Accessibility features can be added (voice over, screen readers)
- Animations can be added using React Native Reanimated
- State management (Redux/Context) can be integrated as needed

## 🔧 Customization

To customize the theme:

1. Edit `src/theme/colors.ts` for color changes
2. Edit `src/theme/typography.ts` for font changes
3. Edit `src/theme/spacing.ts` for spacing changes
4. Update `src/utils/responsive.ts` to adjust scaling behavior

## 📄 License

This project structure is designed for the AI Assistant App.
