/**
 * Nastavení: aktuální verze, ruční kontrola aktualizací, opětovný import.
 */
import React from 'react';
import {Modal, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {colors} from '../theme/palette';
import {APP_VERSION} from '../version';
import {GITHUB_OWNER, GITHUB_REPO} from '../config';
import PrimaryButton from '../components/PrimaryButton';

interface Props {
  visible: boolean;
  onClose: () => void;
  onImport: () => void;
  onCheckUpdate: () => void;
  checkingUpdate: boolean;
}

function SettingsModal({
  visible,
  onClose,
  onImport,
  onCheckUpdate,
  checkingUpdate,
}: Props): React.JSX.Element {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Nastavení</Text>

          <View style={styles.section}>
            <PrimaryButton label="Importovat seznam" onPress={onImport} />
          </View>

          <View style={styles.section}>
            <PrimaryButton
              label="Zkontrolovat aktualizace"
              variant="outline"
              loading={checkingUpdate}
              onPress={onCheckUpdate}
            />
          </View>

          <View style={styles.meta}>
            <Text style={styles.metaLine}>Verze aplikace {APP_VERSION}</Text>
            <Text style={styles.metaLine}>
              Aktualizace: {GITHUB_OWNER}/{GITHUB_REPO}
            </Text>
          </View>

          <TouchableOpacity onPress={onClose} style={styles.close}>
            <Text style={styles.closeLabel}>Zavřít</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: '#000000AA',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.cardAlt,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.tabInactive,
    marginBottom: 16,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
  },
  section: {
    marginBottom: 12,
  },
  meta: {
    marginTop: 8,
    marginBottom: 20,
  },
  metaLine: {
    color: colors.textSecondary,
    fontSize: 13,
    marginBottom: 4,
  },
  close: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  closeLabel: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
});

export default SettingsModal;
