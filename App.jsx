import React, { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { DEFAULT_WEDDING_CONFIG } from './config/weddingConfig';
import { LoadingCurtain } from './components/LoadingCurtain';
import { FloatingPetals } from './components/FloatingPetals';
import { OpeningEnvelope } from './components/OpeningEnvelope';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CouplePortraits } from './components/CouplePortraits';
import { StoryTimeline } from './components/StoryTimeline';
import { CountdownTimer } from './components/CountdownTimer';
import { CeremoniesSection } from './components/CeremoniesSection';
import { VenueSection } from './components/VenueSection';
import { InvitationMessage } from './components/InvitationMessage';
import { FamilyDetails } from './components/FamilyDetails';
import { PhotoGallery } from './components/PhotoGallery';
import { RsvpSection } from './components/RsvpSection';
import { ThankYouSection } from './components/ThankYouSection';
import { FloatingControls } from './components/FloatingControls';
import { PdfInvitationSheet } from './components/PdfInvitationSheet';
import { StudioEditorModal } from './components/StudioEditorModal';

export default function App() {
  const [config, setConfig] = useState(DEFAULT_WEDDING_CONFIG);
  const [isLoading, setIsLoading] = useState(true);
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [studioState, setStudioState] = useState({ open: false, tab: 'general' });

  const isGuestView = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('guest') === '1';
  }, []);

  useEffect(() => {
    let active = true;

    async function loadSavedConfig() {
      try {
        const res = await fetch('/api/wedding-config');
        if (res.ok) {
          const data = await res.json();
          if (active && data?.hasOverrides && data?.config) {
            setConfig(data.config);
          }
        }
      } catch {
        // Silently keep default editable placeholders if backend isn't running
      }
    }

    loadSavedConfig();
    const timer = window.setTimeout(() => {
      if (active) setIsLoading(false);
    }, 700);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  // Lock page scroll behind the royal envelope until opened
  useEffect(() => {
    if (!envelopeOpened) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [envelopeOpened]);

  const openStudio = (tab = 'general') => {
    setStudioState({ open: true, tab });
  };

  const handleSaveConfig = async (nextConfig) => {
    setConfig(nextConfig);
    const res = await fetch('/api/wedding-config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ config: nextConfig }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.success) {
      throw new Error(
        data?.error || 'Preview updated locally, but backend server must be running to persist edits.'
      );
    }
  };

  const handleResetConfig = async () => {
    setConfig(DEFAULT_WEDDING_CONFIG);
    const res = await fetch('/api/wedding-config', { method: 'DELETE' });
    if (!res.ok) {
      throw new Error('Reset locally, but could not clear saved config on backend.');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <LoadingCurtain isVisible={isLoading} />

      {!envelopeOpened && (
        <OpeningEnvelope couple={config.couple} onOpened={() => setEnvelopeOpened(true)} />
      )}

      <div aria-hidden={!envelopeOpened}>
        {envelopeOpened && <FloatingPetals intensity="normal" />}

        {envelopeOpened && (
          <Navbar
            couple={config.couple}
            isGuestView={isGuestView}
            onOpenStudio={() => openStudio('general')}
          />
        )}

        <main>
          <HeroSection couple={config.couple} />
          <CouplePortraits
            portraits={config.portraits}
            isGuestView={isGuestView}
            onOpenStudio={openStudio}
          />
          <StoryTimeline
            story={config.story}
            isGuestView={isGuestView}
            onOpenStudio={openStudio}
          />
          <CountdownTimer
            couple={config.couple}
            isGuestView={isGuestView}
            onOpenStudio={openStudio}
          />
          <CeremoniesSection
            ceremonies={config.ceremonies}
            isGuestView={isGuestView}
            onOpenStudio={openStudio}
          />
          <VenueSection
            venue={config.venue}
            isGuestView={isGuestView}
            onOpenStudio={openStudio}
          />
          <InvitationMessage invitationMessage={config.invitationMessage} />
          <FamilyDetails
            families={config.families}
            isGuestView={isGuestView}
            onOpenStudio={openStudio}
          />
          <PhotoGallery gallery={config.gallery} />
          <RsvpSection
            isGuestView={isGuestView}
            onOpenRsvpList={() => openStudio('rsvps')}
          />
        </main>

        <ThankYouSection
          closing={config.closing}
          isGuestView={isGuestView}
          onOpenStudio={openStudio}
        />

        {envelopeOpened && (
          <FloatingControls couple={config.couple} musicConfig={config.music} />
        )}

        <PdfInvitationSheet config={config} />

        {!isGuestView && (
          <StudioEditorModal
            isOpen={studioState.open}
            initialTab={studioState.tab}
            config={config}
            onClose={() => setStudioState((prev) => ({ ...prev, open: false }))}
            onSaveConfig={handleSaveConfig}
            onResetConfig={handleResetConfig}
          />
        )}
      </div>
    </MotionConfig>
  );
}
