import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Modal,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';
import { pick, keepLocalCopy, isErrorWithCode, types as docTypes } from '@react-native-documents/picker';
import { Colors, Typography, BorderRadius, Spacing, Shadows } from '../theme';
import StepIndicator from '../components/StepIndicator';
import { BlueprintMapView } from '../components/BlueprintMapView';
import { db } from '../data/database';
import { extractPlotsFromBlueprint } from '../services/aiVision';
import { renderPdfPageToImage } from '../services/pdfRender';

interface AddColonyScreenProps {
  onBack: () => void;
  onSave: () => void;
}

interface ManualPlot {
  plotNumber: string;
  length: string;
  width: string;
  unit: 'feet' | 'meter';
  boundaryCoordinates?: { x: number; y: number }[];
}

const AddColonyScreen: React.FC<AddColonyScreenProps> = ({ onBack, onSave }) => {
  const insets = useSafeAreaInsets();
  const [currentStep, setCurrentStep] = useState(0);
  const [colonyName, setColonyName] = useState('');
  const [location, setLocation] = useState('');
  const [totalArea, setTotalArea] = useState('');
  const [description, setDescription] = useState('');
  const [mapUploaded, setMapUploaded] = useState(false);
  const [mapImageUri, setMapImageUri] = useState<string | null>(null);
  const [savedMapPath, setSavedMapPath] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [detectingPlots, setDetectingPlots] = useState(false);
  const [convertingPdf, setConvertingPdf] = useState(false);
  const [mapImageWidth, setMapImageWidth] = useState(1000);
  const [mapImageHeight, setMapImageHeight] = useState(1000);

  const stripFileScheme = (uri: string) => (uri.startsWith('file://') ? uri.slice(7) : uri);

  // Plot management
  const [plots, setPlots] = useState<ManualPlot[]>([]);
  const [showPlotModal, setShowPlotModal] = useState(false);
  const [plotNumber, setPlotNumber] = useState('');
  const [plotLength, setPlotLength] = useState('');
  const [plotWidth, setPlotWidth] = useState('');
  const [plotUnit, setPlotUnit] = useState<'feet' | 'meter'>('feet');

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

  const handleUploadMap = async () => {
    try {
      console.log('[Map] Launching image library...');
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
      });

      console.log('[Map] Image library result:', result);

      if (result.errorMessage) {
        Alert.alert('Error', result.errorMessage);
        return;
      }

      if (!result.didCancel && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const sourceUri = asset.uri;

        if (sourceUri) {
          try {
            // Build destination path: UserName_ColonyName_ImageNo.jpeg
            const userName = 'User'; // placeholder until login is wired
            const safeName = colonyName.trim().replace(/[^a-zA-Z0-9]/g, '_') || 'Colony';

            // Determine the next image number
            const destDir = `${RNFS.DocumentDirectoryPath}/colony_maps`;
            await RNFS.mkdir(destDir);

            const existingFiles = await RNFS.readDir(destDir).catch(() => []);
            const prefix = `${userName}_${safeName}_`;
            const existingNums = existingFiles
              .filter(f => f.name.startsWith(prefix))
              .map(f => {
                const match = f.name.match(/_(\d+)\.jpeg$/);
                return match ? parseInt(match[1], 10) : 0;
              });
            const nextNum = existingNums.length > 0 ? Math.max(...existingNums) + 1 : 1;

            const fileName = `${prefix}${nextNum}.jpeg`;
            const destPath = `${destDir}/${fileName}`;

            await RNFS.copyFile(sourceUri, destPath);

            setMapImageUri(sourceUri);
            setSavedMapPath(destPath);
            setMapImageWidth(asset.width || 1000);
            setMapImageHeight(asset.height || 1000);
            setMapUploaded(true);
            console.log('[Map] Saved to:', destPath);
          } catch (err: any) {
            console.error('[Map] Error saving image:', err);
            Alert.alert('Error', `Failed to save the map image: ${err.message}`);
          }
        }
      }
    } catch (error: any) {
      console.error('[Map] Error launching image library:', error);
      Alert.alert('Error', `Could not open gallery: ${error.message}`);
    }
  };

  const handleUploadPdfMap = async () => {
    try {
      setConvertingPdf(true);
      console.log('[Map] Picking PDF...');

      const [pickedDoc] = await pick({
        type: [docTypes.pdf],
      });

      if (!pickedDoc?.uri || !pickedDoc.name) {
        Alert.alert('Error', 'Could not access the selected PDF.');
        return;
      }

      const [copyResult] = await keepLocalCopy({
        files: [{ uri: pickedDoc.uri, fileName: pickedDoc.name }],
        destination: 'cachesDirectory',
      });

      if (!copyResult || copyResult.status !== 'success') {
        Alert.alert('Error', 'Failed to copy the selected PDF locally.');
        return;
      }

      const localPdfUri = copyResult.localUri;

      const userName = 'User'; // placeholder until login is wired
      const safeName = colonyName.trim().replace(/[^a-zA-Z0-9]/g, '_') || 'Colony';
      const destDir = `${RNFS.DocumentDirectoryPath}/colony_maps`;
      await RNFS.mkdir(destDir);

      const timestamp = Date.now();
      const pdfDestPath = `${destDir}/${userName}_${safeName}_${timestamp}.pdf`;
      await RNFS.copyFile(localPdfUri, pdfDestPath);

      // Render page 0 at a higher scale so grid lines remain continuous for OpenCV.
      const rendered = await renderPdfPageToImage({
        pdfUri: `file://${pdfDestPath}`,
        page: 0,
        scale: 3,
      });

      const pngDestPath = `${destDir}/${userName}_${safeName}_${timestamp}.png`;
      console.log('[Map] Copying rendered image from:', rendered.imageUri, 'to:', pngDestPath);
      await RNFS.copyFile(stripFileScheme(rendered.imageUri), stripFileScheme(pngDestPath));

      setMapImageUri(rendered.imageUri);
      setSavedMapPath(stripFileScheme(pngDestPath));
      setMapImageWidth(rendered.width || 1000);
      setMapImageHeight(rendered.height || 1000);
      setMapUploaded(true);
      console.log('[Map] PDF rendered to:', pngDestPath);
    } catch (e: any) {
      if (isErrorWithCode(e) && e.code === 'DOCUMENT_PICKER_CANCELED') {
        return;
      }
      const message = e instanceof Error ? e.message : String(e);
      console.error('[Map] PDF upload/render error:', e);
      Alert.alert('Error', `Failed to render PDF: ${message}`);
    } finally {
      setConvertingPdf(false);
    }
  };

  const handleContinueFromMap = () => {
    setCurrentStep(2);
  };

  const handleOpenAddPlotModal = () => {
    setPlotNumber('');
    setPlotLength('');
    setPlotWidth('');
    setPlotUnit('feet');
    setShowPlotModal(true);
  };

  const handleAddPlot = () => {
    if (!plotNumber.trim()) {
      Alert.alert('Required', 'Please enter a plot number.');
      return;
    }
    if (!plotLength.trim() || !plotWidth.trim()) {
      Alert.alert('Required', 'Please enter both length and width.');
      return;
    }

    // Check for duplicate plot number
    const exists = plots.some(
      p => p.plotNumber.toLowerCase() === plotNumber.trim().toLowerCase(),
    );
    if (exists) {
      Alert.alert('Duplicate', `Plot ${plotNumber.trim()} already exists.`);
      return;
    }

    const newPlot: ManualPlot = {
      plotNumber: plotNumber.trim(),
      length: plotLength.trim(),
      width: plotWidth.trim(),
      unit: plotUnit,
    };
    setPlots(prev => [...prev, newPlot]);
    setShowPlotModal(false);
  };

  const handleRemovePlot = (index: number) => {
    setPlots(prev => prev.filter((_, i) => i !== index));
  };

  const handleDetectPlotsFromMap = async () => {
    if (!savedMapPath) {
      return;
    }
    setDetectingPlots(true);
    try {
      const extracted = await extractPlotsFromBlueprint(
        savedMapPath,
        mapImageWidth,
        mapImageHeight,
      );
      if (extracted.length === 0) {
        Alert.alert(
          'No regions found',
          'Try a clearer map with visible plot boundaries, or add plots manually.',
        );
        return;
      }
      setPlots(prev => {
        const next = [...prev];
        let n = next.length;
        for (const p of extracted) {
          n += 1;
          next.push({
            plotNumber: `Auto ${n}`,
            length: p.length,
            width: p.width,
            unit: p.unit,
            boundaryCoordinates: p.boundaryCoordinates,
          });
        }
        return next;
      });
      Alert.alert(
        'Plots detected',
        `Added ${extracted.length} region(s) from the map. Review labels and dimensions before saving.`,
      );
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      Alert.alert('Detection failed', message);
    } finally {
      setDetectingPlots(false);
    }
  };

  const handleSave = async () => {
    if (!colonyName.trim() || !location.trim()) {
      Alert.alert('Missing Info', 'Colony name and location are required.');
      return;
    }

    setSaving(true);

    try {
      // 1) Insert colony into DB
      const areaValue = totalArea ? parseFloat(totalArea) || null : null;

      const colonyResult = await db.execute(
        `INSERT INTO colonies (name, location, description, total_area, map_image_path, map_width, map_height, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          colonyName.trim(),
          location.trim(),
          description.trim() || null,
          areaValue,
          savedMapPath,
          mapImageWidth,
          mapImageHeight,
          1, // created_by — placeholder user id until auth is wired
        ],
      );

      const colonyId = colonyResult.insertId;

      if (!colonyId) {
        throw new Error('Failed to insert colony');
      }

      // 2) Add colony member as owner
      await db.execute(
        `INSERT INTO colony_members (colony_id, user_id, role) VALUES (?, ?, ?)`,
        [colonyId, 1, 'owner'],
      );

      // 3) Insert all plots
      for (const plot of plots) {
        // Convert dimensions to sqft for storage
        const l = parseFloat(plot.length) || 0;
        const w = parseFloat(plot.width) || 0;
        let areaSqFt = l * w;

        // If unit is meter, convert to sqft (1 m² = 10.764 sqft)
        if (plot.unit === 'meter') {
          areaSqFt = areaSqFt * 10.764;
        }

        const dimensionsStr = `${l}x${w} ${plot.unit}`;

        await db.execute(
          `INSERT INTO plots (colony_id, plot_number, area_sqft, status, dimensions, polygon_coords)
           VALUES (?, ?, ?, 'available', ?, ?)`,
          [
            colonyId,
            plot.plotNumber,
            areaSqFt,
            dimensionsStr,
            plot.boundaryCoordinates ? JSON.stringify(plot.boundaryCoordinates) : null
          ],
        );
      }

      console.log(`[DB] Colony "${colonyName}" saved with ${plots.length} plots.`);

      setSaving(false);
      Alert.alert(
        'Colony Saved',
        `${colonyName} has been created with ${plots.length} plot(s).`,
        [{ text: 'OK', onPress: onSave }],
      );
    } catch (error: any) {
      setSaving(false);
      console.error('[DB] Save error:', error);
      Alert.alert('Error', `Failed to save colony: ${error.message}`);
    }
  };

  // ─── Step 1: Colony Details ─────────────────────────────────────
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
          placeholder="e.g., 15"
          placeholderTextColor={Colors.textTertiary}
          value={totalArea}
          onChangeText={setTotalArea}
          keyboardType="numeric"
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

  // ─── Step 2: Upload Colony Map ──────────────────────────────────
  const renderStep2 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Upload Colony Map</Text>

      {!mapUploaded ? (
        <View style={styles.uploadArea}>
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
            Choose an image or a PDF. PDFs are rendered to a high-resolution PNG
            for better plot detection.
          </Text>

          <View style={styles.uploadActions}>
            <TouchableOpacity
              style={styles.uploadActionBtn}
              onPress={handleUploadMap}
              activeOpacity={0.7}>
              <Text style={styles.uploadActionText}>Pick Image</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.uploadActionBtn,
                convertingPdf && styles.uploadActionBtnDisabled,
              ]}
              onPress={handleUploadPdfMap}
              disabled={convertingPdf}
              activeOpacity={0.7}>
              {convertingPdf ? (
                <ActivityIndicator size="small" color={Colors.primary} />
              ) : (
                <Text style={styles.uploadActionText}>Pick PDF</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.uploadSuccess}>
          <View style={styles.mapPreview}>
            {mapImageUri ? (
              <Image
                source={{ uri: mapImageUri }}
                style={styles.mapPreviewImage}
                resizeMode="cover"
              />
            ) : (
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
            )}
          </View>
          <View style={styles.checkBadge}>
            <Text style={styles.checkBadgeText}>✓ Uploaded</Text>
          </View>
          <TouchableOpacity
            style={styles.changePicButton}
            onPress={handleUploadMap}
            activeOpacity={0.7}>
            <Text style={styles.changePicText}>Change Picture</Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity
        style={[styles.ctaButton, !mapUploaded && styles.ctaButtonDisabled]}
        onPress={handleContinueFromMap}
        disabled={!mapUploaded}
        activeOpacity={0.8}>
        <Text style={styles.ctaButtonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );

  // ─── Step 3: Review Plots ──────────────────────────────────────
  const renderStep3 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Review Plots</Text>
      <Text style={styles.stepSubtext}>
        {plots.length > 0
          ? `${plots.length} plot(s) added. Tap to remove or add more.`
          : 'No plots added yet. Add plots manually.'}
      </Text>

      {plots.length > 0 && mapUploaded && savedMapPath ? (
        <View style={{ height: 350, marginVertical: 16, borderRadius: BorderRadius.md, overflow: 'hidden' }}>
          <BlueprintMapView
            imageUrl={savedMapPath}
            imageWidth={mapImageWidth}
            imageHeight={mapImageHeight}
            plots={plots.map((p, idx) => ({
              id: String(idx),
              colonyId: 'preview',
              plotNumber: p.plotNumber,
              status: 'available',
              areaSqFt: 0,
              boundaryCoordinates: p.boundaryCoordinates || [],
            } as any))}
          />
        </View>
      ) : null}

      {/* Plot grid from manually added plots */}
      {plots.length > 0 && (
        <View style={styles.plotGrid}>
          {plots.map((plot, index) => (
            <TouchableOpacity
              key={`${plot.plotNumber}-${index}`}
              style={styles.plotGridItem}
              onLongPress={() => {
                Alert.alert(
                  'Remove Plot',
                  `Remove plot ${plot.plotNumber}?`,
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Remove',
                      style: 'destructive',
                      onPress: () => handleRemovePlot(index),
                    },
                  ],
                );
              }}
              activeOpacity={0.7}>
              <Text style={styles.plotGridText}>{plot.plotNumber}</Text>
              <Text style={styles.plotGridSubtext}>
                {plot.length}×{plot.width} {plot.unit === 'feet' ? 'ft' : 'm'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {mapUploaded && savedMapPath ? (
        <TouchableOpacity
          style={[
            styles.detectPlotsButton,
            detectingPlots && styles.detectPlotsButtonDisabled,
          ]}
          onPress={handleDetectPlotsFromMap}
          disabled={detectingPlots}
          activeOpacity={0.7}>
          {detectingPlots ? (
            <ActivityIndicator size="small" color={Colors.primary} />
          ) : (
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
              <Path
                d="M12 3L4 9V21H20V9L12 3Z"
                stroke={Colors.primary}
                strokeWidth={1.5}
                strokeLinejoin="round"
              />
              <Path
                d="M9 21V12H15V21"
                stroke={Colors.primary}
                strokeWidth={1.5}
                strokeLinejoin="round"
              />
            </Svg>
          )}
          <Text style={styles.detectPlotsText}>
            {detectingPlots ? 'Detecting…' : 'Detect plots (OpenCV)'}
          </Text>
        </TouchableOpacity>
      ) : null}

      <TouchableOpacity
        style={styles.addPlotButton}
        onPress={handleOpenAddPlotModal}
        activeOpacity={0.7}>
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
        style={[styles.ctaButton, saving && styles.ctaButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
        activeOpacity={0.8}>
        {saving ? (
          <ActivityIndicator size="small" color={Colors.white} />
        ) : (
          <Text style={styles.ctaButtonText}>Save Colony</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  // ─── Add Plot Modal ─────────────────────────────────────────────
  const renderPlotModal = () => (
    <Modal
      visible={showPlotModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowPlotModal(false)}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Plot</Text>
            <TouchableOpacity
              onPress={() => setShowPlotModal(false)}
              style={styles.modalCloseBtn}>
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Plot Number */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Plot Number *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g., A-1, B25"
              placeholderTextColor={Colors.textTertiary}
              value={plotNumber}
              onChangeText={setPlotNumber}
              autoFocus
            />
          </View>

          {/* Dimensions */}
          <Text style={styles.inputLabel}>Dimensions *</Text>
          <View style={styles.dimensionRow}>
            <View style={styles.dimensionInput}>
              <TextInput
                style={styles.textInput}
                placeholder="Length"
                placeholderTextColor={Colors.textTertiary}
                value={plotLength}
                onChangeText={setPlotLength}
                keyboardType="numeric"
              />
            </View>
            <Text style={styles.dimensionX}>×</Text>
            <View style={styles.dimensionInput}>
              <TextInput
                style={styles.textInput}
                placeholder="Width"
                placeholderTextColor={Colors.textTertiary}
                value={plotWidth}
                onChangeText={setPlotWidth}
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Unit Dropdown */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Unit</Text>
            <View style={styles.unitRow}>
              <TouchableOpacity
                style={[
                  styles.unitOption,
                  plotUnit === 'feet' && styles.unitOptionActive,
                ]}
                onPress={() => setPlotUnit('feet')}
                activeOpacity={0.7}>
                <Text
                  style={[
                    styles.unitOptionText,
                    plotUnit === 'feet' && styles.unitOptionTextActive,
                  ]}>
                  Feet
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.unitOption,
                  plotUnit === 'meter' && styles.unitOptionActive,
                ]}
                onPress={() => setPlotUnit('meter')}
                activeOpacity={0.7}>
                <Text
                  style={[
                    styles.unitOptionText,
                    plotUnit === 'meter' && styles.unitOptionTextActive,
                  ]}>
                  Meter
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Computed area preview */}
          {plotLength && plotWidth && (
            <View style={styles.areaPreview}>
              <Text style={styles.areaPreviewLabel}>Computed Area</Text>
              <Text style={styles.areaPreviewValue}>
                {(parseFloat(plotLength) * parseFloat(plotWidth)).toFixed(1)}{' '}
                sq. {plotUnit === 'feet' ? 'ft' : 'm'}
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.ctaButton,
              (!plotNumber || !plotLength || !plotWidth) &&
              styles.ctaButtonDisabled,
            ]}
            onPress={handleAddPlot}
            disabled={!plotNumber || !plotLength || !plotWidth}
            activeOpacity={0.8}>
            <Text style={styles.ctaButtonText}>Add Plot</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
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
        <View style={{ width: 40 }} />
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

      {renderPlotModal()}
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
  uploadActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  uploadActionBtn: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryFaded,
  },
  uploadActionBtnDisabled: {
    opacity: 0.7,
  },
  uploadActionText: {
    ...Typography.label,
    color: Colors.primary,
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
  mapPreviewImage: {
    width: '100%',
    height: '100%',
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
  changePicButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: Spacing.xs,
  },
  changePicText: {
    ...Typography.label,
    color: Colors.textSecondary,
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
  plotGridSubtext: {
    fontSize: 8,
    color: Colors.textSecondary,
    marginTop: 1,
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
  detectPlotsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primaryFaded,
    marginBottom: Spacing.md,
  },
  detectPlotsButtonDisabled: {
    opacity: 0.7,
  },
  detectPlotsText: {
    ...Typography.label,
    color: Colors.primary,
  },
  addPlotText: {
    ...Typography.label,
    color: Colors.primary,
  },

  // ─── Modal Styles ───────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.massive,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  modalTitle: {
    ...Typography.h3,
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseText: {
    fontSize: 16,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  dimensionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  dimensionInput: {
    flex: 1,
  },
  dimensionX: {
    ...Typography.h3,
    color: Colors.textTertiary,
    marginBottom: 0,
  },
  unitRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  unitOption: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  unitOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryFaded,
  },
  unitOptionText: {
    ...Typography.label,
    color: Colors.textSecondary,
  },
  unitOptionTextActive: {
    color: Colors.primary,
  },
  areaPreview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  areaPreviewLabel: {
    ...Typography.bodySecondary,
  },
  areaPreviewValue: {
    ...Typography.label,
    color: Colors.primary,
  },
});

export default AddColonyScreen;
