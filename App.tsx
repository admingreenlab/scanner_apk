// App.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import HomeScreen from './pages/HomeScreen';
import ScannerScreen from './pages/ScannerScreen';
import StoneDetailScreen from './pages/StoneDetailScreen';

export type RootStackParamList = {
  Home: undefined;
  Scanner: undefined;
  StoneDetail: { stoneData: any };
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{ headerShown: false }}
      >
        {/* 1. Home — landing page */}
        <Stack.Screen name="Home" component={HomeScreen} />

        {/* 2. Scanner — QR scan */}
        <Stack.Screen
          name="Scanner"
          component={ScannerScreen}
          options={{
            presentation: 'card',
            gestureEnabled: true,
          }}
        />

        {/* 3. StoneDetail — result after scan */}
        <Stack.Screen
          name="StoneDetail"
          component={StoneDetailScreen}
          options={{
            presentation: 'modal',
            gestureEnabled: true,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}