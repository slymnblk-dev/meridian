/** A short soft tone. Browsers may mute it until the screen has been tapped once. */
export function chime() {
  try {
    const audio = new AudioContext();
    const gain = audio.createGain();
    const tone = audio.createOscillator();
    tone.frequency.value = 660;
    gain.gain.setValueAtTime(0.15, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 1);
    tone.connect(gain).connect(audio.destination);
    tone.onended = () => void audio.close();
    tone.start();
    tone.stop(audio.currentTime + 1);
  } catch {}
}
