import { useContext, useEffect, useState } from 'react';
import { Switch } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import ListScreen from './screens/ListScreen';
import SavedScreen from './screens/SavedScreen';
import DetailScreen from './screens/DetailScreen';
import { Ionicons } from '@expo/vector-icons';
import { UygulamaContext } from './UygulamaContext';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function Sekmeler() {
  const { kayitSayisi, karanlik, temaDegistir } = useContext(UygulamaContext);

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
      <Tab.Screen
        name="Liste"
        component={ListScreen}
        options={{
          title: 'Su Pokémonları',
          // Başlıktaki anahtar karanlık / aydınlık tema arasında geçiş yapar
          headerRight: () => (
            <Switch value={karanlik} onValueChange={temaDegistir} style={{ marginRight: 12 }} />
          ),
        }}
      />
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
  const [karanlik, setKaranlik] = useState(false);

  // Uygulama açılınca kayıt sayısı ve kaydedilmiş tema AsyncStorage'dan okunur
  useEffect(() => {
    AsyncStorage.getItem('kaydedilenler').then((deger) => {
      setKayitSayisi(deger ? JSON.parse(deger).length : 0);
    });
    AsyncStorage.getItem('tema').then((deger) => {
      setKaranlik(deger === 'karanlik');
    });
  }, []);

  // Tema değişince seçim saklanır; uygulama bir sonraki açılışta aynı temayla açılır
  function temaDegistir(yeniDeger) {
    setKaranlik(yeniDeger);
    AsyncStorage.setItem('tema', yeniDeger ? 'karanlik' : 'aydinlik');
  }

  return (
    <UygulamaContext.Provider value={{ kayitSayisi, setKayitSayisi, karanlik, temaDegistir }}>
      <NavigationContainer theme={karanlik ? DarkTheme : DefaultTheme}>
        <StatusBar style={karanlik ? 'light' : 'dark'} />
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
