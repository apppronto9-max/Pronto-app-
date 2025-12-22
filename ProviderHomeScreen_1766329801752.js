import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import * as Location from 'expo-location';
import { colors } from '../theme/colors';
import { Button, Input, Card } from '../components';
import { providers } from '../services/api';

const CATEGORIES = [
  { label: 'Selecione a categoria', value: '' },
  { label: 'Obra / Reforma', value: 'Obra/Reforma' },
  { label: 'Faxina', value: 'Faxina' },
  { label: 'Elétrica', value: 'Elétrica' },
  { label: 'Hidráulica', value: 'Hidráulica' },
  { label: 'Pintura', value: 'Pintura' },
  { label: 'Outros', value: 'Outros' },
];

export const ProviderHomeScreen = () => {
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [profileStatus, setProfileStatus] = useState('Incompleto');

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
        setPriceRange(data.price_range || '');
        setBio(data.bio || '');
        
        const isComplete = data.category && data.city && data.neighborhood;
        setProfileStatus(isComplete ? 'Pronto para receber pedidos' : 'Incompleto');
      }
    } catch (error) {
      console.log('No profile yet');
    }
  };

  const requestLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão negada', 'Precisamos da localização para sua área de atendimento.');
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setLocation({
        lat: loc.coords.latitude,
        lng: loc.coords.longitude,
      });

      Alert.alert('Sucesso', 'Localização capturada!');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível obter sua localização.');
    }
  };

  const saveProfile = async () => {
    if (!category || !city) {
      Alert.alert('Erro', 'Preencha categoria e cidade.');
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
        latitude: location?.lat || null,
        longitude: location?.lng || null,
      });
      Alert.alert('Sucesso', 'Perfil salvo com sucesso!');
      loadProfile();
    } catch (error) {
      Alert.alert('Erro', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Meu perfil de prestador</Text>
        <View style={[
          styles.badge,
          profileStatus === 'Incompleto' ? styles.badgeWarning : styles.badgeSuccess
        ]}>
          <Text style={[
            styles.badgeText,
            profileStatus === 'Incompleto' ? styles.badgeTextWarning : styles.badgeTextSuccess
          ]}>
            {profileStatus}
          </Text>
        </View>
      </View>

      <Card title="1. Seus serviços">
        <Text style={styles.label}>O que você faz?</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
          {CATEGORIES.slice(1).map((cat) => (
            <View
              key={cat.value}
              style={[styles.chip, category === cat.value && styles.chipActive]}
              onTouchEnd={() => setCategory(cat.value)}
            >
              <Text style={[styles.chipText, category === cat.value && styles.chipTextActive]}>
                {cat.label}
              </Text>
            </View>
          ))}
        </ScrollView>

        <Input
          label="Descrição do seu trabalho"
          value={bio}
          onChangeText={setBio}
          placeholder="Ex: Faço reformas completas, alvenaria, pisos e acabamentos."
          multiline
          numberOfLines={3}
        />

        <Input
          label="Faixa de preço"
          value={priceRange}
          onChangeText={setPriceRange}
          placeholder="Ex: Diária, por hora ou sob orçamento"
        />
      </Card>

      <Card title="2. Onde você atende">
        <Input
          label="Cidade"
          value={city}
          onChangeText={setCity}
          placeholder="Ex: Santa Maria"
        />

        <Button
          title="Usar localização atual como base"
          variant="secondary"
          onPress={requestLocation}
          style={{ marginBottom: 16 }}
        />

        <Input
          label="Bairros principais"
          value={neighborhood}
          onChangeText={setNeighborhood}
          placeholder="Ex: Centro, Camobi..."
        />

        <Button
          title="Salvar cadastro"
          onPress={saveProfile}
          loading={loading}
        />

        <Text style={styles.hint}>
          Você pode alterar seu cadastro a qualquer momento.
        </Text>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    flexWrap: 'wrap',
    gap: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    flex: 1,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  badgeWarning: {
    backgroundColor: colors.warningBg,
    borderColor: colors.warning,
  },
  badgeSuccess: {
    backgroundColor: colors.successBg,
    borderColor: colors.success,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  badgeTextWarning: {
    color: colors.warning,
  },
  badgeTextSuccess: {
    color: colors.success,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 12,
  },
  chips: {
    marginBottom: 16,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.backgroundLight,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.text,
    fontSize: 13,
  },
  chipTextActive: {
    color: colors.white,
    fontWeight: '600',
  },
  hint: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 12,
    textAlign: 'center',
  },
});
