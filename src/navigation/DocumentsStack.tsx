import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import DocumentVaultScreen from '../screens/DocumentVaultScreen';

const Stack = createNativeStackNavigator();

const DocumentsStack: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="DocumentVault" component={DocumentVaultScreen} />
    </Stack.Navigator>
  );
};

export default DocumentsStack;
