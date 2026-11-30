import { useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ListScreen from './screens/ListScreen';
import SavedScreen from './screens/SavedScreen';
import DetailScreen from './screens/DetailScreen';
import { Ionicons } from '@expo/vector-icons';
import { UygulamaContext } from './UygulamaContext';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function Sekmeler() {
  const { kayitSayisi } = useContext(UygulamaContext);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let ikon;
          if (route.name === 'Liste') {
            ikon = focused ? 'water' : 'water-outline';
          } else {
            ikon = focused ? 'bookmark' : 'bookmark-outline';
          }
          return <Ionicons name={ikon} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Liste" component={ListScreen} options={{ title: 'Su Pokémonları' }} />
      <Tab.Screen
        name="Kaydedilenler"
        component={SavedScreen}
        // Rozet kayıt sayısını gösterir; kayıt yoksa rozet görünmez
        options={{ tabBarBadge: kayitSayisi > 0 ? kayitSayisi : undefined }}
      />
    </Tab.Navigator>
  );
}
export default function App() {
  const [kayitSayisi, setKayitSayisi] = useState(0);

  // Uygulama açılınca kayıt sayısı AsyncStorage'dan okunur
  useEffect(() => {
    AsyncStorage.getItem('kaydedilenler').then((deger) => {
      setKayitSayisi(deger ? JSON.parse(deger).length : 0);
    });
  }, []);

  return (
    <UygulamaContext.Provider value={{ kayitSayisi, setKayitSayisi }}>
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Ana" component={Sekmeler} options={{ headerShown: false }} />
        <Stack.Screen
          name="Detay"
          component={DetailScreen}
          options={({ route }) => ({ title: route.params.pokemon.name })}
        />
      </Stack.Navigator>
    </NavigationContainer>
    </UygulamaContext.Provider>
  );
}