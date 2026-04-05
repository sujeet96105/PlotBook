import React from 'react';
import { View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { Colors, Typography, Shadows, Spacing } from '../theme';
import HomeStack from './HomeStack';
import ColoniesStack from './ColoniesStack';
import DocumentsStack from './DocumentsStack';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

interface TabIconProps {
  focused: boolean;
  icon: 'home' | 'grid' | 'folder' | 'person';
}

const TabIcon: React.FC<TabIconProps> = ({ focused, icon }) => {
  const color = focused ? Colors.primary : Colors.textTertiary;
  const size = 22;

  const icons: Record<string, React.ReactNode> = {
    home: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill={focused ? Colors.primaryFaded : 'none'} />
        <Path d="M9 22V12H15V22" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
    grid: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect x={3} y={3} width={7} height={7} rx={1.5} stroke={color} strokeWidth={1.8} fill={focused ? Colors.primaryFaded : 'none'} />
        <Rect x={14} y={3} width={7} height={7} rx={1.5} stroke={color} strokeWidth={1.8} fill={focused ? Colors.primaryFaded : 'none'} />
        <Rect x={3} y={14} width={7} height={7} rx={1.5} stroke={color} strokeWidth={1.8} fill={focused ? Colors.primaryFaded : 'none'} />
        <Rect x={14} y={14} width={7} height={7} rx={1.5} stroke={color} strokeWidth={1.8} fill={focused ? Colors.primaryFaded : 'none'} />
      </Svg>
    ),
    folder: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M22 19C22 19.5304 21.7893 20.0391 21.4142 20.4142C21.0391 20.7893 20.5304 21 20 21H4C3.46957 21 2.96086 20.7893 2.58579 20.4142C2.21071 20.0391 2 19.5304 2 19V5C2 4.46957 2.21071 3.96086 2.58579 3.58579C2.96086 3.21071 3.46957 3 4 3H9L11 6H20C20.5304 6 21.0391 6.21071 21.4142 6.58579C21.7893 6.96086 22 7.46957 22 8V19Z" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill={focused ? Colors.primaryFaded : 'none'} />
      </Svg>
    ),
    person: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx={12} cy={7} r={4} stroke={color} strokeWidth={1.8} fill={focused ? Colors.primaryFaded : 'none'} />
      </Svg>
    ),
  };

  return <View>{icons[icon]}</View>;
};

interface BottomTabNavigatorProps {
  onLogout: () => void;
}

const BottomTabNavigator: React.FC<BottomTabNavigatorProps> = ({ onLogout }) => {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: [styles.tabBar, {
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom + (insets.bottom > 0 ? 0 : 4)
        }],
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textTertiary,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
      }}>
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="home" />,
        }}
      />
      <Tab.Screen
        name="ColoniesTab"
        component={ColoniesStack}
        options={{
          tabBarLabel: 'Colonies',
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="grid" />,
        }}
      />
      <Tab.Screen
        name="DocumentsTab"
        component={DocumentsStack}
        options={{
          tabBarLabel: 'Documents',
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="folder" />,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="person" />,
        }}>
        {() => <ProfileScreen onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: Spacing.xs,
    ...Shadows.tab,
  },
  tabLabel: {
    ...Typography.tab,
    fontSize: 11,
    marginTop: 2,
  },
  tabItem: {
    paddingVertical: 4,
  },
});

export default BottomTabNavigator;
