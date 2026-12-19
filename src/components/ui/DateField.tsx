import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fontFamily, fontSize, spacing } from '@/theme';
import { dataBR, dataISO, mascararData } from '@/lib/format';
import { TextField } from './TextField';

export type DateFieldProps = {
  label?: string;
  value?: string;
  onChange?: (isoDate: string) => void;
  error?: string;
  hint?: string;
  notice?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  containerStyle?: StyleProp<ViewStyle>;
};

export function DateField({
  label = 'Data',
  value,
  onChange,
  error,
  hint,
  notice,
  required = false,
  disabled = false,
  placeholder = 'DD/MM/AAAA',
  containerStyle,
}: DateFieldProps) {
  const [text, setText] = useState(() => (value ? dataBR(value) : ''));
  const [touched, setTouched] = useState(false);
  const lastEmitted = useRef<string | null>(null);

  useEffect(() => {
    const next = value ?? '';
    if (next === lastEmitted.current) return;
    lastEmitted.current = next;
    setText(next ? dataBR(next) : '');
  }, [value]);

  const complete = text.length === 10;
  const invalid = touched && complete && !dataISO(text);
  const message = error ?? (invalid ? 'Data inválida. Use DD/MM/AAAA.' : undefined);

  function handleChange(raw: string) {
    const masked = mascararData(raw);
    setText(masked);

    const iso = dataISO(masked) ?? '';
    lastEmitted.current = iso;
    onChange?.(iso);
  }

  return (
    <View style={[styles.container, containerStyle]}>
      <TextField
        label={label}
        value={text}
        onChangeText={handleChange}
        onBlur={() => setTouched(true)}
        placeholder={placeholder}
        keyboardType="number-pad"
        inputMode="numeric"
        maxLength={10}
        error={message}
        hint={hint}
        required={required}
        editable={!disabled}
        autoComplete="off"
      />

      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  notice: {
    marginTop: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    backgroundColor: colors.accentLight,
    borderLeftWidth: 4,
    borderLeftColor: colors.accent,
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.xs,
    color: colors.accentDark,
  },
});
