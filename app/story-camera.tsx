import { useEffect, useRef, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { CameraView, useCameraPermissions, useMicrophonePermissions, type CameraType } from 'expo-camera';
import { ArrowLeft, Camera, Circle, FlipHorizontal, Video } from 'lucide-react-native';
import { Alert, AppState, Linking, Pressable, Text, View } from 'react-native';

import { appendStoryDraftItems } from '@/features/stories/creation/services/draft-storage';
import { STORY_CREATION_LIMITS, type StoryDraftImageItem, type StoryDraftVideoItem } from '@/features/stories/creation/types';
import { typography, useTheme } from '@/theme';

type CaptureMode = 'picture' | 'video';

export default function StoryCameraScreen() {
  const { theme } = useTheme();
  const { returnToEditor } = useLocalSearchParams<{ returnToEditor?: string }>();
  const shouldReturnToEditor = returnToEditor === 'true';
  const cameraRef = useRef<CameraView>(null);
  const discardRecording = useRef(false);
  const isRecordingRef = useRef(false);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [microphonePermission, requestMicrophonePermission] = useMicrophonePermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [captureMode, setCaptureMode] = useState<CaptureMode>('picture');
  const [isReady, setIsReady] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedSeconds, setRecordedSeconds] = useState(0);
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');

  useEffect(() => () => {
    discardRecording.current = true;
    if (isRecordingRef.current) cameraRef.current?.stopRecording();
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      const active = state === 'active';
      setAppActive(active);
      if (!active && isRecording) {
        discardRecording.current = true;
        cameraRef.current?.stopRecording();
        isRecordingRef.current = false;
        setIsRecording(false);
      }
    });
    return () => subscription.remove();
  }, [isRecording]);

  const close = () => {
    discardRecording.current = true;
    if (isRecordingRef.current) cameraRef.current?.stopRecording();
    isRecordingRef.current = false;
    router.back();
  };

  const finishCapture = () => {
    if (shouldReturnToEditor) router.back();
    else router.replace('/story-editor');
  };

  const takePhoto = async () => {
    const camera = cameraRef.current;
    if (!camera || !isReady || isRecording) return;
    discardRecording.current = false;
    try {
      const photo = await camera.takePictureAsync({ quality: 0.9 });
      if (!photo?.uri || discardRecording.current) return;
      const item: StoryDraftImageItem = {
        id: `camera-image-${Date.now()}`, type: 'image', uri: photo.uri,
        mimeType: 'image/jpeg', fileSize: null, caption: '', textOverlays: [],
      };
      await appendStoryDraftItems([item]);
      finishCapture();
    } catch (error) {
      Alert.alert('Capture failed', error instanceof Error ? error.message : 'MeetU could not capture this photo.');
    }
  };

  const recordVideo = async () => {
    const camera = cameraRef.current;
    if (!camera || !isReady) return;
    if (!isRecording) {
      const microphone = microphonePermission?.granted ? microphonePermission : await requestMicrophonePermission();
      if (discardRecording.current) return;
      if (!microphone.granted) {
        Alert.alert('Microphone permission needed', 'Allow microphone access to record a story with sound.', [
          { text: 'Not now', style: 'cancel' },
          { text: 'Open settings', onPress: () => { void Linking.openSettings(); } },
        ]);
        return;
      }
      discardRecording.current = false;
      setRecordedSeconds(0);
      isRecordingRef.current = true;
      setIsRecording(true);
      try {
        const result = await camera.recordAsync({
          maxDuration: STORY_CREATION_LIMITS.maxVideoDurationSeconds,
          progressUpdateInterval: 0.5,
        });
        if (result?.uri && !discardRecording.current) {
          const item: StoryDraftVideoItem = {
            id: `camera-video-${Date.now()}`, type: 'video', uri: result.uri,
            mimeType: 'video/mp4', fileSize: null, duration: Math.max(1, recordedSeconds),
            caption: '', textOverlays: [],
          };
          await appendStoryDraftItems([item]);
          finishCapture();
        }
      } catch (error) {
        if (!discardRecording.current) Alert.alert('Recording failed', error instanceof Error ? error.message : 'Your video could not be recorded.');
      } finally {
        isRecordingRef.current = false;
        setIsRecording(false);
      }
    } else {
      camera.stopRecording();
    }
  };

  if (!cameraPermission?.granted) {
    return (
      <View className="flex-1 items-center justify-center px-7" style={{ backgroundColor: theme.colors.background }}>
        <Camera size={42} color={theme.colors.textPrimary} />
        <Text className="mt-5 text-center text-xl" style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.bold }}>Camera access</Text>
        <Text className="mt-2 text-center" style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.regular }}>
          MeetU uses your camera to capture photos and videos for your stories. Microphone access is requested only when you record video.
        </Text>
        <Pressable accessibilityRole="button" onPress={async () => {
          const result = await requestCameraPermission();
          if (!result.granted && !result.canAskAgain) {
            Alert.alert('Camera permission is disabled', 'Enable camera access in your device settings.', [
              { text: 'Cancel', style: 'cancel' }, { text: 'Open settings', onPress: () => { void Linking.openSettings(); } },
            ]);
          }
        }} className="mt-6 min-h-12 items-center justify-center rounded-full px-7" style={{ backgroundColor: theme.colors.textPrimary }}>
          <Text style={{ color: theme.colors.surface, fontFamily: typography.fontFamily.semibold }}>Allow camera access</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={close} className="mt-3 min-h-11 justify-center px-5"><Text style={{ color: theme.colors.textSecondary }}>Close</Text></Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: theme.colors.textPrimary }}>
      <CameraView ref={cameraRef} className="flex-1" active={appActive} facing={facing} mirror={facing === 'front'}
        mode={captureMode} onCameraReady={() => setIsReady(true)}
        onMountError={() => Alert.alert('Camera unavailable', 'The camera could not be started on this device.')}
        onRecordingProgress={(event) => setRecordedSeconds(Math.floor(event.duration))} />
      <View className="absolute left-0 right-0 top-0 flex-row items-center justify-between px-5 pt-14">
        <Pressable accessibilityRole="button" accessibilityLabel="Close camera" onPress={close} className="h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: theme.colors.scrim }}><ArrowLeft color={theme.colors.surface} size={22} /></Pressable>
        <Text style={{ color: theme.colors.surface, fontFamily: typography.fontFamily.medium }}>{isRecording ? `Recording · ${recordedSeconds}s / 60s` : 'Story camera'}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Switch camera" disabled={isRecording} onPress={() => setFacing((current) => current === 'back' ? 'front' : 'back')} className="h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: theme.colors.scrim }}><FlipHorizontal color={theme.colors.surface} size={22} /></Pressable>
      </View>
      <View className="absolute bottom-0 left-0 right-0 items-center gap-5 pb-12">
        <View className="flex-row gap-3">
          {(['picture', 'video'] as const).map((mode) => (
            <Pressable key={mode} accessibilityRole="button" accessibilityState={{ selected: captureMode === mode }} disabled={isRecording}
              onPress={() => setCaptureMode(mode)} className="rounded-full px-5 py-2" style={{ backgroundColor: captureMode === mode ? theme.colors.surface : theme.colors.surfaceElevated }}>
              <Text style={{ color: captureMode === mode ? theme.colors.textPrimary : theme.colors.surface, fontFamily: typography.fontFamily.medium }}>{mode === 'picture' ? 'Photo' : 'Video'}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={captureMode === 'picture' ? 'Take photo' : isRecording ? 'Stop video recording' : 'Start video recording'}
          disabled={!isReady} onPress={captureMode === 'picture' ? takePhoto : recordVideo}
          className="h-16 w-16 items-center justify-center rounded-full border-4" style={{ borderColor: theme.colors.surface }}>
          {captureMode === 'picture' ? <Circle size={42} color={theme.colors.surface} fill={theme.colors.surface} /> : isRecording ? <View className="h-6 w-6 rounded-sm" style={{ backgroundColor: theme.colors.surface }} /> : <Video size={28} color={theme.colors.surface} />}
        </Pressable>
      </View>
    </View>
  );
}
