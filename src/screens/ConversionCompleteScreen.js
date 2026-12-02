import React from 'react';
import ConversionProgressScreen from './ConversionProgressScreen';

export default function ConversionCompleteScreen({ navigation }) {
  return <ConversionProgressScreen navigation={navigation} testID='conversion-complete-screen' />;
}
