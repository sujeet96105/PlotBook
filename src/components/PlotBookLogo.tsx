import React from 'react';
import {View} from 'react-native';
import Svg, {Path, Rect, G} from 'react-native-svg';
import {Colors} from '../theme';

interface PlotBookLogoProps {
  size?: number;
  color?: string;
  showBackground?: boolean;
}

const PlotBookLogo: React.FC<PlotBookLogoProps> = ({
  size = 40,
  color = Colors.primary,
  showBackground = true,
}) => {
  return (
    <View
      style={
        showBackground
          ? {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: color,
              alignItems: 'center',
              justifyContent: 'center',
            }
          : {width: size, height: size, alignItems: 'center', justifyContent: 'center'}
      }>
      <Svg
        width={size * 0.6}
        height={size * 0.6}
        viewBox="0 0 24 24"
        fill="none">
        {/* House roof */}
        <Path
          d="M12 2L2 10H5V20H19V10H22L12 2Z"
          fill={showBackground ? Colors.white : color}
          stroke={showBackground ? Colors.white : color}
          strokeWidth={0.5}
        />
        {/* Grid lines inside house */}
        <G opacity={0.6}>
          <Rect
            x={8}
            y={11}
            width={3.5}
            height={3.5}
            fill={showBackground ? color : Colors.white}
            rx={0.5}
          />
          <Rect
            x={12.5}
            y={11}
            width={3.5}
            height={3.5}
            fill={showBackground ? color : Colors.white}
            rx={0.5}
          />
          <Rect
            x={8}
            y={15.5}
            width={3.5}
            height={3.5}
            fill={showBackground ? color : Colors.white}
            rx={0.5}
          />
          <Rect
            x={12.5}
            y={15.5}
            width={3.5}
            height={3.5}
            fill={showBackground ? color : Colors.white}
            rx={0.5}
          />
        </G>
      </Svg>
    </View>
  );
};

export default PlotBookLogo;
