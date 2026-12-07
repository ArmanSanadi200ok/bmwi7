/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useCallback, useState} from 'react';
import {SEQUENCE_STATUS} from 'virtual:sequence-status';
import {Navbar} from './components/Navbar';
import {ScrollSequence} from './components/ScrollSequence';
import {ExteriorSection} from './components/ExteriorSection';
import {InteriorSection} from './components/InteriorSection';
import {TechnologySection} from './components/TechnologySection';
import {HighlightsSection} from './components/HighlightsSection';
import {Footer} from './components/Footer';
import {SequenceGuideModal} from './components/SequenceGuideModal';
import {PrivatePreviewModal} from './components/PrivatePreviewModal';

export default function App() {
  const [guideOpen, setGuideOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleExploreExterior = useCallback(() => {
    const target = document.getElementById('exterior');
    if (target) {
      target.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#050507] text-[#F5F6F8]">
      <Navbar onOpenPrivatePreview={() => setPreviewOpen(true)} />

      <main>
        <ScrollSequence
          totalFrames={SEQUENCE_STATUS.totalFrames}
          basePath={SEQUENCE_STATUS.basePath}
          framesAvailable={SEQUENCE_STATUS.hasLocalSequence}
          fitMode="adaptive"
          runwayHeightClass="h-[380vh] md:h-[320vh]"
          maxConcurrency={4}
          onOpenSequenceGuide={() => setGuideOpen(true)}
          onExploreExterior={handleExploreExterior}
        />

        <ExteriorSection />
        <InteriorSection />
        <TechnologySection />
        <HighlightsSection
          onOpenPrivatePreview={() => setPreviewOpen(true)}
          onOpenSequenceGuide={() => setGuideOpen(true)}
        />
      </main>

      <Footer
        onOpenSequenceGuide={() => setGuideOpen(true)}
        onOpenPrivatePreview={() => setPreviewOpen(true)}
      />

      <SequenceGuideModal
        isOpen={guideOpen}
        onClose={() => setGuideOpen(false)}
        detectedCount={SEQUENCE_STATUS.detectedCount}
        totalFrames={SEQUENCE_STATUS.totalFrames}
      />

      <PrivatePreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
      />
    </div>
  );
}
