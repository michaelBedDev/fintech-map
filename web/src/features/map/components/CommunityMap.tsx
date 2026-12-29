import "leaflet/dist/leaflet.css";
import { useMemo, useState } from "react";
import { MapContainer } from "react-leaflet";
import type { Profile } from "@/features/profiles";
import { Spinner } from "@/shared/components/Spinner";
import { useMoveMarker } from "../hooks/useMoveMarker";
import { useProvinces } from "../hooks/useProvinces";
import { useProvinceSelection } from "../hooks/useProvinceSelection";
import { provinceCenters, type Point } from "../lib/geo";
import { groupByProvince, placeMarkers } from "../lib/markers";
import { createRenderer, INERTIA_MAX_SPEED } from "../lib/renderer";
import { AvatarMarker } from "./AvatarMarker";
import { ConfirmProvinceDialog } from "./ConfirmProvinceDialog";
import { LandLayer } from "./LandLayer";
import { ProvinceLayer } from "./ProvinceLayer";
import { ProvinceSummary } from "./ProvinceSummary";

interface CommunityMapProps {
  profiles: Profile[];
  me: Profile | undefined;
}

export function CommunityMap({ profiles, me }: CommunityMapProps) {
  const { data: provinces, error } = useProvinces();
  const [hovered, setHovered] = useState<string | null>(null);
  const [renderer] = useState(() => createRenderer());
  const selection = useProvinceSelection(me);
  const moveMarker = useMoveMarker(me, provinces);

  const profilesByProvince = useMemo(() => groupByProvince(profiles), [profiles]);
  const centers = useMemo(
    () => (provinces ? provinceCenters(provinces) : new Map<string, Point>()),
    [provinces],
  );
  const markers = useMemo(
    () => placeMarkers(profilesByProvince, centers),
    [profilesByProvince, centers],
  );

  if (error) {
    return <Centered>No se pudo cargar el mapa. Prueba a recargar la página.</Centered>;
  }
  if (!provinces) {
    return (
      <Centered>
        <Spinner />
      </Centered>
    );
  }

  const myProvince = me?.provincia ?? null;

  return (
    <div className='relative h-full'>
      <MapContainer
        center={[40, -3.7]}
        zoom={5}
        minZoom={3}
        maxZoom={12}
        renderer={renderer}
        inertiaMaxSpeed={INERTIA_MAX_SPEED}
        attributionControl={false}
        className='h-full'>
        <LandLayer />
        <ProvinceLayer
          provinces={provinces}
          selected={myProvince}
          hovered={hovered}
          occupied={profilesByProvince}
          onHover={setHovered}
          onSelect={selection.select}
        />
        {markers.map(({ profile, position }) => (
          <AvatarMarker
            key={profile.id}
            profile={profile}
            position={position}
            onMove={profile.id === me?.id ? moveMarker : undefined}
          />
        ))}
      </MapContainer>

      <ProvinceSummary
        province={hovered}
        profiles={(hovered && profilesByProvince.get(hovered)) || []}
      />
      <ConfirmProvinceDialog
        open={selection.isOpen}
        current={myProvince}
        candidate={selection.candidate}
        isSaving={selection.isSaving}
        onConfirm={selection.confirm}
        onCancel={selection.cancel}
      />
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className='flex h-full items-center justify-center text-sm text-muted-foreground'>
      {children}
    </div>
  );
}
