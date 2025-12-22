import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, FlatList, TouchableOpacity, Modal, TextInput } from 'react-native';
import * as Location from 'expo-location';
import { colors } from '../theme/colors';
import { Button, Input, Card, ProviderCard } from '../components';
import { providers, orders } from '../services/api';

const CATEGORIES = [
  'Obra/Reforma',
  'Faxina',
  'Elétrica',
  'Hidráulica',
  'Pintura',
  'Outros',
];

export const ClientHomeScreen = () => {
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [providerList, setProviderList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState(null);
  
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [description, setDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [orderStep, setOrderStep] = useState(1);

  const requestLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão negada', 'Precisamos da localização para encontrar profissionais próximos.');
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

  const searchProviders = async () => {
    if (!category || !city) {
      Alert.alert('Erro', 'Informe categoria e cidade');
      return;
    }

    setLoading(true);
    try {
      const data = await providers.search(category, city);
      setProviderList(data);
      if (data.length === 0) {
        Alert.alert('Aviso', 'Nenhum profissional encontrado nessa região.');
      }
    } catch (error) {
      Alert.alert('Erro', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestService = (provider) => {
    setSelectedProvider(provider);
    setDescription('');
    setPaymentMethod('');
    setOrderStep(1);
    setModalVisible(true);
  };

  const handleNextStep = () => {
    if (orderStep === 1) {
      if (!description.trim()) {
        Alert.alert('Erro', 'Descreva o serviço que você precisa.');
        return;
      }
      setOrderStep(2);
    } else {
      submitOrder();
    }
  };

  const submitOrder = async () => {
    if (!paymentMethod.trim()) {
      Alert.alert('Erro', 'Informe uma forma de pagamento.');
      return;
    }

    try {
      await orders.create({
        provider_id: selectedProvider.user_id,
        category,
        description,
        city,
        neighborhood,
        payment_method: paymentMethod,
        latitude: location?.lat || null,
        longitude: location?.lng || null,
      });
      setModalVisible(false);
      Alert.alert('Sucesso', 'Pedido criado! Acompanhe em "Meus pedidos".');
    } catch (error) {
      Alert.alert('Erro', error.message);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Encontre um profissional</Text>

      <Card>
        <Text style={styles.sectionTitle}>Categoria</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, category === cat && styles.chipActive]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Input
          label="Cidade"
          value={city}
          onChangeText={setCity}
          placeholder="Ex: Santa Maria"
        />

        <Button
          title="Usar minha localização atual"
          variant="secondary"
          onPress={requestLocation}
          style={{ marginBottom: 16 }}
        />

        <Input
          label="Bairro (opcional)"
          value={neighborhood}
          onChangeText={setNeighborhood}
          placeholder="Ex: Centro"
        />

        <Button
          title="Buscar profissionais"
          onPress={searchProviders}
          loading={loading}
        />
      </Card>

      {providerList.length > 0 && (
        <View style={styles.results}>
          <Text style={styles.resultsTitle}>
            {providerList.length} profissional(is) encontrado(s)
          </Text>
          {providerList.map((provider) => (
            <ProviderCard
              key={provider.user_id}
              provider={provider}
              category={category}
              city={city}
              onRequestService={() => handleRequestService(provider)}
            />
          ))}
        </View>
      )}

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {orderStep === 1 ? 'Descreva o serviço' : 'Forma de pagamento'}
            </Text>

            {orderStep === 1 ? (
              <TextInput
                style={styles.modalInput}
                value={description}
                onChangeText={setDescription}
                placeholder="O que você precisa?"
                placeholderTextColor={colors.inputPlaceholder}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            ) : (
              <TextInput
                style={styles.modalInputSingle}
                value={paymentMethod}
                onChangeText={setPaymentMethod}
                placeholder="Ex: PIX, Cartão, Dinheiro"
                placeholderTextColor={colors.inputPlaceholder}
              />
            )}

            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => setModalVisible(false)}
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title={orderStep === 1 ? 'Continuar' : 'Criar pedido'}
                onPress={handleNextStep}
                style={{ flex: 1, marginLeft: 8 }}
              />
            </View>
          </View>
        </View>
      </Modal>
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
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 12,
  },
  chips: {
    marginBottom: 16,
  },
  chip: {
    paddingHorizontal: 16,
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
    fontSize: 14,
  },
  chipTextActive: {
    color: colors.white,
    fontWeight: '600',
  },
  results: {
    marginTop: 8,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  modalInput: {
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    padding: 12,
    color: colors.inputText,
    fontSize: 16,
    minHeight: 100,
    marginBottom: 16,
  },
  modalInputSingle: {
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    padding: 12,
    color: colors.inputText,
    fontSize: 16,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
  },
});
