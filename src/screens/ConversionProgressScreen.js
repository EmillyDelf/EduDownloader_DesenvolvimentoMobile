import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Header from '../components/Header';
import { colors, getResponsiveContentStyle, globalStyles, responsive, spacing, typography } from '../styles';

const converterLogo = require('../../assets/screens/logo-converter.png');
const backIcon = require('../../assets/screens/back-icon.png');

export default function ConversionProgressScreen({ navigation, testID = 'conversion-progress-screen' }) {
  const { width } = responsive.useResponsive();

  function goBack() {
    if (navigation.canGoBack?.() === false) navigation.navigate('Main');
    else navigation.goBack();
  }

  return (
    <SafeAreaView testID={testID} style={globalStyles.safeArea}>
      <StatusBar style='dark' />
      <Header
        title='Conversão da galeria'
        onBack={navigation ? goBack : undefined}
        backIcon={backIcon}
        logo={converterLogo}
      />
      <ScrollView contentContainerStyle={[getResponsiveContentStyle(width), styles.content]}>
        <Text accessibilityRole='header' style={styles.title}>
          Funcionalidade em desenvolvimento
        </Text>
        <Text style={styles.message}>A extração de áudio ainda não está disponível nesta versão.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  title: { ...typography.sectionTitle, color: colors.primary },
  message: { ...typography.body, color: colors.textPrimary },
});
