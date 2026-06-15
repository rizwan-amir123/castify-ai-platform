import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar, 
  ScrollView,
  Switch 
} from 'react-native';
import { Audio } from 'expo-av';
import { Play, Pause, Radio, Layers } from 'lucide-react-native';
import { startPodcastGeneration, checkPodcastStatus, STATIC_URL } from './src/api';

export default function App() {
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState('casual');
  const [includeAd, setIncludeAd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [progress, setProgress] = useState(0);
  
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  // Set up audio playback behavior for mobile channels
  useEffect(() => {
    Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
    });
    return () => { 
      if (sound) { sound.unloadAsync(); } 
    };
  }, [sound]);

  // Short polling engine routine to ping Redis task updates
  const pollJobStatus = (jobId: string) => {
    const interval = setInterval(async () => {
      try {
        const state = await checkPodcastStatus(jobId);
        setProgress(state.progress);

        if (state.status === 'generating_script') {
          setStatusMessage('🧠 Multi-Agent brain storming script structural components...');
        } else if (state.status === 'synthesizing_audio') {
          setStatusMessage('🔊 Combining neural voice matrices concurrently...');
        }

        if (state.status === 'completed' && state.resultUrl) {
          clearInterval(interval);
          setLoading(false);
          setAudioUrl(`${STATIC_URL}${state.resultUrl}`);
          setStatusMessage('✨ Episode production successfully completed.');
        } else if (state.status === 'failed') {
          clearInterval(interval);
          setLoading(false);
          setStatusMessage(`❌ Production halted: ${state.error || 'Unknown cluster event'}`);
        }
      } catch (err: any) {
        clearInterval(interval);
        setLoading(false);
        setStatusMessage(`❌ Sockets interrupted: ${err.message}`);
      }
    }, 2000);
  };

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    // Tear down any previous running audio context
    if (sound) { 
      await sound.unloadAsync(); 
      setSound(null); 
      setIsPlaying(false); 
    }
    
    try {
      setLoading(true);
      setAudioUrl(null);
      setProgress(5);
      setStatusMessage('📡 Transmitting parameters to server matrix...');
      
      const jobId = await startPodcastGeneration(topic, style, includeAd);
      pollJobStatus(jobId);
    } catch (err: any) {
      setLoading(false);
      setStatusMessage(`❌ Target handshake failed: ${err.message}`);
    }
  };

  const togglePlayback = async () => {
    if (!audioUrl) return;

    if (sound) {
      if (isPlaying) {
        await sound.pauseAsync();
        setIsPlaying(false);
      } else {
        await sound.playAsync();
        setIsPlaying(true);
      }
    } else {
      setStatusMessage('🎵 Buffering master MP3 stream...');
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: audioUrl },
        { shouldPlay: true }
      );
      setSound(newSound);
      setIsPlaying(true);
      setStatusMessage('📻 Playing live generated broadcast.');
      
      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setIsPlaying(false);
        }
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Header Block */}
        <View style={styles.header}>
          <Radio color="#A855F7" size={36} style={styles.logo} />
          <Text style={styles.title}>Castify AI</Text>
          <Text style={styles.subtitle}>Instant Multi-Agent Podcasts</Text>
        </View>

        {/* Input Parameter Form Card */}
        <View style={styles.card}>
          <Text style={styles.label}>What topic do you want to cover?</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Are we living inside a simulation?"
            placeholderTextColor="#6B7280"
            value={topic}
            onChangeText={setTopic}
            editable={!loading}
          />

          <Text style={styles.label}>Production Vibe</Text>
          <View style={styles.tabsContainer}>
            {['casual', 'debate', 'comedy'].map((tStyle) => (
              <TouchableOpacity
                key={tStyle}
                style={[styles.tab, style === tStyle && styles.activeTab]}
                onPress={() => setStyle(tStyle)}
                disabled={loading}
              >
                <Text style={[styles.tabText, style === tStyle && styles.activeTabText]}>
                  {tStyle.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Hilarious Ad Toggle Switch Block */}
          <View style={styles.toggleRow}>
            <View>
              <Text style={styles.toggleTitle}>🎙️ Inject AI Ads</Text>
              <Text style={styles.toggleSubtitle}>Adds a commercial mid-show</Text>
            </View>
            <Switch
              trackColor={{ false: '#334155', true: '#A855F7' }}
              thumbColor={includeAd ? '#FFF' : '#94A3B8'}
              onValueChange={setIncludeAd}
              value={includeAd}
              disabled={loading}
            />
          </View>

          {/* Action Trigger Button */}
          <TouchableOpacity 
            style={[styles.generateButton, (!topic.trim() || loading) && styles.disabledButton]}
            onPress={handleGenerate}
            disabled={!topic.trim() || loading}
          >
            <Layers color="#FFF" size={20} />
            <Text style={styles.generateButtonText}>Compile Podcast Episode</Text>
          </TouchableOpacity>
        </View>

        {/* Dynamic Engine Progress Display */}
        {statusMessage ? (
          <View style={styles.statusContainer}>
            <Text style={styles.statusText}>{statusMessage}</Text>
            {loading && (
              <View style={styles.progressTrack}>
                <View style={[styles.progressBar, { width: `${progress}%` }]} />
              </View>
            )}
          </View>
        ) : null}

        {/* Master Output Control Deck */}
        {audioUrl && (
          <View style={[styles.card, styles.playerCard]}>
            <Text style={styles.playerTitle}>📻 Master Output File Ready</Text>
            <Text style={styles.playerSubtitle}>{topic}</Text>
            
            <TouchableOpacity style={styles.playPlayerCircle} onPress={togglePlayback}>
              {isPlaying ? (
                <Pause color="#FFF" size={32} />
              ) : (
                <Play color="#FFF" size={32} style={{ marginLeft: 4 }} />
              )}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  scrollContent: { padding: 20 },
  header: { alignItems: 'center', marginVertical: 30 },
  logo: { marginBottom: 10 },
  title: { fontSize: 32, fontWeight: '800', color: '#FFF', letterSpacing: 0.5 },
  subtitle: { fontSize: 14, color: '#94A3B8', marginTop: 4 },
  card: { backgroundColor: '#1E293B', borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 6 },
  label: { color: '#94A3B8', fontSize: 13, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: '#0F172A', color: '#FFF', borderRadius: 10, padding: 14, fontSize: 16, marginBottom: 20, borderWidth: 1, borderColor: '#334155' },
  tabsContainer: { flexDirection: 'row', gap: 10, marginBottom: 25 },
  tab: { flex: 1, backgroundColor: '#0F172A', paddingVertical: 10, alignItems: 'center', borderRadius: 8, borderWidth: 1, borderColor: '#334155' },
  activeTab: { backgroundColor: '#A855F7', borderColor: '#A855F7' },
  tabText: { color: '#94A3B8', fontWeight: '700', fontSize: 12 },
  activeTabText: { color: '#FFF' },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0F172A', padding: 14, borderRadius: 12, marginBottom: 25, borderWidth: 1, borderColor: '#334155' },
  toggleTitle: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  toggleSubtitle: { color: '#6B7280', fontSize: 12, marginTop: 2 },
  generateButton: { backgroundColor: '#2563EB', borderRadius: 12, paddingVertical: 15, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  disabledButton: { backgroundColor: '#334155', opacity: 0.5 },
  generateButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  statusContainer: { backgroundColor: '#1E293B', padding: 15, borderRadius: 12, alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: '#334155' },
  statusText: { color: '#E2E8F0', fontSize: 14, textAlign: 'center', fontWeight: '500' },
  progressTrack: { height: 6, width: '100%', backgroundColor: '#0F172A', borderRadius: 3, marginTop: 12, overflow: 'hidden' },
  progressBar: { height: '100%', backgroundColor: '#A855F7', borderRadius: 3 },
  playerCard: { alignItems: 'center', borderColor: '#A855F7', borderWidth: 1 },
  playerTitle: { color: '#FFF', fontSize: 18, fontWeight: '700', marginBottom: 4 },
  playerSubtitle: { color: '#94A3B8', fontSize: 14, marginBottom: 20, textAlign: 'center' },
  playPlayerCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#A855F7', justifyContent: 'center', alignItems: 'center', shadowColor: '#A855F7', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 8 }
});
