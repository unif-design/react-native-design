import { StyleSheet } from 'react-native';
import { tracking, fixed, fw, r, space, type as t } from '../../../theme';
import type { ColorTokens } from '../../../theme';

export const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    bar: {
      height: fixed.navbarH,
      paddingHorizontal: space[5],
      backgroundColor: 'transparent',
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: c.outline,
      flexDirection: 'row',
      alignItems: 'center',
    },
    barBrand: {
      backgroundColor: c.primary,
      borderBottomWidth: 0,
    },
    barTransparent: {
      backgroundColor: 'transparent',
      borderBottomWidth: 0,
    },
    side: {
      minWidth: fixed.hitTarget,
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[3],
    },
    sideContent: {
      flexDirection: 'row',
      alignItems: 'center',
      flexShrink: 0,
      gap: space[3],
    },
    sideRight: {
      justifyContent: 'flex-end',
    },
    center: {
      flex: 1,
      minWidth: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      maxWidth: '100%',
      fontSize: t.h2,
      fontWeight: fw.semi,
      letterSpacing: tracking.compact,
    },
    subtitle: {
      maxWidth: '100%',
      fontSize: t.micro,
      marginTop: r(2),
    },
  });
