import SmoothScrollProvider from './components/SmoothScrollProvider';
import ScrollProgress from './components/ScrollProgress';
import CinematicLine from './components/CinematicLine';
import IntroScene from './sections/IntroScene';
import LoveLetterScene from './sections/LoveLetterScene';
import GalleryScene from './sections/GalleryScene';
import HeartScene from './sections/HeartScene';
import ClosingScene from './sections/ClosingScene';

export default function App() {
  return (
    <SmoothScrollProvider>
      <div className="relative bg-bg min-h-screen">
        <ScrollProgress />

        {/* Scene 1: Intro with particle text */}
        <IntroScene />

        {/* Scene 2: Love Letter with wax seal */}
        <LoveLetterScene />

        {/* Cinematic line connector */}
        <CinematicLine variant="love-to-gallery" />

        {/* Scene 3: Gallery with scroll-driven reveals */}
        <GalleryScene />

        {/* Cinematic line connector */}
        <CinematicLine variant="gallery-to-heart" />

        {/* Scene 4: 3D Heart */}
        <HeartScene />

        {/* Scene 5: Closing message */}
        <ClosingScene />
      </div>
    </SmoothScrollProvider>
  );
}
