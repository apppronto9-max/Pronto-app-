import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, Modal, TextInput, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { Button, Input, ProviderCard } from '../components';
import { Icon } from '../components/Icon';
import { providers, orders } from '../services/api';

const CATEGORIES = [
  { name: 'Obra/Reforma', icon: 'construct', emoji: 'C' },
  { name: 'Faxina', icon: 'sparkles', emoji: 'F' },
  { name: 'Eletrica', icon: 'flash', emoji: 'E' },
  { name: 'Hidraulica', icon: 'water', emoji: 'H' },
  { name: 'Pintura', icon: 'color-palette', emoji: 'P' },
  { name: 'Outros', icon: 'ellipsis-horizontal', emoji: '+' },
];

export const ClientHomeScreen = () => {
  const [step, setStep] = useState('categories');
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [providerList, setProviderList] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [description, setDescription] = useState('');
  const [value, setValue] = useState('');

  const handleSelectCategory = (cat) => {
    setCategory(cat);
    setStep('city');
  };

  const searchProviders = async () => {
    if (!city.trim()) {
      Alert.alert('Erro', 'Informe sua cidade');
      return;
    }

    setLoading(true);
    try {
      const data = await providers.search(category, city);
      setProviderList(data);
      setStep('providers');
      if (data.length === 0) {
        Alert.alert('Aviso', 'Nenhum profissional encontrado nessa regiao.');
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
    setValue('');
    setModalVisible(true);
  };

  const submitOrder = async () => {
    if (!description.trim()) {
      Alert.alert('Erro', 'Descreva o servico que voce precisa.');
      return;
    }

    setLoading(true);
    try {
      await orders.create({
        provider_id: selectedProvider.user_id,
        category,
        description,
        value: value ? parseFloat(value) : null,
        city,
      });
      setModalVisible(false);
      setStep('categories');
      setCategory('');
      setCity('');
      setProviderList([]);
      Alert.alert('Pedido criado!', 'Acompanhe na aba Pedidos.');
    } catch (error) {
      Alert.alert('Erro', error.message);
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    if (step === 'city') {
      setStep('categories');
      setCategory('');
    } else if (step === 'providers') {
      setStep('city');
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      {step !== 'categories' && (
        <TouchableOpacity onPress={goBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>{'<'}</Text>
        </TouchableOpacity>
      )}
      <Image
        source={require('../../assets/logo.png')}
        style={styles.headerLogo}
        resizeMode="contain"
      />
      <View style={styles.headerSpacer} />
    </View>
  );

  if (step === 'categories') {
    return (
      <SafeAreaView style={styles.container}>
        {renderHeader()}
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>O que voce precisa?</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.name}
                style={styles.categoryCard}
                onPress={() => handleSelectCategory(cat.name)}
              >
                <View style={styles.categoryIcon}>
                  <Text style={styles.categoryIconText}>{cat.emoji}</Text>
                </View>
                <Text style={styles.categoryName}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (step === 'city') {
    const selectedCat = CATEGORIES.find(c => c.name === category);
    return (
      <SafeAreaView style={styles.container}>
        {renderHeader()}
        <View style={styles.content}>
          <View style={styles.selectedBadge}>
            <Text style={styles.selectedEmoji}>{selectedCat?.emoji}</Text>
            <Text style={styles.selectedText}>{category}</Text>
          </View>
          
          <Text style={styles.title}>Qual sua cidade?</Text>
          
          <Input
            value={city}
            onChangeText={setCity}
            placeholder="Ex: Santa Maria"
          />

          <Button
            title="Buscar profissionais"
            onPress={searchProviders}
            loading={loading}
            size="large"
          />
        </View>
      </SafeAreaView>
    );
  }

  const selectedCat = CATEGORIES.find(c => c.name === category);
  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.selectedBadge}>
          <Text style={styles.selectedEmoji}>{selectedCat?.emoji}</Text>
          <Text style={styles.selectedText}>{category} em {city}</Text>
        </View>

        <Text style={styles.resultsTitle}>
          {providerList.length} profissional(is)
        </Text>

        {providerList.map((provider) => (
          <ProviderCard
            key={provider.user_id}
            provider={provider}
            onRequestService={() => handleRequestService(provider)}
          />
        ))}

        {providerList.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>?</Text>
            <Text style={styles.emptyText}>Nenhum profissional encontrado</Text>
          </View>
        )}
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Solicitar servico</Text>
            <Text style={styles.modalProvider}>{selectedProvider?.name}</Text>

            <TextInput
              style={styles.modalInput}
              value={description}
              onChangeText={setDescription}
              placeholder="Descreva o servico que voce precisa"
              placeholderTextColor={colors.inputPlaceholder}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <TextInput
              style={styles.modalInputSingle}
              value={value}
              onChangeText={setValue}
              placeholder="Valor proposto (opcional)"
              placeholderTextColor={colors.inputPlaceholder}
              keyboardType="numeric"
            />

            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => setModalVisible(false)}
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title="Criar pedido"
                onPress={submitOrder}
                loading={loading}
                style={{ flex: 1, marginLeft: 8 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
  },
  headerLogo: {
    width: 40,
    height: 40,
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    padding: 20,
    flexGrow: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 24,
    textAlign: 'center',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  categoryCard: {
    width: '45%',
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  categoryIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryDark + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryIconText: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  selectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    alignSelf: 'center',
    marginBottom: 24,
    gap: 8,
  },
  selectedEmoji: {
    fontSize: 18,
    color: colors.accent,
    fontWeight: '700',
  },
  selectedText: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '600',
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 16,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 40,
  },
  emptyIcon: {
    fontSize: 48,
    color: colors.textMuted,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 16,
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  modalProvider: {
    fontSize: 16,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: 20,
  },
  modalInput: {
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 12,
    padding: 14,
    color: colors.inputText,
    fontSize: 16,
    minHeight: 100,
    marginBottom: 16,
  },
  modalInputSingle: {
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 12,
    padding: 14,
    color: colors.inputText,
    fontSize: 16,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
  },
});
