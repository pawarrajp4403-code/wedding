import React, { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';

import { DEFAULT_WEDDING_CONFIG } from './weddingConfig.js';

import { LoadingCurtain } from './LoadingCurtain.jsx';
import { FloatingPetals } from './FloatingPetals.jsx';
import { OpeningEnvelope } from './OpeningEnvelope.jsx';
import { Navbar } from './Navbar.jsx';
import { HeroSection } from './HeroSection.jsx';
import { CouplePortraits } from './CouplePortraits.jsx';
import { StoryTimeline } from './StoryTimeline.jsx';
import { CountdownTimer } from './CountdownTimer.jsx';
import { CeremoniesSection } from './CeremoniesSection.jsx';
import { VenueSection } from './VenueSection.jsx';
import { InvitationMessage } from './InvitationMessage.jsx';
import { FamilyDetails } from './FamilyDetails.jsx';
import { PhotoGallery } from './PhotoGallery.jsx';
import { RsvpSection } from './RsvpSection.jsx';
import { ThankYouSection } from './ThankYouSection.jsx';
import { FloatingControls } from './FloatingControls.jsx';
import { PdfInvitationSheet } from './PdfInvitationSheet.jsx';
import { StudioEditorModal } from './StudioEditorModal.jsx';

export default function App() {
  const [config, setConfig] = useState(DEFAULT_WEDDING_CONFIG);
  const [isLoading, setIsLoading] = useState(true);
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [studioState, setStudioState] = useState({
    open: false,
    tab: 'general'
  });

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
        // Keep default configuration if backend is unavailable.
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

  useEffect(() => {
    document.body.style.overflow = envelopeOpened ? '' : 'hidden';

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
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ config: nextConfig })
    });

    const data = await res.json().catch(() => null);

    if (!res.ok || !data?.success) {
      throw new Error(
        data?.error ||
        'Preview updated locally, but backend server must be running to persist edits.'
      );
    }
  };

  const handleResetConfig = async () => {
    setConfig(DEFAULT_WEDDING_CONFIG);

    const res = await fetch('/api/wedding-config', {
      method: 'DELETE'
    });

    if (!res.ok) {
      throw new Error(
        'Reset locally, but could not clear saved config on backend.'
      );
    }
  };

  return (
    <MotionConfig reducedMotion="user">

      <LoadingCurtain isVisible={isLoading} />

      {!envelopeOpened && (
        <OpeningEnvelope
          couple={config.couple}
          onOpened={() => setEnvelopeOpened(true)}
        />
      )}

      <div aria-hidden={!envelopeOpened}>

        {envelopeOpened && (
          <FloatingPetals intensity="normal" />
        )}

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

          <InvitationMessage
            invitationMessage={config.invitationMessage}
          />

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
          <FloatingControls
            couple={config.couple}
            musicConfig={config.music}
          />
        )}

        <PdfInvitationSheet config={config} />

        {!isGuestView && (
          <StudioEditorModal
            isOpen={studioState.open}
            initialTab={studioState.tab}
            config={config}
            onClose={() =>
              setStudioState((prev) => ({
                ...prev,
                open: false
              }))
            }
            onSaveConfig={handleSaveConfig}
            onResetConfig={handleResetConfig}
          />
        )}

      </div>

    </MotionConfig>
  );
}
