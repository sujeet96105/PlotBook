import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import ColonyDetailScreen from '../screens/ColonyDetailScreen';
import PlotDetailScreen from '../screens/PlotDetailScreen';
import RegistryProgressScreen from '../screens/RegistryProgressScreen';
import AddColonyScreen from '../screens/AddColonyScreen';
import PartnerManagementScreen from '../screens/PartnerManagementScreen';
import BuyerListScreen from '../screens/BuyerListScreen';
import DebugDatabaseScreen from '../screens/DebugDatabaseScreen';

type HomeStackParamList = {
  Home: undefined;
  ColonyDetail: { colonyId: string };
  PlotDetail: { plotId: string; colonyId: string };
  RegistryProgress: { plotId: string; colonyId: string };
  AddColony: undefined;
  PartnerManagement: { colonyId: string };
  BuyerList: undefined;
  DebugDatabase: undefined;
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

const HomeStack: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home">
        {({ navigation }) => (
          <HomeScreen
            onColonyPress={(colonyId) => navigation.navigate('ColonyDetail', { colonyId })}
            onAddColony={() => navigation.navigate('AddColony')}
            onDebugPress={() => navigation.navigate('DebugDatabase')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="ColonyDetail">
        {({ navigation, route }) => (
          <ColonyDetailScreen
            colonyId={route.params.colonyId}
            onBack={() => navigation.goBack()}
            onPlotPress={(plotId) => navigation.navigate('PlotDetail', { plotId, colonyId: route.params.colonyId })}
            onPartnerManagement={() => navigation.navigate('PartnerManagement', { colonyId: route.params.colonyId })}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="PlotDetail">
        {({ navigation, route }) => (
          <PlotDetailScreen
            plotId={route.params.plotId}
            colonyId={route.params.colonyId}
            onBack={() => navigation.goBack()}
            onRegistryPress={() => navigation.navigate('RegistryProgress', { plotId: route.params.plotId, colonyId: route.params.colonyId })}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="RegistryProgress">
        {({ navigation, route }) => (
          <RegistryProgressScreen
            plotId={route.params.plotId}
            colonyId={route.params.colonyId}
            onBack={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="AddColony">
        {({ navigation }) => (
          <AddColonyScreen
            onBack={() => navigation.goBack()}
            onSave={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="PartnerManagement">
        {({ navigation, route }) => (
          <PartnerManagementScreen
            colonyId={route.params.colonyId}
            onBack={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="BuyerList">
        {({ navigation: _navigation }) => (
          <BuyerListScreen />
        )}
      </Stack.Screen>
      <Stack.Screen name="DebugDatabase">
        {({ navigation }) => (
          <DebugDatabaseScreen onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};

export default HomeStack;
