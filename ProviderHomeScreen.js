import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { Button, Input } from '../components';
import { providers } from '../services/api';

const CATEGORIES = [
  { name: 'Obra/Reforma', emoji: 'C' },
  { name: 'Faxina', emoji: 'F' },
  { name: 'Eletrica', emoji: 'E' },
  { name: 'Hidraulica', emoji: 'H' },
  { name: 'Pintura', emoji: 'P' },
  { name: 'Outros', emoji: '+' },
];

export const ProviderHomeScreen = () => {
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await providers.getProfile();
      if (data) {
        setCategory(data.category || '');
        setCity(data.city || '');
        setNeighborhood(data.neighborhood || '');
        setPriceRange(data.priceRange || data.price_range || '');
        setBio(data.bio || '');
        setHasProfile(!!data.category && !!data.city);
      }
    } catch (error) {
      console.log('No profile yet');
    }
  };

  const saveProfile = async () => {
    if (!category || !city) {
      Alert.alert('Erro', 'Selecione categoria e informe cidade.');
      return;
    }

    setLoading(true);
    try {
      await providers.saveProfile({
        category,
        city,
        neighborhood,
        price_range: priceRange,
        bio,
      });
      setHasProfile(true);
      Alert.alert('Perfil salvo!', 'Agora voce pode receber pedidos.');
    } catch (error) {
      Alert.alert('Erro', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require('../../assets/logo.png')}
          style={styles.headerLogo}
          resizeMode="contain"
        />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.statusBadge}>
          <Text style={[styles.statusIcon, { color: hasProfile ? colors.success : colors.warning }]}>
            {hasProfile ? 'V' : '!'}
          </Text>
          <Text style={[styles.statusText, { color: hasProfile ? colors.success : colors.warning }]}>
            {hasProfile ? 'Pronto para receber pedidos' : 'Complete seu perfil'}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Qual servico voce oferece?</Text>
        <View style={styles.categoryGrid}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.name}
              style={[styles.categoryChip, category === cat.name && styles.categoryChipActive]}
              onPress={() => setCategory(cat.name)}
            >
              <Text style={[styles.categoryEmoji, category === cat.name && styles.categoryEmojiActive]}>
                {cat.emoji}
              </Text>
              <Text style={[styles.categoryChipText, category === cat.name && styles.categoryChipTextActive]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Onde voce atende?</Text>
        <Input
          label="Cidade"
          value={city}
          onChangeText={setCity}
          placeholder="Ex: Santa Maria"
        />
        <Input
          label="Bairros (opcional)"
          value={neighborhood}
          onChangeText={setNeighborhood}
          placeholder="Ex: Centro, Camobi"
        />

        <Text style={styles.sectionTitle}>Informacoes adicionais</Text>
        <Input
          label="Sobre voce"
          value={bio}
          onChangeText={setBio}
          placeholder="Descreva seus servicos e experiencia"
          multiline
          numberOfLines={3}
        />
        <Input
          label="Preco"
          value={priceRange}
          onChangeText={setPriceRange}
          placeholder="Ex: R$ 100 a diaria"
        />

        <Button
          title="Salvar perfil"
          onPress={saveProfile}
          loading={loading}
          size="large"
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  headerLogo: {
    width: 40,
    height: 40,
  },
  content: {
    padding: 20,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 24,
    gap: 8,
  },
  statusIcon: {
    fontSize: 18,
    fontWeight: '700',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 16,
    marginTop: 8,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    gap: 6,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryEmoji: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  categoryEmojiActive: {
    color: colors.background,
  },
  categoryChipText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '500',
  },
  categoryChipTextActive: {
    color: colors.background,
    fontWeight: '600',
  },
});
