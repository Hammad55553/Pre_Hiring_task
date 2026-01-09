import { TextStyle } from 'react-native';
import { colors, spacing } from './colors';

/* -------------------------------------------------------------------------- */
/*                                    Theme                                   */
/* -------------------------------------------------------------------------- */
export const theme = {
    colors,
    spacing,
    textVariants: {
        header: {
            fontSize: 24,
            fontWeight: 'bold' as TextStyle['fontWeight'],
            color: colors.text,
        },
        body: {
            fontSize: 16,
            color: colors.text,
        },
        caption: {
            fontSize: 12,
            color: colors.textSecondary,
        },
    },
};
