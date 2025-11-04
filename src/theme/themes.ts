export const lightTheme = {
  colors: {
    primary: '#3A7CFD', // Purple-blue accent for checkboxes and active filters
    primaryDark: '#3A7CFD',
    background: '#FAFAFA', // Light background
    surface: '#FAFAFA',
    text: '#484B6A', // Dark gray text for active todos
    textSecondary: '#9495A5', // Light gray for completed/inactive
    border: '#E3E4F1', // Light gray borders
    borderLight: '#E3E4F1',
    error: '#DC3545',
    success: '#28A745',
    warning: '#FFC107',
    shadow: 'rgba(0, 0, 0, 0.1)',
    cardBackground: '#FFFFFF', // White cards
    inputBackground: '#FFFFFF', // White input
    placeholder: '#9495A5', // Light gray placeholder
    checkbox: '#E3E4F1', // Light gray checkbox border
    checkboxChecked: '#3A7CFD', // Purple-blue checked checkbox
    delete: '#9495A5', // Light gray delete icon
    completedText: '#9495A5', // Light gray completed text
    filterActive: '#3A7CFD', // Purple-blue for active filter
    filterInactive: '#9495A5', // Light gray for inactive filters
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  typography: {
    fontSize: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
      xl: 20,
      xxl: 24,
      xxxl: 32,
    },
    fontWeight: {
      regular: '400' as const,
      medium: '500' as const,
      semiBold: '600' as const,
      bold: '700' as const,
    },
  },
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 8,
    },
  },
};

export const darkTheme = {
  colors: {
    primary: '#3A7CFD', // Purple-blue accent for checkboxes and active filters
    primaryDark: '#3A7CFD',
    background: '#171823', // Dark background
    surface: '#171823',
    text: '#C8CBE7', // Light gray text for active todos
    textSecondary: '#777A92', // Gray for completed/inactive
    border: '#393A4B', // Dark gray borders
    borderLight: '#393A4B',
    error: '#FF453A',
    success: '#32D74B',
    warning: '#FFD60A',
    shadow: 'rgba(0, 0, 0, 0.5)',
    cardBackground: '#25273C', // Dark gray cards
    inputBackground: '#25273C', // Dark gray input
    placeholder: '#777A92', // Gray placeholder
    checkbox: '#393A4B', // Dark gray checkbox border
    checkboxChecked: '#3A7CFD', // Purple-blue checked checkbox
    delete: '#777A92', // Gray delete icon
    completedText: '#777A92', // Gray completed text
    filterActive: '#3A7CFD', // Light blue background for active filter (dark mode)
    filterInactive: '#777A92', // Gray for inactive filters
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  typography: {
    fontSize: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
      xl: 20,
      xxl: 24,
      xxxl: 32,
    },
    fontWeight: {
      regular: '400' as const,
      medium: '500' as const,
      semiBold: '600' as const,
      bold: '700' as const,
    },
  },
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.3,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.4,
      shadowRadius: 4,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.5,
      shadowRadius: 8,
      elevation: 8,
    },
  },
};

export type Theme = typeof lightTheme;

