import type { CodegenTypes, HostComponent, ViewProps } from 'react-native';
import { codegenNativeComponent } from 'react-native';

export interface NativeProps extends ViewProps {
  active: boolean;
  earliestExpiry: CodegenTypes.Double;
}

export default codegenNativeComponent<NativeProps>(
  'UnifToastOverlay'
) as HostComponent<NativeProps>;
