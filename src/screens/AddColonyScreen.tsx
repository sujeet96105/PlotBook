import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Animated,
  ActivityIndicator,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Svg, {Path, Rect} from 'react-native-svg';
import {Colors, Typography, BorderRadius, Spacing, Shadows} from '../theme';
import StepIndicator from '../components/StepIndicator';

interface AddColonyScreenProps {
  onBack: () => void;
  onSave: () => void;
}

const AddColonyScreen: React.FC<AddColonyScreenProps> = ({onBack, onSave}) => {
  const insets = useSafeAreaInsets();
  const [currentStep, setCurrentStep] = useState(0);
  const [colonyName, setColonyName] = useState('');
  const [location, setLocation] = useState('');
  const [totalArea, setTotalArea] = useState('');
  const [description, setDescription] = useState('');
  const [mapUploaded, setMapUploaded] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiToggle, setAiToggle] = useState(true);

  const pulseAnim = React.useRef(new Animated.Value(0.6)).current;

  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.6,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  };

  const handleNext = () => {
    if (currentStep < 2) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      onBack();
    }
  };

  const handleUploadMap = () => {
    // Simulate map upload
    setMapUploaded(true);
  };

  const handleAnalyzeMap = () => {
    setAnalyzing(true);
    startPulse();
    setTimeout(() => {
      setAnalyzing(false);
      setCurrentStep(2);
    }, 2500);
  };

  const handleSave = () => {
    Alert.alert('Colony Saved', `${colonyName || 'New Colony'} has been created successfully.`, [
      {text: 'OK', onPress: onSave},
    ]);
  };

  const renderStep1 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Colony Details</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Colony Name *</Text>
        <TextInput
          style={styles.textInput}
          placeholder="e.g., Shri Ganesh Colony"
          placeholderTextColor={Colors.textTertiary}
          value={colonyName}
          onChangeText={setColonyName}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Location *</Text>
        <TextInput
          style={styles.textInput}
          placeholder="e.g., Jaipur, Rajasthan"
          placeholderTextColor={Colors.textTertiary}
          value={location}
          onChangeText={setLocation}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Total Area (optional)</Text>
        <TextInput
          style={styles.textInput}
          placeholder="e.g., 15 acres"
          placeholderTextColor={Colors.textTertiary}
          value={totalArea}
          onChangeText={setTotalArea}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Description (optional)</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          placeholder="Brief description of the colony"
          placeholderTextColor={Colors.textTertiary}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </View>

      <TouchableOpacity
        style={[
          styles.ctaButton,
          (!colonyName || !location) && styles.ctaButtonDisabled,
        ]}
        onPress={handleNext}
        disabled={!colonyName || !location}
        activeOpacity={0.8}>
        <Text style={styles.ctaButtonText}>Next</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Upload Colony Map</Text>

      {!mapUploaded ? (
        <TouchableOpacity
          style={styles.uploadArea}
          onPress={handleUploadMap}
          activeOpacity={0.7}>
          <Svg width={48} height={48} viewBox="0 0 24 24" fill="none">
            <Path
              d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15"
              stroke={Colors.primary}
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Path
              d="M17 8L12 3L7 8"
              stroke={Colors.primary}
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Path
              d="M12 3V15"
              stroke={Colors.primary}
              strokeWidth={1.5}
              strokeLinecap="round"
            />
          </Svg>
          <Text style={styles.uploadTitle}>Upload your colony layout</Text>
          <Text style={styles.uploadSubtext}>
            Photo or scanned image of your colony plan
          </Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.uploadSuccess}>
          <View style={styles.mapPreview}>
            <View style={styles.mapPreviewPlaceholder}>
              <Svg width={40} height={40} viewBox="0 0 24 24" fill="none">
                <Rect
                  x={3}
                  y={3}
                  width={18}
                  height={18}
                  rx={2}
                  stroke={Colors.success}
                  strokeWidth={1.5}
                />
                <Path
                  d="M3 16L8 11L13 16"
                  stroke={Colors.success}
                  strokeWidth={1.5}
                  strokeLinecap="round"
                />
                <Path
                  d="M14 14L17 11L21 15"
                  stroke={Colors.success}
                  strokeWidth={1.5}
                  strokeLinecap="round"
                />
              </Svg>
              <Text style={styles.previewText}>Colony map uploaded</Text>
            </View>
          </View>
          <View style={styles.checkBadge}>
            <Text style={styles.checkBadgeText}>✓ Uploaded</Text>
          </View>
        </View>
      )}

      {/* AI Toggle */}
      <View style={styles.toggleRow}>
        <View style={styles.toggleInfo}>
          <Text style={styles.toggleLabel}>Auto-detect plots using AI</Text>
          <Text style={styles.toggleSubtext}>
            PlotBook AI will identify plot boundaries
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.toggle, aiToggle && styles.toggleActive]}
          onPress={() => setAiToggle(!aiToggle)}
          activeOpacity={0.7}>
          <View
            style={[
              styles.toggleThumb,
              aiToggle && styles.toggleThumbActive,
            ]}
          />
        </TouchableOpacity>
      </View>

      {analyzing ? (
        <Animated.View style={[styles.analyzingContainer, {opacity: pulseAnim}]}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.analyzingText}>
            PlotBook AI is reading your map...
          </Text>
        </Animated.View>
      ) : (
        <TouchableOpacity
          style={[styles.ctaButton, !mapUploaded && styles.ctaButtonDisabled]}
          onPress={handleAnalyzeMap}
          disabled={!mapUploaded}
          activeOpacity={0.8}>
          <Text style={styles.ctaButtonText}>Analyze Map</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Review Plots</Text>
      <Text style={styles.stepSubtext}>
        AI detected 15 plots. Tap to edit or add more.
      </Text>

      {/* Simulated plot grid */}
      <View style={styles.plotGrid}>
        {['A-1', 'A-2', 'A-3', 'A-4', 'A-5', 'B-1', 'B-2', 'B-3', 'B-4', 'B-5', 'C-1', 'C-2', 'C-3', 'C-4', 'C-5'].map(
          (plotNum, index) => (
            <TouchableOpacity
              key={plotNum}
              style={styles.plotGridItem}
              activeOpacity={0.7}>
              <Text style={styles.plotGridText}>{plotNum}</Text>
            </TouchableOpacity>
          ),
        )}
      </View>

      <TouchableOpacity style={styles.addPlotButton} activeOpacity={0.7}>
        <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 5V19M5 12H19"
            stroke={Colors.primary}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </Svg>
        <Text style={styles.addPlotText}>Add plot manually</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.ctaButton}
        onPress={handleSave}
        activeOpacity={0.8}>
        <Text style={styles.ctaButtonText}>Save Colony</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
            <Path
              d="M15 18L9 12L15 6"
              stroke={Colors.textPrimary}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Colony</Text>
        <View style={{width: 40}} />
      </View>

      <StepIndicator
        currentStep={currentStep}
        totalSteps={3}
        labels={['Details', 'Map', 'Plots']}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {currentStep === 0 && renderStep1()}
        {currentStep === 1 && renderStep2()}
        {currentStep === 2 && renderStep3()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.h3,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.massive,
  },
  stepContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
  },
  stepTitle: {
    ...Typography.h2,
    marginBottom: Spacing.lg,
  },
  stepSubtext: {
    ...Typography.bodySecondary,
    marginBottom: Spacing.lg,
    marginTop: -Spacing.sm,
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  inputLabel: {
    ...Typography.label,
    marginBottom: Spacing.sm,
  },
  textInput: {
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    ...Typography.input,
  },
  textArea: {
    minHeight: 100,
    paddingTop: Spacing.md,
  },
  ctaButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    marginTop: Spacing.lg,
    ...Shadows.card,
  },
  ctaButtonDisabled: {
    backgroundColor: Colors.disabled,
  },
  ctaButtonText: {
    ...Typography.button,
    color: Colors.white,
  },
  uploadArea: {
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.massive,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    gap: Spacing.sm,
  },
  uploadTitle: {
    ...Typography.label,
    marginTop: Spacing.sm,
  },
  uploadSubtext: {
    ...Typography.bodySmall,
    textAlign: 'center',
  },
  uploadSuccess: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  mapPreview: {
    width: '100%',
    height: 200,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    backgroundColor: Colors.plotAvailableFill,
    borderWidth: 1,
    borderColor: Colors.success,
  },
  mapPreviewPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  previewText: {
    ...Typography.bodySecondary,
    color: Colors.success,
  },
  checkBadge: {
    backgroundColor: Colors.plotAvailableFill,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.success,
  },
  checkBadgeText: {
    ...Typography.badge,
    color: Colors.success,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  toggleInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  toggleLabel: {
    ...Typography.label,
  },
  toggleSubtext: {
    ...Typography.caption,
    marginTop: 2,
  },
  toggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.border,
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: Colors.primary,
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.white,
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  analyzingContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.lg,
  },
  analyzingText: {
    ...Typography.label,
    color: Colors.primary,
    textAlign: 'center',
  },
  plotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  plotGridItem: {
    width: '18%',
    aspectRatio: 1,
    backgroundColor: Colors.plotAvailableFill,
    borderWidth: 1.5,
    borderColor: Colors.plotAvailableBorder,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plotGridText: {
    ...Typography.badge,
    color: Colors.plotAvailableBorder,
  },
  addPlotButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
  },
  addPlotText: {
    ...Typography.label,
    color: Colors.primary,
  },
});

export default AddColonyScreen;
