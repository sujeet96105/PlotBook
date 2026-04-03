import React, {useRef, useEffect} from 'react';
import {View, TextInput, StyleSheet, Keyboard} from 'react-native';
import {Colors, Typography, BorderRadius, Spacing} from '../theme';

interface OTPInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
}

const OTPInput: React.FC<OTPInputProps> = ({length = 6, value, onChange}) => {
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const digits = value.split('').concat(Array(length - value.length).fill(''));

  useEffect(() => {
    // Focus the first empty input
    const nextEmptyIndex = value.length;
    if (nextEmptyIndex < length) {
      inputRefs.current[nextEmptyIndex]?.focus();
    }
  }, [value, length]);

  const handleChange = (text: string, index: number) => {
    if (text.length > 1) {
      // Handle paste
      const newValue = (value.slice(0, index) + text).slice(0, length);
      onChange(newValue);
      if (newValue.length === length) {
        Keyboard.dismiss();
      }
      return;
    }

    let newValue: string;
    if (text === '') {
      // Delete
      newValue = value.slice(0, index) + value.slice(index + 1);
      onChange(newValue);
      if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    } else {
      // Add digit
      newValue = value.slice(0, index) + text + value.slice(index + 1);
      onChange(newValue);
      if (index < length - 1) {
        inputRefs.current[index + 1]?.focus();
      } else {
        Keyboard.dismiss();
      }
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
      const newValue = value.slice(0, index - 1) + value.slice(index);
      onChange(newValue);
    }
  };

  return (
    <View style={styles.container}>
      {Array(length)
        .fill(0)
        .map((_, index) => (
          <TextInput
            key={index}
            ref={ref => {
              inputRefs.current[index] = ref;
            }}
            style={[
              styles.input,
              digits[index] ? styles.inputFilled : {},
              index === value.length ? styles.inputFocused : {},
            ]}
            keyboardType="number-pad"
            maxLength={1}
            value={digits[index] || ''}
            onChangeText={text => handleChange(text, index)}
            onKeyPress={e => handleKeyPress(e, index)}
            selectTextOnFocus
          />
        ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm + 2,
  },
  input: {
    width: 48,
    height: 56,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    textAlign: 'center',
    ...Typography.h2,
    backgroundColor: Colors.surface,
    color: Colors.textPrimary,
  },
  inputFilled: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryFaded,
  },
  inputFocused: {
    borderColor: Colors.primary,
    borderWidth: 2,
  },
});

export default OTPInput;
