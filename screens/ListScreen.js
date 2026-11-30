import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '@react-navigation/native';

const API_URL = 'https://pokeapi.co/api/v2/type/water';
const SAYFA_BOYUTU = 10;

export default function ListScreen({ navigation }) {
  const { colors } = useTheme(); // aktif temanın (açık/karanlık) renkleri
  const [pokemonlar, setPokemonlar] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState(null);
  const [arama, setArama] = useState('');
  const [gosterilenSayi, setGosterilenSayi] = useState(SAYFA_BOYUTU);
  const [artan, setArtan] = useState(true);
  const [yenileniyor, setYenileniyor] = useState(false);
  const [sonAramalar, setSonAramalar] = useState([]);

  // Veriyi çeken fonksiyon; ilk açılışta ve "Tekrar dene" düğmesinde çağrılır
  function veriyiCek() {
    setHata(null);
    return fetch(API_URL)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Sunucu hatası');
        }
        return response.json();
      })
      .then((data) => {
        const liste = data.pokemon.map((item) => item.pokemon);
        setPokemonlar(liste);
      })
      .catch(() => setHata('Bağlantı yok. Veri alınamadı.'));
  }

  function tekrarDene() {
    setYukleniyor(true);
    veriyiCek().finally(() => setYukleniyor(false));
  }

  // Liste aşağı çekilince veri yeniden çekilir; bu sırada FlatList'in göstergesi döner
  function yenile() {
    setYenileniyor(true);
    veriyiCek().finally(() => setYenileniyor(false));
  }

  useEffect(() => {
    tekrarDene();
  }, []);

  const filtrelenmis = pokemonlar.filter((p) =>
    p.name.toLowerCase().includes(arama.trim().toLowerCase())
  );
  // sort() diziyi yerinde değiştirir; kopyası sıralanır ki asıl veri bozulmasın
  const sirali = [...filtrelenmis].sort((a, b) =>
    artan ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
  );
  const gorunen = sirali.slice(0, gosterilenSayi);
  const dahaVar = gosterilenSayi < filtrelenmis.length;

  function aramaDegisti(metin) {
    setArama(metin);
    setGosterilenSayi(SAYFA_BOYUTU);
  }

  // Klavyede "ara/enter" basılınca arama son aramalara eklenir (en yeni başta, en fazla 5)
  function aramayiKaydet() {
    const metin = arama.trim();
    if (!metin) return;
    const yeni = [metin, ...sonAramalar.filter((a) => a !== metin)].slice(0, 5);
    setSonAramalar(yeni);
  }

  if (yukleniyor) {
    return (
      <View style={styles.merkez}>
        <ActivityIndicator size="large" />
        <Text style={styles.sayac}>Yükleniyor…</Text>
      </View>
    );
  }

  if (hata) {
    return (
      <View style={styles.merkez}>
        <Text style={{ color: colors.text }}>{hata}</Text>
        <Pressable style={styles.dahaButon} onPress={tekrarDene}>
          <Text style={styles.dahaYazi}>Tekrar dene</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.kapsayici}>
      <TextInput
        style={[styles.arama, { color: colors.text, borderColor: colors.border }]}
        placeholder="Pokémon ara..."
        placeholderTextColor="#888"
        value={arama}
        onChangeText={aramaDegisti}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        onSubmitEditing={aramayiKaydet}
      />
      {sonAramalar.length > 0 && (
        <View style={styles.cipSatiri}>
          {sonAramalar.map((a) => (
            <Pressable key={a} style={styles.cip} onPress={() => aramaDegisti(a)}>
              <Text>{a}</Text>
            </Pressable>
          ))}
        </View>
      )}
      <Pressable style={styles.siralaButon} onPress={() => setArtan(!artan)}>
        <Text style={styles.dahaYazi}>{artan ? 'Sıra: A→Z' : 'Sıra: Z→A'}</Text>
      </Pressable>
      {/* Sonuç yoksa "Sonuç bulunamadı" yazısını FlatList'in ListEmptyComponent'i gösterir */}
      <Text style={styles.sayac}>{filtrelenmis.length} kayıt</Text>
      <FlatList
        data={gorunen}
        keyExtractor={(item) => item.name}
        refreshing={yenileniyor}
        onRefresh={yenile}
        renderItem={({ item }) => (
          <Pressable
            style={[styles.satir, { borderBottomColor: colors.border }]}
            onPress={() => navigation.navigate('Detay', { pokemon: item })}
          >
            <Text style={[styles.isim, { color: colors.text }]}>{item.name}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.bos}>Sonuç bulunamadı.</Text>}
        ListFooterComponent={
          dahaVar ? (
            <Pressable
              style={styles.dahaButon}
              onPress={() => setGosterilenSayi(gosterilenSayi + SAYFA_BOYUTU)}
            >
              <Text style={styles.dahaYazi}>
                Daha fazla ({gorunen.length} / {filtrelenmis.length})
              </Text>
            </Pressable>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  kapsayici: {
    flex: 1,
  },
  merkez: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arama: {
    margin: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    fontSize: 16,
  },
  satir: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  isim: {
    fontSize: 18,
    textTransform: 'capitalize',
  },
  bos: {
    textAlign: 'center',
    marginTop: 24,
    color: '#888',
  },
  siralaButon: {
    marginHorizontal: 12,
    marginBottom: 8,
    padding: 10,
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    alignItems: 'center',
  },
  cipSatiri: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginHorizontal: 12,
    marginBottom: 8,
  },
  cip: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: '#dbeafe',
  },
  sayac: {
    marginHorizontal: 12,
    marginBottom: 4,
    color: '#666',
  },
  dahaButon: {
    margin: 16,
    padding: 12,
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    alignItems: 'center',
  },
  dahaYazi: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});